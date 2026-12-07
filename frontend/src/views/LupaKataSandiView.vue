<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { api } from '@/services/api'
import HeroAkuarium from '@/components/HeroAkuarium.vue'
import PesanError from '@/components/PesanError.vue'
import SagiMaskot from '@/components/SagiMaskot.vue'

const email = ref('')
const pesanError = ref('')
const pesanTerkirim = ref('')
const memuat = ref(false)

// UC-04: minta tautan reset kata sandi. Pesan dari server sengaja sama untuk email terdaftar
// maupun tidak, jadi halaman ini juga tidak membedakannya.
async function kirim() {
  pesanError.value = ''
  if (!email.value.trim()) {
    pesanError.value = 'Harap isi kolom ini'
    return
  }
  memuat.value = true
  try {
    const data = await api.post('/auth/lupa-kata-sandi', { email: email.value })
    pesanTerkirim.value = data.pesan
  } catch (err) {
    pesanError.value = err.pesan || 'Terjadi kesalahan, silakan coba lagi'
  } finally {
    memuat.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen flex-col md:flex-row">
    <!-- Panel merek -->
    <div class="bg-primary px-5 py-8 text-white sm:px-6 sm:py-10 md:flex md:w-1/2 md:flex-col md:px-14 md:py-12">
      <div class="flex items-center gap-2">
        <img src="/img/logo-sagara.svg" alt="" class="h-10 w-10 rounded-xl ring-2 ring-white/40" />
        <p class="text-xl font-bold">SAGARA</p>
      </div>
      <div class="mt-4 md:my-auto">
        <h1 class="text-2xl font-bold md:text-5xl md:leading-tight">
          Asisten AI untuk perawatan akuarium dan kolam Anda
        </h1>
        <p class="mt-4 hidden text-white/90 md:block">
          Pantau kondisi, tanya AI, dan analisis foto dalam satu tempat
        </p>
        <HeroAkuarium class="mt-8 !hidden max-w-md md:!block" />
      </div>
    </div>

    <div class="flex flex-1 items-center justify-center px-5 py-8 sm:px-6 sm:py-10">
      <!-- Setelah terkirim -->
      <div v-if="pesanTerkirim" class="w-full max-w-sm text-center">
        <SagiMaskot ekspresi="merayakan" dekoratif :ukuran="140" class="mx-auto" />
        <h2 class="mt-4 text-2xl font-bold sm:text-3xl">Cek email Anda</h2>
        <p role="status" class="mt-3 text-text-muted">{{ pesanTerkirim }}</p>
        <RouterLink to="/login"
          class="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-primary py-3 font-semibold text-white hover:bg-primary/90">
          Kembali ke halaman masuk
        </RouterLink>
      </div>

      <!-- Form email -->
      <form v-else class="w-full max-w-sm" @submit.prevent="kirim">
        <h2 class="text-2xl font-bold sm:text-3xl">Lupa kata sandi</h2>
        <p class="mt-1 text-text-muted">Masukkan email akun Anda, kami kirimkan tautan untuk membuat kata sandi baru</p>

        <label for="lupa-email" class="mt-8 block text-sm font-semibold">Email</label>
        <input id="lupa-email" v-model="email" autocomplete="email" type="email" placeholder="nama@email.com"
          class="mt-2 w-full rounded-lg border border-border bg-white px-4 py-3 outline-none focus:border-primary" />

        <PesanError v-if="pesanError" :pesan="pesanError" class="mt-4" />

        <button type="submit" :disabled="memuat"
          class="mt-6 min-h-12 w-full rounded-lg bg-primary py-3 font-semibold text-white hover:bg-primary/90 disabled:opacity-60">
          {{ memuat ? 'Mengirim...' : 'Kirim tautan reset' }}
        </button>

        <RouterLink to="/login" class="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>Kembali ke halaman masuk
        </RouterLink>
      </form>
    </div>
  </div>
</template>
