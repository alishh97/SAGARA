<script setup>
// Header untuk tampilan HP (di layar md ke atas diganti SidebarNav)
import { RouterLink } from 'vue-router'
import BrandLogo from './BrandLogo.vue'

defineProps({ tamu: Boolean, namaPengguna: String })
const emit = defineEmits(['keluar'])
</script>

<template>
  <header class="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-border bg-white px-4 py-2 sm:px-6 md:hidden">
    <BrandLogo ukuran="sm" />
    <!-- Mode jelajah (mode tamu): label + Masuk (tombol Daftar ada di banner Sagi, supaya muat di 390px) -->
    <div v-if="tamu" class="flex items-center gap-2">
      <span class="rounded-full bg-bg px-2.5 py-1 text-xs font-semibold text-text-muted">Mode jelajah</span>
      <RouterLink to="/login" class="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white">Masuk</RouterLink>
    </div>
    <!-- Sudah login: ikon profil (ke /profil) + Keluar. Tombol 44 x 44 px supaya mudah disentuh. -->
    <div v-else class="flex items-center gap-1">
      <RouterLink to="/profil" :aria-label="`Profil ${namaPengguna || ''}`.trim()" title="Profil"
        class="flex h-11 w-11 items-center justify-center rounded-full text-2xl text-primary hover:bg-bg focus-visible:outline-2 focus-visible:outline-primary"
        exact-active-class="bg-primary-light">
        <i class="fa-solid fa-circle-user" aria-hidden="true"></i>
      </RouterLink>
      <button type="button" class="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-text-muted hover:bg-bg"
        @click="emit('keluar')">
        <i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>Keluar
      </button>
    </div>
  </header>
</template>
