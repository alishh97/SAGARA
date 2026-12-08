// Zona waktu bisnis SAGARA (WITA). Dipakai untuk batas "hari ini" kuota harian, statistik harian admin,
// dan tanggal di email, supaya tidak bergantung pada timezone server/database.
const ZONA_WAKTU = 'Asia/Makassar';

module.exports = { ZONA_WAKTU };
