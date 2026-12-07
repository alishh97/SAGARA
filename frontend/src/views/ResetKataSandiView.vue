<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { api } from '@/services/api'
import HeroAkuarium from '@/components/HeroAkuarium.vue'
import PesanError from '@/components/PesanError.vue'
import SagiMaskot from '@/components/SagiMaskot.vue'

const router = useRouter()
const route = useRoute()

const token = typeof route.query.token === 'string' ? route.query.token : ''
// 'memeriksa' -> 'valid' / 'tidakValid'
const status = ref('memeriksa')
const pesanTidakValid = ref('')

const kataSandi = ref('')
const tampilkanSandi = ref(false)
const pesanError = ref('')
const memuat = ref(false)

// Syarat sama dengan Registrasi (dan fungsi kataSandiValid di backend)
const syaratSandi = computed(() => [
  { teks: 'Minimal 8 karakter', ok: kataSandi.value.length >= 8 },
  { teks: 'Mengandung huruf', ok: /[A-Za-z]/.test(kataSandi.value) },
  { teks: 'Mengandung angka', ok: /[0-9]/.test(kataSandi.value) },
])
const sandiValid = computed(() => syaratSandi.value.every((s) => s.ok))

const PESAN_TIDAK_BERLAKU = 'Tautan sudah tidak berlaku, silakan ulangi permintaan reset kata sandi'

// Periksa tautan lebih dulu, supaya pengguna tidak mengetik kata sandi baru untuk tautan yang sudah mati
onMounted(async () => {
  if (!token) {
    pesanTidakValid.value = PESAN_TIDAK_BERLAKU
    status.value = 'tidakValid'
    return
  }
  try {
    await api.post('/auth/validasi-token-reset', { token })
    status.value = 'valid'
  } catch (err) {
    pesanTidakValid.value = err.pesan || PESAN_TIDAK_BERLAKU
    status.value = 'tidakValid'
  }
})

// UC-04: simpan kata sandi baru
async function simpan() {
  pesanError.value = ''
  if (!kataSandi.value) {
    pesanError.value = 'Harap isi kolom ini'
    return
  }
  if (!sandiValid.value) {
    pesanError.value = 'Kata sandi belum memenuhi syarat'
    return
  }
  memuat.value = true
  try {
    await api.post('/auth/reset-kata-sandi', { token, kataSandiBaru: kataSandi.value })
    router.push({ path: '/login', query: { reset: '1' } })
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
      <p v-if="status === 'memeriksa'" role="status" class="text-text-muted">Memeriksa tautan...</p>

      <!-- Tautan tidak valid / kedaluwarsa / sudah dipakai -->
      <div v-else-if="status === 'tidakValid'" class="w-full max-w-sm text-center">
        <SagiMaskot ekspresi="bingung" dekoratif :ukuran="140" class="mx-auto" />
        <h2 class="mt-4 text-2xl font-bold sm:text-3xl">Tautan tidak berlaku</h2>
        <p role="alert" class="mt-3 text-text-muted">{{ pesanTidakValid }}</p>
        <RouterLink to="/lupa-kata-sandi"
          class="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-primary py-3 font-semibold text-white hover:bg-primary/90">
          Minta tautan baru
        </RouterLink>
        <RouterLink to="/login" class="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>Kembali ke halaman masuk
        </RouterLink>
      </div>

      <!-- Form kata sandi baru -->
      <form v-else class="w-full max-w-sm" @submit.prevent="simpan">
        <h2 class="text-2xl font-bold sm:text-3xl">Buat kata sandi baru</h2>
        <p class="mt-1 text-text-muted">Gunakan kata sandi yang belum pernah Anda pakai di SAGARA</p>

        <label for="reset-sandi" class="mt-8 block text-sm font-semibold">Kata sandi baru</label>
        <div class="relative mt-2">
          <input id="reset-sandi" v-model="kataSandi" :type="tampilkanSandi ? 'text' : 'password'" autocomplete="new-password"
            aria-describedby="syarat-sandi" placeholder="Buat kata sandi baru"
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
          {{ memuat ? 'Menyimpan...' : 'Simpan kata sandi' }}
        </button>

        <RouterLink to="/login" class="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>Kembali ke halaman masuk
        </RouterLink>
      </form>
    </div>
  </div>
</template>
