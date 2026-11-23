const pool = require('./db');

// Paket langganan SAGARA (SRS Tabel 2.1). Semua batas kuota diambil dari sini.
const PAKET = {
  GRATIS: { kode: 'GRATIS', nama: 'Gratis', harga: 0, wadah: 3, chat: 10, foto: 5 },
  HOBI: { kode: 'HOBI', nama: 'Hobi', harga: 29999, wadah: 5, chat: 30, foto: 10 },
  PEMBUDIDAYA: { kode: 'PEMBUDIDAYA', nama: 'Pembudidaya', harga: 79999, wadah: 20, chat: 100, foto: 30 },
};

// Mengambil paket aktif pengguna. Langganan yang sudah lewat 30 hari otomatis kembali ke paket Gratis.
async function ambilPaketPengguna(idPengguna) {
  const hasil = await pool.query(
    `SELECT p.status_akun, p.paket,
            (SELECT MAX(l.tanggal_berakhir) FROM langganan l
             WHERE l.id_pengguna = p.id_pengguna AND l.status_pembayaran = 'SUKSES') AS berakhir
     FROM pengguna p WHERE p.id_pengguna = $1`,
    [idPengguna]
  );
  const akun = hasil.rows[0];
  if (!akun || akun.status_akun !== 'PREMIUM') return { ...PAKET.GRATIS, berakhir: null };

  if (akun.berakhir && new Date(akun.berakhir) < new Date()) {
    await pool.query("UPDATE pengguna SET status_akun = 'GRATIS', paket = 'GRATIS' WHERE id_pengguna = $1", [idPengguna]);
    return { ...PAKET.GRATIS, berakhir: null };
  }
  // Akun premium lama tanpa data paket dianggap paket Hobi
  const paket = PAKET[akun.paket] && akun.paket !== 'GRATIS' ? PAKET[akun.paket] : PAKET.HOBI;
  return { ...paket, berakhir: akun.berakhir };
}

module.exports = { PAKET, ambilPaketPengguna };
