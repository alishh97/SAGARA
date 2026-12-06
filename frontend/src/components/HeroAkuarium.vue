<script setup>
// Ilustrasi hero: Sagi menyapa dari dalam akuarium (dari referensi/maskot-sagi.html).
// Dirancang untuk latar biru primary. Lebarnya 100% dari wadahnya, tinggi menyesuaikan.
import { useId } from 'vue'
import SagiMaskot from './SagiMaskot.vue'

// id gradien & clipPath harus unik di satu halaman, jadi dibuat otomatis oleh Vue
const id = useId()
const idAir = `${id}-air`
const idKaca = `${id}-kaca`
</script>

<template>
  <svg viewBox="0 0 560 440" class="hero block h-auto w-full" role="img"
    aria-label="Ilustrasi Sagi, maskot ikan SAGARA, menyapa dari dalam akuarium">
    <defs>
      <linearGradient :id="idAir" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#97D7FF" /><stop offset="1" stop-color="#4D8DBA" />
      </linearGradient>
      <clipPath :id="idKaca"><rect x="20" y="40" width="520" height="360" rx="36" /></clipPath>
    </defs>

    <!-- akuarium -->
    <rect x="20" y="40" width="520" height="360" rx="36" :fill="`url(#${idAir})`" />
    <g :clip-path="`url(#${idKaca})`">
      <!-- riak permukaan air (dibuat 700 px agar tidak ada celah saat bergeser 140 px) -->
      <path class="riak" d="M0 78 q35 -12 70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 V40 H0Z" fill="#E6F6FF" opacity=".55" />
      <g opacity=".14" fill="#FFFFFF">
        <path d="M90 40 L130 40 L210 400 L160 400Z" /><path d="M330 40 L360 40 L440 400 L400 400Z" />
      </g>
      <!-- pasir -->
      <path d="M0 360 q90 -26 180 0 t180 0 t200 0 V420 H0Z" fill="#FFEFC4" />
      <g fill="#E8D9A8"><circle cx="120" cy="378" r="4" /><circle cx="300" cy="384" r="3" /><circle cx="450" cy="376" r="4" /></g>
      <!-- tanaman -->
      <g class="goyang" style="transform-origin: 70px 370px">
        <path d="M70 370 C50 320 92 290 70 230" stroke="#15803D" stroke-width="12" fill="none" stroke-linecap="round" />
        <path d="M90 372 C112 330 80 300 104 260" stroke="#22A05A" stroke-width="10" fill="none" stroke-linecap="round" />
      </g>
      <g class="goyang b" style="transform-origin: 490px 370px">
        <path d="M490 370 C470 330 510 300 488 250" stroke="#15803D" stroke-width="12" fill="none" stroke-linecap="round" />
        <path d="M468 372 C450 340 476 318 460 288" stroke="#22A05A" stroke-width="9" fill="none" stroke-linecap="round" />
      </g>
      <!-- batu & bintang laut -->
      <ellipse cx="400" cy="366" rx="40" ry="18" fill="#64748B" /><ellipse cx="430" cy="372" rx="24" ry="12" fill="#94A3B8" />
      <path d="M200 370l6-12 6 12 13 2-10 8 3 12-12-6-12 6 3-12-10-8z" fill="#F59E0B" />
      <!-- teman kecil -->
      <g class="renang">
        <g transform="translate(150 130) scale(.55)">
          <path d="M70 40 L96 22 Q90 40 96 58 Z" fill="#F59E0B" /><ellipse cx="40" cy="40" rx="34" ry="24" fill="#FFEFC4" /><circle cx="24" cy="36" r="5" fill="#0F172A" />
        </g>
      </g>
      <g class="renang b">
        <g transform="translate(420 180) scale(-.45 .45)">
          <path d="M70 40 L96 22 Q90 40 96 58 Z" fill="#086288" /><ellipse cx="40" cy="40" rx="34" ry="24" fill="#E6F6FF" /><circle cx="24" cy="36" r="5" fill="#0F172A" />
        </g>
      </g>
      <!-- gelembung -->
      <g fill="none" stroke="#FFFFFF" stroke-width="3">
        <circle class="gel" cx="190" cy="300" r="8" /><circle class="gel b" cx="210" cy="320" r="5" />
        <circle class="gel c" cx="380" cy="300" r="7" /><circle class="gel b" cx="360" cy="330" r="4" />
      </g>
      <!-- Sagi: komponen yang sama dengan maskot di halaman lain, diperbesar 1,25x (190 x 1,25 = 237,5) -->
      <SagiMaskot ekspresi="menyapa" garis dekoratif x="176" y="150" :ukuran="237.5" />
    </g>
    <rect x="20" y="40" width="520" height="360" rx="36" fill="none" stroke="#E6F6FF" stroke-width="8" opacity=".7" />

    <!-- balon kata -->
    <g class="muncul">
      <rect x="350" y="6" width="190" height="56" rx="18" fill="#FFFFFF" />
      <path d="M384 60 l-8 20 22 -20z" fill="#FFFFFF" />
      <text x="445" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#086288"
        font-family="Inter, Arial, sans-serif">Halo, aku Sagi!</text>
    </g>
  </svg>
</template>

<style scoped>
.goyang { animation: goyang 3s ease-in-out infinite; }
.goyang.b { animation-delay: 1.2s; }
.renang { animation: renang 6s ease-in-out infinite; }
.renang.b { animation-delay: 2s; animation-duration: 7s; }
.riak { animation: riak 4s linear infinite; }
.muncul { animation: muncul 3s ease-in-out infinite; transform-origin: 445px 40px; }
.gel { animation: naik 3s ease-in infinite; opacity: 0; }
.gel.b { animation-delay: 1s; }
.gel.c { animation-delay: 2s; }

@keyframes goyang { 50% { transform: rotate(5deg); } }
@keyframes renang { 50% { transform: translate(24px, -10px); } }
@keyframes riak { to { transform: translateX(-140px); } }
@keyframes muncul { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
@keyframes naik {
  0% { opacity: 0; transform: translateY(0); }
  20% { opacity: 0.9; }
  100% { opacity: 0; transform: translateY(-60px); }
}

@media (prefers-reduced-motion: reduce) {
  .hero * { animation: none !important; }
  .gel { opacity: 0.6; }
}
</style>
