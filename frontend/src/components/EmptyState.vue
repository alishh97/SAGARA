<script setup>
// Tampilan kosong atau gagal dimuat, ditemani maskot Sagi.
// ekspresi 'mencatat' untuk data kosong, 'bingung' untuk data yang gagal dimuat.
import SagiMaskot from './SagiMaskot.vue'

const props = defineProps({
  judul: { type: String, required: true },
  pesan: String,
  ekspresi: { type: String, default: 'mencatat' },
  ringkas: Boolean, // versi kecil tanpa bingkai, untuk dipakai di dalam kartu lain
})
const gagal = props.ekspresi === 'bingung'

// Data gagal dimuat: muat ulang halaman supaya semua data diambil lagi dari awal
const muatUlang = () => window.location.reload()
</script>

<template>
  <div :role="gagal ? 'alert' : undefined"
    :class="ringkas
      ? 'flex flex-col items-center px-4 py-6 text-center'
      : 'flex flex-col items-center rounded-xl border border-dashed border-border bg-bg/60 px-5 py-8 text-center sm:p-10'">
    <SagiMaskot :ekspresi="ekspresi" dekoratif :ukuran="ringkas ? 110 : 150" />
    <p class="mt-4 text-lg font-semibold">{{ judul }}</p>
    <p v-if="pesan" class="mt-1 max-w-md text-text-muted">{{ pesan }}</p>
    <slot>
      <button v-if="gagal" type="button" @click="muatUlang"
        class="mt-5 min-h-11 rounded-lg bg-primary px-6 py-3 font-semibold text-white hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        <i class="fa-solid fa-rotate-right mr-2" aria-hidden="true"></i>Coba lagi
      </button>
    </slot>
  </div>
</template>
