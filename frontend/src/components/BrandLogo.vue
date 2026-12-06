<script setup>
// Logo SAGARA (gambar lokal di public/img) + nama aplikasi
defineProps({
  ukuran: { type: String, default: 'md' }, // 'sm' atau 'md'
})
</script>

<template>
  <div class="flex items-center gap-2">
    <img src="/img/logo-sagara.svg" alt="" :class="ukuran === 'sm' ? 'h-8 w-8' : 'h-10 w-10'" />
    <span class="font-bold text-primary" :class="ukuran === 'sm' ? 'text-xl' : 'text-2xl'">SAGARA</span>
  </div>
</template>
