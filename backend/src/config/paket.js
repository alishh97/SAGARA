const pool = require('./db');

// Paket langganan SAGARA (SRS Tabel 2.1). Semua batas kuota diambil dari sini.
const PAKET = {
  GRATIS: { kode: 'GRATIS', nama: 'Gratis', harga: 0, wadah: 3, chat: 10, foto: 5 },
  HOBI: { kode: 'HOBI', nama: 'Hobi', harga: 29999, wadah: 5, chat: 30, foto: 10 },
  PEMBUDIDAYA: { kode: 'PEMBUDIDAYA', nama: 'Pembudidaya', harga: 79999, wadah: 20, chat: 100, foto: 30 },
};

// Mengambil paket aktif pengguna. Akun premium lama yang belum punya paket dianggap paket Hobi.
async function ambilPaketPengguna(idPengguna) {
  const hasil = await pool.query('SELECT status_akun, paket FROM pengguna WHERE id_pengguna = $1', [idPengguna]);
  const akun = hasil.rows[0];
  if (!akun || akun.status_akun !== 'PREMIUM') return PAKET.GRATIS;
  return PAKET[akun.paket] && akun.paket !== 'GRATIS' ? PAKET[akun.paket] : PAKET.HOBI;
}

module.exports = { PAKET, ambilPaketPengguna };
