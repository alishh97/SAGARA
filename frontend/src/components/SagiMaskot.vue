<script setup>
// Maskot SAGARA "Sagi" (SVG + animasi CSS), digambar ulang dari referensi/maskot-sagi.html.
// Ekspresi: menyapa (beranda), mencatat (tampilan kosong), bingung (error), merayakan (berhasil).
import { computed } from 'vue'

const props = defineProps({
  ekspresi: {
    type: String,
    default: 'menyapa',
    validator: (v) => ['menyapa', 'mencatat', 'bingung', 'merayakan'].includes(v),
  },
  ukuran: { type: [Number, String], default: 160 }, // lebar dalam px; tinggi mengikuti rasio gambar
  garis: Boolean, // garis tepi biru tua, supaya Sagi tetap jelas di latar biru (ilustrasi hero)
  dekoratif: Boolean, // true jika teks di sekitarnya sudah menjelaskan, jadi disembunyikan dari pembaca layar
})

const LABEL = {
  menyapa: 'Sagi, maskot SAGARA, sedang menyapa',
  mencatat: 'Sagi, maskot SAGARA, sedang mencatat',
  bingung: 'Sagi, maskot SAGARA, terlihat bingung',
  merayakan: 'Sagi, maskot SAGARA, sedang merayakan',
}
// Bentuk wajah dan gerakan seluruh badan untuk setiap ekspresi (sesuai referensi)
const muka = computed(() => ({ bingung: 'bingung', merayakan: 'tutup' })[props.ekspresi] || 'senang')
const gerak = computed(() => ({ mencatat: 'miring', merayakan: 'lompat' })[props.ekspresi] || '')
const tinggi = computed(() => (Number(props.ukuran) * 170) / 190)
</script>

<template>
  <svg viewBox="0 0 190 170" :width="ukuran" :height="tinggi" overflow="visible" focusable="false"
    class="sagi" :class="{ 'sagi-garis': garis }"
    :role="dekoratif ? undefined : 'img'" :aria-label="dekoratif ? undefined : LABEL[ekspresi]"
    :aria-hidden="dekoratif ? 'true' : undefined">
    <!-- gelembung -->
    <circle class="gel" cx="40" cy="40" r="5" fill="none" stroke="#4D8DBA" stroke-width="2" />
    <circle class="gel b" cx="30" cy="50" r="3" fill="none" stroke="#4D8DBA" stroke-width="2" />
    <circle class="gel c" cx="48" cy="56" r="4" fill="none" stroke="#4D8DBA" stroke-width="2" />

    <g class="ikan">
      <g :class="gerak">
        <!-- badan -->
        <g class="ekor"><path class="tepi" d="M138 80 Q160 52 182 46 Q172 80 182 114 Q160 108 138 80 Z" fill="#4D8DBA" /></g>
        <path class="tepi" d="M68 40 Q92 6 120 40 Z" fill="#4D8DBA" />
        <ellipse class="tepi" cx="88" cy="80" rx="62" ry="48" fill="#97D7FF" />
        <ellipse cx="84" cy="100" rx="42" ry="22" fill="#E6F6FF" />
        <path d="M96 92 q16 4 22 20 q-18 0 -22 -20z" fill="#4D8DBA" opacity=".9" />
        <circle cx="48" cy="92" r="8" fill="#F9A8B8" opacity=".75" />
        <path d="M112 60 q6 6 0 12 M122 60 q6 6 0 12" stroke="#4D8DBA" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6" />

        <!-- wajah -->
        <template v-if="muka === 'tutup'">
          <path d="M54 70 q8 -8 16 0" stroke="#0F172A" stroke-width="3.5" fill="none" stroke-linecap="round" />
          <path d="M42 84 q10 12 20 0" fill="#0F172A" />
        </template>
        <template v-else>
          <g class="mata">
            <circle cx="62" cy="70" r="11" fill="#0F172A" />
            <circle cx="66" cy="66" r="4" fill="#fff" />
            <circle v-if="muka === 'senang'" cx="58" cy="74" r="1.8" fill="#fff" />
          </g>
          <path v-if="muka === 'senang'" d="M40 86 q8 9 16 0" stroke="#0F172A" stroke-width="3" fill="none" stroke-linecap="round" />
          <path v-else d="M40 90 q8 -5 16 0" stroke="#0F172A" stroke-width="3" fill="none" stroke-linecap="round" />
        </template>

        <!-- aksesori per ekspresi -->
        <text v-if="ekspresi === 'menyapa'" class="lambai" x="128" y="34" font-size="26">👋</text>
        <g v-else-if="ekspresi === 'mencatat'" transform="translate(20 108)">
          <rect width="46" height="56" rx="6" fill="#FFEFC4" stroke="#086288" stroke-width="3" />
          <path d="M10 16h26M10 28h26M10 40h16" stroke="#086288" stroke-width="3" stroke-linecap="round" />
        </g>
        <text v-else-if="ekspresi === 'bingung'" x="122" y="30" font-size="34" font-weight="800" fill="#F59E0B">?</text>
        <template v-else>
          <g class="konfeti">
            <rect x="20" y="0" width="8" height="8" fill="#F59E0B" transform="rotate(20 24 4)" />
            <rect x="150" y="10" width="8" height="8" fill="#15803D" />
            <circle cx="110" cy="0" r="4" fill="#DC2626" />
            <rect x="60" y="-6" width="7" height="7" fill="#086288" />
          </g>
          <path d="M72 30 L88 -4 L104 30 Z" fill="#F59E0B" />
          <circle cx="88" cy="-6" r="5" fill="#DC2626" />
        </template>
      </g>
    </g>
  </svg>
</template>

<style scoped>
/* Animasi dari referensi. Titik putar memakai koordinat gambar (viewBox 190 x 170). */
.ikan { animation: apung 3s ease-in-out infinite; }
.ekor { animation: kibas 0.6s ease-in-out infinite alternate; transform-origin: 150px 80px; }
.mata { animation: kedip 4s infinite; transform-box: fill-box; transform-origin: center; }
.gel { animation: naik 3s ease-in infinite; opacity: 0; }
.gel.b { animation-delay: 1s; }
.gel.c { animation-delay: 2s; }
.miring { animation: miring 2.4s ease-in-out infinite; transform-origin: 95px 85px; }
.lompat { animation: lompat 1s ease-in-out infinite; }
.konfeti { animation: jatuh 1.6s linear infinite; }
/* Tangan melambai di tempat (berputar dari pergelangan), bukan ikut berputar mengelilingi badan */
.lambai { animation: miring 1.2s ease-in-out infinite; transform-box: fill-box; transform-origin: 20% 90%; }

/* Garis tepi untuk ilustrasi hero di atas latar biru */
.sagi-garis .tepi { stroke: #086288; stroke-width: 3.5; stroke-linejoin: round; }

@keyframes apung { 50% { transform: translateY(-8px); } }
@keyframes kibas { to { transform: rotate(14deg); } }
@keyframes kedip { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(0.1); } }
@keyframes naik {
  0% { opacity: 0; transform: translateY(0); }
  20% { opacity: 0.9; }
  100% { opacity: 0; transform: translateY(-60px); }
}
@keyframes lompat { 50% { transform: translateY(-16px) rotate(-6deg); } }
@keyframes jatuh { from { transform: translateY(-20px); } to { transform: translateY(40px); opacity: 0; } }
@keyframes miring { 50% { transform: rotate(-8deg); } }

/* Pengguna yang mengaktifkan "kurangi gerakan" di sistemnya: semua animasi dimatikan,
   gelembung tetap terlihat diam supaya gambarnya tidak terasa kosong */
@media (prefers-reduced-motion: reduce) {
  .sagi * { animation: none !important; }
  .gel { opacity: 0.6; }
}
</style>
