const express = require('express');
const verifikasiToken = require('../middleware/auth');
const {
  lihatStatusKuota,
  daftarPaket,
  mulaiUpgrade,
  konfirmasiPembayaran,
  terimaNotifikasi,
  riwayatLangganan,
} = require('../controllers/langgananController');

const router = express.Router();

// Notifikasi dari Midtrans tidak membawa token pengguna, keamanannya dari verifikasi signature
router.post('/notifikasi', terimaNotifikasi);
// Daftar paket untuk Beranda, bisa dibuka tanpa login
router.get('/paket', daftarPaket);

router.use(verifikasiToken);
router.get('/kuota', lihatStatusKuota);
router.get('/riwayat', riwayatLangganan);
router.post('/upgrade', mulaiUpgrade);
router.post('/konfirmasi', konfirmasiPembayaran);

module.exports = router;
