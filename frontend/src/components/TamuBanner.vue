<script setup>
// Ajakan daftar dari Sagi di atas setiap halaman selama mode jelajah (mode tamu).
// Tombol x menyembunyikannya sampai sesi berakhir.
// Memakai <p>, bukan <h2>, karena letaknya sebelum <h1> halaman (urutan heading tetap rapi)
import { RouterLink } from 'vue-router'
import SagiMaskot from './SagiMaskot.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <section aria-label="Ajakan dari Sagi"
    class="relative mb-5 flex flex-col items-center gap-4 rounded-2xl border border-primary-light bg-primary-light/25 px-4 pb-4 pt-6 text-center sm:flex-row sm:p-5 sm:pr-16 sm:text-left">
    <button type="button" aria-label="Tutup ajakan" @click="auth.tutupBanner()"
      class="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-full text-text-muted hover:bg-white hover:text-text focus-visible:outline-2 focus-visible:outline-primary">
      <i class="fa-solid fa-xmark text-lg" aria-hidden="true"></i>
    </button>
    <SagiMaskot ekspresi="menyapa" dekoratif :ukuran="90" class="shrink-0" />
    <div class="flex-1">
      <p class="font-semibold">Hai, aku Sagi! Yuk, jelajah bareng aku!</p>
      <p class="mt-1 text-sm">Daftar dulu yuk, supaya data wadahmu tersimpan aman di akun.</p>
    </div>
    <div class="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
      <RouterLink to="/registrasi" class="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-center font-semibold text-white hover:bg-primary/90">
        Daftar gratis
      </RouterLink>
      <RouterLink to="/login" class="inline-flex min-h-11 items-center justify-center rounded-lg border border-primary bg-white px-5 py-2.5 text-center font-semibold text-primary">
        Masuk
      </RouterLink>
    </div>
  </section>
</template>
