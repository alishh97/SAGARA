// PaymentGatewayService: komunikasi dengan Midtrans (mode sandbox)
const crypto = require('crypto');

const PRODUKSI = process.env.MIDTRANS_IS_PRODUCTION === 'true';
const URL_SNAP = PRODUKSI ? 'https://app.midtrans.com/snap/v1/transactions' : 'https://app.sandbox.midtrans.com/snap/v1/transactions';
const URL_API = PRODUKSI ? 'https://api.midtrans.com/v2' : 'https://api.sandbox.midtrans.com/v2';
const URL_SNAP_JS = PRODUKSI ? 'https://app.midtrans.com/snap/snap.js' : 'https://app.sandbox.midtrans.com/snap/snap.js';

function headerOtorisasi() {
  const kunci = Buffer.from(`${process.env.MIDTRANS_SERVER_KEY || ''}:`).toString('base64');
  return { Authorization: `Basic ${kunci}`, Accept: 'application/json', 'Content-Type': 'application/json' };
}

// buatTransaksi(): meminta token Snap untuk halaman pembayaran
async function buatTransaksi({ orderId, nominal, paket, pengguna }) {
  const respons = await fetch(URL_SNAP, {
    method: 'POST',
    headers: headerOtorisasi(),
    body: JSON.stringify({
      transaction_details: { order_id: orderId, gross_amount: nominal },
      item_details: [{ id: paket.kode, price: nominal, quantity: 1, name: `SAGARA Paket ${paket.nama} (30 hari)` }],
      customer_details: { first_name: pengguna.nama, email: pengguna.email },
    }),
  });
  const data = await respons.json();
  if (!respons.ok || !data.token) {
    throw new Error(`Midtrans menolak permintaan: ${JSON.stringify(data.error_messages || data)}`);
  }
  return { token: data.token, redirectUrl: data.redirect_url };
}

// cekStatusTransaksi(): menanyakan status pembayaran langsung ke Midtrans
async function cekStatusTransaksi(orderId) {
  const respons = await fetch(`${URL_API}/${encodeURIComponent(orderId)}/status`, { headers: headerOtorisasi() });
  return respons.json();
}

// Verifikasi signature notifikasi: SHA512(order_id + status_code + gross_amount + server_key)
function signatureValid(notifikasi) {
  const teks = `${notifikasi.order_id}${notifikasi.status_code}${notifikasi.gross_amount}${process.env.MIDTRANS_SERVER_KEY || ''}`;
  const hash = crypto.createHash('sha512').update(teks).digest('hex');
  return hash === notifikasi.signature_key;
}

// Menerjemahkan status Midtrans menjadi status pembayaran SAGARA
function terjemahkanStatus(data) {
  const s = data.transaction_status;
  if (s === 'settlement' || (s === 'capture' && data.fraud_status !== 'deny')) return 'SUKSES';
  if (['deny', 'cancel', 'expire', 'failure'].includes(s)) return 'GAGAL';
  return 'MENUNGGU';
}

module.exports = { buatTransaksi, cekStatusTransaksi, signatureValid, terjemahkanStatus, URL_SNAP_JS };
