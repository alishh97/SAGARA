<script setup>
// Navigasi samping untuk tablet dan desktop (md ke atas).
// Profil diakses lewat nama pengguna di bagian bawah, bukan dari menu utama.
import { RouterLink } from 'vue-router'
import BrandLogo from './BrandLogo.vue'
import { MENU } from './menu'

defineProps({ namaPengguna: String, tamu: Boolean })
const emit = defineEmits(['keluar'])
</script>

<template>
  <aside class="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-white p-5 md:flex">
    <BrandLogo class="mb-8" />
    <nav aria-label="Menu utama" class="flex flex-col gap-1">
      <RouterLink v-for="m in MENU" :key="m.to" :to="m.to"
        class="flex items-center gap-3 rounded-lg px-4 py-2.5 text-text-muted hover:bg-bg focus-visible:outline-2 focus-visible:outline-primary"
        exact-active-class="!bg-primary-light font-semibold !text-text">
        <i :class="m.ikon" class="w-5 text-center" aria-hidden="true"></i>
        {{ m.label }}
      </RouterLink>
    </nav>
    <!-- Mode jelajah (mode tamu): label dan tombol Masuk, menggantikan nama pengguna dan Keluar.
         Tombol Daftar tidak diulang di sini karena sudah ada di banner Sagi. -->
    <div v-if="tamu" class="mt-auto flex flex-col gap-2 border-t border-border pt-4">
      <p class="flex items-center gap-2 px-1 text-sm font-semibold text-text-muted">
        <i class="fa-solid fa-compass" aria-hidden="true"></i>Mode jelajah
      </p>
      <RouterLink to="/login" class="rounded-lg bg-primary px-4 py-2.5 text-center font-semibold text-white hover:bg-primary/90">Masuk</RouterLink>
    </div>
    <div v-else class="mt-auto border-t border-border pt-4">
      <RouterLink to="/profil" title="Buka profil"
        class="flex min-h-11 items-center gap-3 rounded-lg px-4 py-2 font-semibold text-text hover:bg-bg hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
        exact-active-class="!bg-primary-light">
        <i class="fa-solid fa-circle-user w-5 text-center text-xl text-primary" aria-hidden="true"></i>
        <span class="min-w-0 truncate">{{ namaPengguna }}</span>
        <span class="sr-only">(profil)</span>
      </RouterLink>
      <button type="button" class="flex min-h-11 w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left text-text-muted hover:bg-bg focus-visible:outline-2 focus-visible:outline-primary"
        @click="emit('keluar')">
        <i class="fa-solid fa-right-from-bracket w-5 text-center" aria-hidden="true"></i>Keluar
      </button>
    </div>
  </aside>
</template>