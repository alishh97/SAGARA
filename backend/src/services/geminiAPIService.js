const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const NAMA_MODEL = process.env.GEMINI_MODEL;
const BATAS_WAKTU_MS = 30000; // batas tunggu respons sebelum dianggap timeout

// Membatalkan pemanggilan yang terlalu lama agar sistem tidak menggantung
function denganBatasWaktu(promise) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), BATAS_WAKTU_MS)),
  ]);
}

// Coba ulang SATU kali bila Gemini sedang sibuk sementara (503) atau error internal (500).
// Error lain (400 lokasi/permintaan salah, 429 kuota, TIMEOUT) tidak diulang karena
// hasilnya tidak akan berubah atau justru membuat pengguna menunggu terlalu lama.
const JEDA_ULANG_MS = 1500;
function bolehDiulang(err) {
  return err?.status === 503 || err?.status === 500;
}
async function denganCobaUlang(panggil) {
  try {
    return await panggil();
  } catch (err) {
    if (!bolehDiulang(err)) throw err;
    console.warn(`Gemini ${err.status}, mencoba ulang sekali...`);
    await new Promise((r) => setTimeout(r, JEDA_ULANG_MS));
    return panggil();
  }
}

// Ambil teks jawaban dan jumlah token yang terpakai (untuk statistik admin)
function ambilHasil(respons) {
  return { teks: respons.text, jumlahToken: respons.usageMetadata?.totalTokenCount || 0 };
}

// kirimPromptChat(prompt): { teks, jumlahToken }
async function kirimPromptChat(instruksiSistem, prompt) {
  const respons = await denganCobaUlang(() =>
    denganBatasWaktu(
      ai.models.generateContent({
        model: NAMA_MODEL,
        contents: prompt,
        config: { systemInstruction: instruksiSistem },
      })
    )
  );
  return ambilHasil(respons);
}

// kirimPromptAnalisisFoto(prompt, foto): { teks, jumlahToken }
async function kirimPromptAnalisisFoto(instruksiSistem, prompt, fotoBase64, mimeType) {
  const respons = await denganCobaUlang(() =>
    denganBatasWaktu(
      ai.models.generateContent({
        model: NAMA_MODEL,
        contents: [{ inlineData: { mimeType, data: fotoBase64 } }, { text: prompt }],
        config: { systemInstruction: instruksiSistem },
      })
    )
  );
  return ambilHasil(respons);
}

module.exports = { kirimPromptChat, kirimPromptAnalisisFoto };