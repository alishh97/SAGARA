<script setup>
// Tampilan "belum punya wadah": Sagi mencatat + tombol besar "Tambah wadah" ke /wadah/tambah.
// Dipakai di Dashboard, Chatbot, Analisis Foto, dan Riwayat.
// Di mode jelajah, router guard (meta butuhAkun) membatalkan pindah halaman dan membuka modal ajakan daftar,
// jadi komponen ini tidak perlu mengecek mode jelajah sendiri.
import { RouterLink } from 'vue-router'
import EmptyState from './EmptyState.vue'

defineProps({
  judul: { type: String, default: 'Belum ada wadah' },
  pesan: String,
})
</script>

<template>
  <EmptyState :judul="judul" :pesan="pesan">
    <RouterLink to="/wadah/tambah"
      class="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-8 py-4 text-lg font-semibold text-white hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto">
      <i class="fa-solid fa-plus" aria-hidden="true"></i>Tambah wadah
    </RouterLink>
  </EmptyState>
</template>
