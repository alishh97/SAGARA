const pool = require('../config/db');
const { PAKET, ambilPaketPengguna } = require('../config/paket');
const { periksaKuotaWadah } = require('./wadahController');
const { hitungChatHariIni } = require('./chatController');
const { hitungFotoHariIni } = require('./analisisFotoController');
const pembayaran = require('../services/paymentGatewayService');
const { kirimBuktiPembayaran } = require('../services/emailService');

const URUTAN_PAKET = ['GRATIS', 'HOBI', 'PEMBUDIDAYA'];

// UC-17: Melihat Status Kuota Akun
async function lihatStatusKuota(req, res) {
  try {
    const [paket, wadah, chat, foto] = await Promise.all([
      ambilPaketPengguna(req.idPengguna),
      periksaKuotaWadah(req.idPengguna),
      hitungChatHariIni(req.idPengguna),
      hitungFotoHariIni(req.idPengguna),
    ]);

    res.json({
      paket: paket.kode,
      namaPaket: paket.nama,
      berakhir: paket.berakhir,
      kuota: {
        wadah: { terpakai: wadah.terpakai, batas: paket.wadah },
        chat: { terpakai: chat, batas: paket.chat },
        foto: { terpakai: foto, batas: paket.foto },
      },
      daftarPaket: Object.values(PAKET),
    });
  } catch (err) {
    res.status(500).json({ pesan: 'Gagal memuat status kuota, silakan coba lagi nanti' });
  }
}

// Daftar paket untuk Beranda (publik, tanpa login). Data dari config/paket.js, sama dengan halaman Langganan.
function daftarPaket(req, res) {
  res.json({ daftarPaket: Object.values(PAKET) });
}

// UC-18 langkah 2: membuat transaksi MENUNGGU dan meminta token Snap ke Midtrans
async function mulaiUpgrade(req, res) {
  const paket = PAKET[req.body.paket];
  if (!paket || paket.harga === 0) {
    return res.status(400).json({ pesan: 'Paket tidak valid' });
  }

  let orderId;
  try {
    const sekarang = await ambilPaketPengguna(req.idPengguna);
    if (URUTAN_PAKET.indexOf(paket.kode) < URUTAN_PAKET.indexOf(sekarang.kode)) {
      return res.status(400).json({ pesan: `Paket ${sekarang.nama} kamu masih aktif dan lebih tinggi dari paket ini` });
    }

    const akun = (await pool.query('SELECT nama, email FROM pengguna WHERE id_pengguna = $1', [req.idPengguna])).rows[0];
    orderId = `SAGARA-${req.idPengguna}-${Date.now()}`;
    await pool.query(
      `INSERT INTO langganan (id_pengguna, paket, nominal, order_id, status_pembayaran)
       VALUES ($1, $2, $3, $4, 'MENUNGGU')`,
      [req.idPengguna, paket.kode, paket.harga, orderId]
    );

    const transaksi = await pembayaran.buatTransaksi({ orderId, nominal: paket.harga, paket, pengguna: akun });
    res.json({ orderId, token: transaksi.token, clientKey: process.env.MIDTRANS_CLIENT_KEY, snapJs: pembayaran.URL_SNAP_JS });
  } catch (err) {
    console.error('Gagal membuat transaksi Midtrans:', err.message);
    if (orderId) {
      await pool.query("UPDATE langganan SET status_pembayaran = 'GAGAL' WHERE order_id = $1", [orderId]).catch(() => {});
    }
    res.status(502).json({ pesan: 'Layanan pembayaran sementara tidak tersedia, silakan coba lagi nanti' });
  }
}

// RF-18: kirim bukti pembayaran lewat email. Data dibaca ulang dari database setelah COMMIT,
// supaya tanggal yang dikirim sama persis dengan yang tersimpan.
async function kirimEmailBuktiPembayaran(orderId) {
  const hasil = await pool.query(
    `SELECT p.email, p.nama, l.order_id, l.paket, l.nominal, l.tanggal_mulai, l.tanggal_berakhir
     FROM langganan l JOIN pengguna p ON p.id_pengguna = l.id_pengguna
     WHERE l.order_id = $1`,
    [orderId]
  );
  const d = hasil.rows[0];
  if (!d) return;
  await kirimBuktiPembayaran(d.email, {
    nama: d.nama,
    orderId: d.order_id,
    paket: d.paket,
    nominal: d.nominal,
    tanggalBayar: d.tanggal_mulai,
    tanggalBerakhir: d.tanggal_berakhir,
  });
}

// Memproses status pembayaran. Hanya diproses sekali: transaksi yang sudah SUKSES/GAGAL tidak diubah lagi.
async function prosesStatus(orderId, statusBaru) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const hasil = await client.query('SELECT * FROM langganan WHERE order_id = $1 FOR UPDATE', [orderId]);
    const trx = hasil.rows[0];
    if (!trx) {
      await client.query('ROLLBACK');
      return null;
    }
    if (trx.status_pembayaran !== 'MENUNGGU' || statusBaru === 'MENUNGGU') {
      await client.query('ROLLBACK');
      return trx.status_pembayaran;
    }

    if (statusBaru === 'SUKSES') {
      // Masa aktif 30 hari; jika membeli paket yang sama saat masih aktif, masa aktif diperpanjang
      const aktif = await client.query(
        `SELECT MAX(tanggal_berakhir) AS berakhir FROM langganan
         WHERE id_pengguna = $1 AND status_pembayaran = 'SUKSES' AND paket = $2 AND tanggal_berakhir > NOW()`,
        [trx.id_pengguna, trx.paket]
      );
      const mulai = aktif.rows[0].berakhir || new Date();
      await client.query(
        `UPDATE langganan SET status_pembayaran = 'SUKSES', tanggal_mulai = NOW(),
                tanggal_berakhir = $2::timestamp + INTERVAL '30 days'
         WHERE order_id = $1`,
        [orderId, mulai]
      );
      await client.query("UPDATE pengguna SET status_akun = 'PREMIUM', paket = $1 WHERE id_pengguna = $2", [
        trx.paket,
        trx.id_pengguna,
      ]);
    } else {
      await client.query("UPDATE langganan SET status_pembayaran = 'GAGAL' WHERE order_id = $1", [orderId]);
    }
    await client.query('COMMIT');
    // Setelah COMMIT dan tanpa await: kegagalan email tidak membatalkan transaksi atau mengubah respons.
    // Tidak terkirim dua kali karena transaksi selain MENUNGGU sudah return sebelum sampai sini.
    if (statusBaru === 'SUKSES') {
      kirimEmailBuktiPembayaran(orderId).catch((err) =>
        console.error('Gagal mengirim email bukti pembayaran:', err.message)
      );
    }
    return statusBaru;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// Dipanggil frontend setelah jendela pembayaran ditutup: status dicek langsung ke Midtrans
async function konfirmasiPembayaran(req, res) {
  const { orderId } = req.body;
  try {
    const trx = await pool.query('SELECT id_pengguna FROM langganan WHERE order_id = $1', [orderId]);
    if (!trx.rows[0] || trx.rows[0].id_pengguna !== req.idPengguna) {
      return res.status(404).json({ pesan: 'Transaksi tidak ditemukan' });
    }
    const data = await pembayaran.cekStatusTransaksi(orderId);
    // 404 dari Midtrans: pengguna menutup jendela sebelum memilih metode pembayaran
    const statusBaru = data.status_code === '404' ? 'MENUNGGU' : pembayaran.terjemahkanStatus(data);
    const status = await prosesStatus(orderId, statusBaru);
    res.json({ status });
  } catch (err) {
    console.error('Gagal memeriksa status pembayaran:', err.message);
    res.status(502).json({ pesan: 'Gagal memeriksa status pembayaran, silakan coba lagi nanti' });
  }
}

// Webhook notifikasi Midtrans (dipakai saat aplikasi sudah punya URL publik)
async function terimaNotifikasi(req, res) {
  const n = req.body;
  if (!pembayaran.signatureValid(n)) {
    return res.status(403).json({ pesan: 'Signature notifikasi tidak valid' });
  }
  try {
    await prosesStatus(n.order_id, pembayaran.terjemahkanStatus(n));
    res.json({ pesan: 'OK' });
  } catch (err) {
    res.status(500).json({ pesan: 'Gagal memproses notifikasi' });
  }
}

// Riwayat transaksi langganan milik pengguna
async function riwayatLangganan(req, res) {
  try {
    const hasil = await pool.query(
      `SELECT order_id, paket, nominal, status_pembayaran, tanggal_mulai, tanggal_berakhir, dibuat_pada
       FROM langganan WHERE id_pengguna = $1 ORDER BY dibuat_pada DESC LIMIT 10`,
      [req.idPengguna]
    );
    res.json({ riwayat: hasil.rows });
  } catch (err) {
    res.status(500).json({ pesan: 'Gagal memuat riwayat langganan' });
  }
}

module.exports = { lihatStatusKuota, daftarPaket, mulaiUpgrade, konfirmasiPembayaran, terimaNotifikasi, riwayatLangganan };
