<script setup>
import { ref, computed } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import HeroAkuarium from '@/components/HeroAkuarium.vue'
import PesanError from '@/components/PesanError.vue'

const router = useRouter()
const auth = useAuthStore()

const nama = ref('')
const email = ref('')
const kataSandi = ref('')
const pesanError = ref('')
const memuat = ref(false)
const tampilkanSandi = ref(false)

// Aturan kata sandi ditampilkan langsung di bawah kolom supaya pengguna tahu syaratnya sejak awal
const syaratSandi = computed(() => [
  { teks: 'Minimal 8 karakter', ok: kataSandi.value.length >= 8 },
  { teks: 'Mengandung huruf', ok: /[A-Za-z]/.test(kataSandi.value) },
  { teks: 'Mengandung angka', ok: /[0-9]/.test(kataSandi.value) },
])
const sandiValid = computed(() => syaratSandi.value.every((s) => s.ok))

// UC-01: Registrasi Akun
async function daftar() {
  pesanError.value = ''
  if (!nama.value || !email.value || !kataSandi.value) {
    pesanError.value = 'Harap isi kolom ini'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    pesanError.value = 'Format email tidak valid'
    return
  }
  if (!sandiValid.value) {
    pesanError.value = 'Kata sandi belum memenuhi syarat'
    return
  }
  memuat.value = true
  try {
    await auth.registrasi(nama.value, email.value, kataSandi.value)
    router.push({ path: '/login', query: { terdaftar: '1' } })
  } catch (err) {
    pesanError.value = err.pesan || 'Terjadi kesalahan, silakan coba lagi'
  } finally {
    memuat.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen flex-col md:flex-row">
    <div class="bg-primary px-5 py-8 text-white sm:px-6 sm:py-10 md:flex md:w-1/2 md:flex-col md:px-14 md:py-12">
      <p class="text-xl font-bold">SAGARA</p>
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
      <form class="w-full max-w-sm" @submit.prevent="daftar">
        <h2 class="text-2xl font-bold sm:text-3xl">Daftar ke SAGARA</h2>
        <p class="mt-1 text-text-muted">Buat akun untuk mulai mengelola wadahmu</p>

        <label for="daftar-nama" class="mt-8 block text-sm font-semibold">Nama</label>
        <input id="daftar-nama" v-model="nama" type="text" autocomplete="name" placeholder="Nama lengkap"
          class="mt-2 w-full rounded-lg border border-border bg-white px-4 py-3 outline-none focus:border-primary" />

        <label for="daftar-email" class="mt-5 block text-sm font-semibold">Email</label>
        <input id="daftar-email" v-model="email" type="email" autocomplete="email" placeholder="nama@email.com"
          class="mt-2 w-full rounded-lg border border-border bg-white px-4 py-3 outline-none focus:border-primary" />

        <label for="daftar-sandi" class="mt-5 block text-sm font-semibold">Kata sandi</label>
        <div class="relative mt-2">
          <input id="daftar-sandi" v-model="kataSandi" :type="tampilkanSandi ? 'text' : 'password'" autocomplete="new-password"
            aria-describedby="syarat-sandi" placeholder="Buat kata sandi"
            class="w-full rounded-lg border border-border bg-white px-4 py-3 pr-24 outline-none focus:border-primary" />
          <button type="button" class="absolute inset-y-0 right-0 min-w-11 px-4 text-sm font-semibold text-primary" :aria-pressed="tampilkanSandi"
            @click="tampilkanSandi = !tampilkanSandi">{{ tampilkanSandi ? 'Sembunyi' : 'Lihat' }}</button>
        </div>
        <ul id="syarat-sandi" class="mt-2 space-y-1 text-sm">
          <li v-for="s in syaratSandi" :key="s.teks" :class="s.ok ? 'text-primary' : 'text-text-muted'">
            {{ s.ok ? '✓' : '•' }} {{ s.teks }}
          </li>
        </ul>

        <PesanError v-if="pesanError" :pesan="pesanError" class="mt-4" />

        <button type="submit" :disabled="memuat"
          class="mt-6 min-h-12 w-full rounded-lg bg-primary py-3 font-semibold text-white hover:bg-primary/90 disabled:opacity-60">
          {{ memuat ? 'Memproses...' : 'Daftar' }}
        </button>

        <p class="mt-4 text-sm text-text-muted">
          Sudah punya akun?
          <RouterLink to="/login" class="inline-flex min-h-11 items-center font-semibold text-primary">Masuk</RouterLink>
        </p>
        <RouterLink to="/" class="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>Kembali ke Beranda
        </RouterLink>
      </form>
    </div>
  </div>
</template>