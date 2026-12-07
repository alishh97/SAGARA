const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { kirimTautanReset } = require('../services/emailService');

const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Aturan kata sandi: minimal 8 karakter, mengandung huruf dan angka (simbol boleh)
function kataSandiValid(k) {
  return k.length >= 8 && /[A-Za-z]/.test(k) && /[0-9]/.test(k);
}

// UC-01: Registrasi Akun
async function registrasi(req, res) {
  const { nama, kataSandi } = req.body;
  // Email disimpan huruf kecil supaya GIP@GMAIL.COM dan gip@gmail.com dianggap sama (TC-006)
  const email = (req.body.email || '').trim().toLowerCase();

  if (!nama || !email || !kataSandi) {
    return res.status(400).json({ pesan: 'Harap isi kolom ini' });
  }
  if (!FORMAT_EMAIL.test(email)) {
    return res.status(400).json({ pesan: 'Format email tidak valid' });
  }
  if (!kataSandiValid(kataSandi)) {
    return res.status(400).json({ pesan: 'Kata sandi minimal 8 karakter dan harus mengandung huruf dan angka' });
  }

  try {
    const cek = await pool.query('SELECT id_pengguna FROM pengguna WHERE email = $1', [email]);
    if (cek.rows.length > 0) {
      return res.status(409).json({ pesan: 'Email sudah digunakan, silakan gunakan email lain' });
    }

    const kataSandiHash = await bcrypt.hash(kataSandi, 10);
    const hasil = await pool.query(
      `INSERT INTO pengguna (nama, email, kata_sandi_hash)
       VALUES ($1, $2, $3)
       RETURNING id_pengguna, nama, email, status_akun`,
      [nama, email, kataSandiHash]
    );

    res.status(201).json({ pesan: 'Registrasi berhasil', pengguna: hasil.rows[0] });
  } catch (err) {
    res.status(500).json({ pesan: 'Terjadi kesalahan server, silakan coba lagi nanti' });
  }
}

// UC-02: Login
async function login(req, res) {
  const { kataSandi } = req.body;
  const email = (req.body.email || '').trim().toLowerCase();

  if (!email || !kataSandi) {
    return res.status(400).json({ pesan: 'Harap isi kolom ini' });
  }

  try {
    const hasil = await pool.query('SELECT * FROM pengguna WHERE email = $1', [email]);
    const pengguna = hasil.rows[0];

    // Pesan sama untuk email/kata sandi salah agar tidak membocorkan email terdaftar
    if (!pengguna || !(await bcrypt.compare(kataSandi, pengguna.kata_sandi_hash))) {
      return res.status(401).json({ pesan: 'Email atau kata sandi salah' });
    }

    // Akun admin tidak boleh masuk lewat login pengguna. Dicek SETELAH kata sandi terbukti benar,
    // supaya orang yang tidak tahu kata sandinya tidak bisa mengetahui email mana yang milik admin.
    if (pengguna.peran === 'ADMIN') {
      return res.status(403).json({ pesan: 'Akun admin hanya bisa masuk lewat panel admin' });
    }

    const token = jwt.sign(
      { idPengguna: pengguna.id_pengguna, peran: pengguna.peran },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      pesan: 'Login berhasil',
      token,
      pengguna: {
        idPengguna: pengguna.id_pengguna,
        nama: pengguna.nama,
        email: pengguna.email,
        statusAkun: pengguna.status_akun,
      },
    });
  } catch (err) {
    res.status(500).json({ pesan: 'Terjadi kesalahan server, silakan coba lagi nanti' });
  }
}

// ===== UC-04: Reset Kata Sandi =====
const PESAN_LUPA_SANDI = 'Jika email terdaftar, tautan reset kata sandi sudah dikirim. Periksa kotak masuk atau folder spam.';
const PESAN_TOKEN_TIDAK_BERLAKU = 'Tautan sudah tidak berlaku, silakan ulangi permintaan reset kata sandi';

// Database hanya menyimpan hash SHA-256 token, jadi kebocoran isi tabel tidak bisa dipakai untuk reset
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

// Mengambil token dari body; selain string tidak kosong dianggap tidak ada
function ambilToken(body) {
  return typeof body.token === 'string' ? body.token.trim() : '';
}

// POST /api/auth/lupa-kata-sandi
async function lupaKataSandi(req, res) {
  const email = (req.body.email || '').trim().toLowerCase();
  if (!email) {
    return res.status(400).json({ pesan: 'Harap isi kolom ini' });
  }

  try {
    const hasil = await pool.query('SELECT id_pengguna, peran FROM pengguna WHERE email = $1', [email]);
    const pengguna = hasil.rows[0];

    // Hanya akun pengguna biasa; admin dikelola dari .env
    if (pengguna && pengguna.peran === 'PENGGUNA') {
      // Batas 60 detik per pengguna agar tombol kirim tidak dipakai untuk membanjiri kotak masuk
      const terbaru = await pool.query(
        `SELECT 1 FROM token_reset_kata_sandi
         WHERE id_pengguna = $1 AND dibuat_pada > NOW() - INTERVAL '60 seconds'
         LIMIT 1`,
        [pengguna.id_pengguna]
      );

      if (terbaru.rows.length === 0) {
        await pool.query(
          'UPDATE token_reset_kata_sandi SET sudah_dipakai = TRUE WHERE id_pengguna = $1 AND sudah_dipakai = FALSE',
          [pengguna.id_pengguna]
        );
        const token = crypto.randomBytes(32).toString('hex');
        await pool.query(
          `INSERT INTO token_reset_kata_sandi (id_pengguna, token, waktu_kedaluwarsa)
           VALUES ($1, $2, NOW() + INTERVAL '30 minutes')`,
          [pengguna.id_pengguna, hashToken(token)]
        );
        // Tidak ditunggu: lama respons tidak boleh membedakan email terdaftar atau tidak
        kirimTautanReset(email, token).catch((err) =>
          console.error('Gagal mengirim email reset kata sandi:', err.message)
        );
      }
    }
  } catch (err) {
    console.error('Gagal memproses lupa kata sandi:', err.message);
  }

  // Respons selalu sama agar tidak membocorkan email mana yang terdaftar
  res.json({ pesan: PESAN_LUPA_SANDI });
}

// POST /api/auth/validasi-token-reset
async function validasiTokenReset(req, res) {
  const token = ambilToken(req.body);
  if (!token) {
    return res.status(400).json({ pesan: PESAN_TOKEN_TIDAK_BERLAKU });
  }
  try {
    const hasil = await pool.query(
      `SELECT 1 FROM token_reset_kata_sandi
       WHERE token = $1 AND sudah_dipakai = FALSE AND waktu_kedaluwarsa > NOW()`,
      [hashToken(token)]
    );
    if (hasil.rows.length === 0) {
      return res.status(400).json({ pesan: PESAN_TOKEN_TIDAK_BERLAKU });
    }
    res.json({ valid: true });
  } catch (err) {
    res.status(500).json({ pesan: 'Terjadi kesalahan server, silakan coba lagi nanti' });
  }
}

// POST /api/auth/reset-kata-sandi
async function resetKataSandi(req, res) {
  const token = ambilToken(req.body);
  const { kataSandiBaru } = req.body;

  if (!token || !kataSandiBaru) {
    return res.status(400).json({ pesan: 'Harap isi kolom ini' });
  }
  if (!kataSandiValid(kataSandiBaru)) {
    return res.status(400).json({ pesan: 'Kata sandi minimal 8 karakter dan harus mengandung huruf dan angka' });
  }

  const klien = await pool.connect();
  try {
    await klien.query('BEGIN');
    // Menandai token terpakai sekaligus memeriksa keabsahannya, supaya satu token
    // tidak bisa dipakai dua kali walau dua permintaan datang bersamaan
    const hasil = await klien.query(
      `UPDATE token_reset_kata_sandi SET sudah_dipakai = TRUE
       WHERE token = $1 AND sudah_dipakai = FALSE AND waktu_kedaluwarsa > NOW()
       RETURNING id_pengguna`,
      [hashToken(token)]
    );
    if (hasil.rows.length === 0) {
      await klien.query('ROLLBACK');
      return res.status(400).json({ pesan: PESAN_TOKEN_TIDAK_BERLAKU });
    }

    const kataSandiHash = await bcrypt.hash(kataSandiBaru, 10);
    await klien.query('UPDATE pengguna SET kata_sandi_hash = $1 WHERE id_pengguna = $2', [
      kataSandiHash,
      hasil.rows[0].id_pengguna,
    ]);
    await klien.query('COMMIT');
    res.json({ pesan: 'Kata sandi berhasil diubah, silakan masuk' });
  } catch (err) {
    await klien.query('ROLLBACK').catch(() => {});
    res.status(500).json({ pesan: 'Terjadi kesalahan server, silakan coba lagi nanti' });
  } finally {
    klien.release();
  }
}

module.exports = { registrasi, login, lupaKataSandi, validasiTokenReset, resetKataSandi };