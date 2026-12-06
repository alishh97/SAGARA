<script setup>
// Pesan error singkat (validasi form, gagal menyimpan, layanan tidak tersedia) dengan Sagi kecil yang bingung.
// Teks memakai warna teks utama, bukan merah, supaya kontrasnya tetap memenuhi WCAG di atas latar merah muda.
import SagiMaskot from './SagiMaskot.vue'

defineProps({ pesan: { type: String, required: true } })
</script>

<template>
  <div role="alert" class="flex items-center gap-3 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm">
    <SagiMaskot ekspresi="bingung" dekoratif :ukuran="44" class="shrink-0" />
    <p>{{ pesan }}</p>
  </div>
</template>
