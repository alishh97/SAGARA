<script setup>
import { ref } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import HeroAkuarium from '@/components/HeroAkuarium.vue'
import PesanError from '@/components/PesanError.vue'

const router = useRouter()
const auth = useAuthStore()
const route = useRoute()

const email = ref('')
const kataSandi = ref('')
const pesanError = ref('')
const memuat = ref(false)

// UC-02: Login
async function masuk() {
  pesanError.value = ''
  if (!email.value || !kataSandi.value) {
    pesanError.value = 'Harap isi kolom ini'
    return
  }
  memuat.value = true
  try {
    await auth.login(email.value, kataSandi.value)
    router.push('/dashboard')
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

    <!-- Form login -->
    <div class="flex flex-1 items-center justify-center px-5 py-8 sm:px-6 sm:py-10">
      <form class="w-full max-w-sm" @submit.prevent="masuk">
        <h2 class="text-2xl font-bold sm:text-3xl">Masuk ke SAGARA</h2>
        <p class="mt-1 text-text-muted">Selamat datang kembali</p>
        <p v-if="route.query.terdaftar" class="mt-4 rounded-lg bg-success/10 px-4 py-2 text-sm text-success">
          Registrasi berhasil, silakan masuk
        </p>
        <p v-if="route.query.reset" class="mt-4 rounded-lg bg-success/10 px-4 py-2 text-sm text-success">
          Kata sandi berhasil diubah, silakan masuk
        </p>

        <label for="email" class="mt-8 block text-sm font-semibold">Email</label>
        <input id="email" v-model="email" autocomplete="email" type="email" placeholder="nama@email.com"
          class="mt-2 w-full rounded-lg border border-border bg-white px-4 py-3 outline-none focus:border-primary" />

        <label for="kata-sandi" class="mt-5 block text-sm font-semibold">Kata sandi</label>
        <input id="kata-sandi" v-model="kataSandi" autocomplete="current-password" type="password" placeholder="Masukkan kata sandi"
          class="mt-2 w-full rounded-lg border border-border bg-white px-4 py-3 outline-none focus:border-primary" />
        <div class="mt-1 text-right">
          <RouterLink to="/lupa-kata-sandi" class="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">
            Lupa kata sandi?
          </RouterLink>
        </div>

        <PesanError v-if="pesanError" :pesan="pesanError" class="mt-4" />

        <button type="submit" :disabled="memuat"
          class="mt-6 min-h-12 w-full rounded-lg bg-primary py-3 font-semibold text-white hover:bg-primary/90 disabled:opacity-60">
          {{ memuat ? 'Memproses...' : 'Masuk' }}
        </button>

        <p class="mt-4 text-sm text-text-muted">
          Belum punya akun?
          <RouterLink to="/registrasi" class="inline-flex min-h-11 items-center font-semibold text-primary">Daftar</RouterLink>
        </p>
        <RouterLink to="/" class="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>Kembali ke Beranda
        </RouterLink>
      </form>
    </div>
  </div>
</template>