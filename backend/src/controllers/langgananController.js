const { PAKET, ambilPaketPengguna } = require('../config/paket');
const { periksaKuotaWadah } = require('./wadahController');
const { hitungChatHariIni } = require('./chatController');
const { hitungFotoHariIni } = require('./analisisFotoController');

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
      kuota: {
        wadah: { terpakai: wadah.terpakai, batas: paket.wadah },
        chat: { terpakai: chat, batas: paket.chat },
        foto: { terpakai: foto, batas: paket.foto },
      },
      // Daftar paket untuk tabel perbandingan di halaman Langganan
      daftarPaket: Object.values(PAKET),
    });
  } catch (err) {
    res.status(500).json({ pesan: 'Gagal memuat status kuota, silakan coba lagi nanti' });
  }
}

module.exports = { lihatStatusKuota };
