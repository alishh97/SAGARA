<script setup>
// Navigasi bawah untuk HP: 5 menu, ikon + label pendek agar muat di layar kecil.
// Tinggi tetap h-16 (64px); AppLayout memberi ruang setinggi ini supaya footer dan konten tidak tertutup.
import { RouterLink } from 'vue-router'
import { MENU } from './menu'
</script>

<template>
  <nav aria-label="Menu utama"
    class="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
    <div class="grid h-16 grid-cols-5">
      <RouterLink v-for="m in MENU" :key="m.to" :to="m.to"
        class="flex flex-col items-center justify-center gap-1 px-1 text-xs text-text-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
        exact-active-class="font-semibold !text-primary">
        <i :class="m.ikon" class="text-lg" aria-hidden="true"></i>
        <span class="max-w-full truncate">{{ m.label === 'Analisis Foto' ? 'Foto' : m.label }}</span>
      </RouterLink>
    </div>
  </nav>
</template>
