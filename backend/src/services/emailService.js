const nodemailer = require('nodemailer');
const { PAKET } = require('../config/paket');
const { ZONA_WAKTU } = require('../config/zonaWaktu');

// EmailService (SDD): pengiriman email lewat SMTP. Kredensial hanya dibaca dari .env.
// Port 465 memakai SSL langsung; port lain (mis. 587) memakai STARTTLS.
function buatTransporter() {
  const port = Number(process.env.SMTP_PORT) || 587;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

// UC-04: kirim tautan reset kata sandi. Token yang dikirim adalah token asli;
// yang disimpan di database hanya hash-nya.
async function kirimTautanReset(email, token) {
  const tautan = `${process.env.APP_URL}/reset-kata-sandi?token=${token}`;
  const teks = [
    'Halo,',
    '',
    'Kami menerima permintaan untuk mengatur ulang kata sandi akun SAGARA Anda.',
    'Buka tautan berikut untuk membuat kata sandi baru:',
    '',
    tautan,
    '',
    'Tautan ini berlaku selama 30 menit dan hanya bisa dipakai satu kali.',
    'Jika Anda tidak meminta reset kata sandi, abaikan email ini. Kata sandi Anda tidak akan berubah.',
    '',
    'Salam,',
    'Tim SAGARA',
  ].join('\n');

  const html = `
    <p>Halo,</p>
    <p>Kami menerima permintaan untuk mengatur ulang kata sandi akun SAGARA Anda.</p>
    <p><a href="${tautan}">Atur ulang kata sandi</a></p>
    <p>Tautan ini berlaku selama 30 menit dan hanya bisa dipakai satu kali.</p>
    <p>Jika Anda tidak meminta reset kata sandi, abaikan email ini. Kata sandi Anda tidak akan berubah.</p>
    <p>Salam,<br>Tim SAGARA</p>`;

  await buatTransporter().sendMail({
    from: `"SAGARA" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Reset kata sandi SAGARA',
    text: teks,
    html,
  });
}

// Nama pengguna berasal dari input bebas, jadi di-escape sebelum masuk ke HTML email
function escapeHtml(teks) {
  return String(teks).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

const formatRupiah = (n) => `Rp${Number(n).toLocaleString('id-ID')}`;
// Tanggal selalu ditampilkan dalam WITA, walaupun server/container berjalan di UTC
const formatTanggal = (t) =>
  new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: ZONA_WAKTU });

// RF-18: kirim bukti pembayaran langganan yang berhasil.
// data: { nama, orderId, paket (kode), nominal, tanggalBayar, tanggalBerakhir }
async function kirimBuktiPembayaran(email, data) {
  const namaPaket = PAKET[data.paket] ? PAKET[data.paket].nama : data.paket;
  const tautan = `${process.env.APP_URL}/langganan`;
  const baris = [
    ['Order ID', data.orderId],
    ['Paket', namaPaket],
    ['Nominal', formatRupiah(data.nominal)],
    ['Tanggal bayar', formatTanggal(data.tanggalBayar)],
    ['Berlaku sampai', formatTanggal(data.tanggalBerakhir)],
  ];
  const catatanSandbox = 'Catatan: transaksi ini dilakukan dalam mode uji coba (sandbox), tidak ada dana sungguhan yang ditarik.';

  const teks = [
    `Halo ${data.nama},`,
    '',
    'Pembayaran berhasil. Berikut bukti pembayaran langganan SAGARA Anda:',
    '',
    ...baris.map(([label, nilai]) => `${label}: ${nilai}`),
    '',
    `Lihat status langganan Anda di: ${tautan}`,
    '',
    catatanSandbox,
    '',
    'Salam,',
    'Tim SAGARA',
  ].join('\n');

  const html = `
    <p>Halo ${escapeHtml(data.nama)},</p>
    <h2 style="margin:0 0 12px">Pembayaran berhasil</h2>
    <p>Berikut bukti pembayaran langganan SAGARA Anda:</p>
    <table cellpadding="6" style="border-collapse:collapse">
      ${baris
        .map(
          ([label, nilai]) =>
            `<tr><td style="border:1px solid #ddd"><strong>${label}</strong></td><td style="border:1px solid #ddd">${escapeHtml(nilai)}</td></tr>`
        )
        .join('')}
    </table>
    <p><a href="${tautan}">Lihat status langganan</a></p>
    <p style="color:#666;font-size:13px">${catatanSandbox}</p>
    <p>Salam,<br>Tim SAGARA</p>`;

  await buatTransporter().sendMail({
    from: `"SAGARA" <${process.env.SMTP_USER}>`,
    to: email,
    subject: `Bukti pembayaran langganan SAGARA (${data.orderId})`,
    text: teks,
    html,
  });
}

module.exports = { kirimTautanReset, kirimBuktiPembayaran };
