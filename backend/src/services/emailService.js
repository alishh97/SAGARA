const nodemailer = require('nodemailer');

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

module.exports = { kirimTautanReset };
