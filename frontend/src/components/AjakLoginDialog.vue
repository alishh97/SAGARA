<script setup>
// Modal ajakan daftar/masuk di mode jelajah (mode tamu), muncul saat mencoba fitur yang butuh akun.
// Esc atau klik di luar kotak menutup dialog; fokus keyboard dikembalikan ke tombol sebelumnya.
import { onMounted, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import SagiMaskot from './SagiMaskot.vue'
import { useAjakanStore } from '@/stores/ajakan'

const ajakan = useAjakanStore()
const tombolDaftar = ref(null)
let fokusSebelumnya = null

const tekanTombol = (e) => e.key === 'Escape' && ajakan.tutup()

onMounted(() => {
  fokusSebelumnya = document.activeElement
  window.addEventListener('keydown', tekanTombol)
  tombolDaftar.value?.$el.focus()
})
onUnmounted(() => {
  window.removeEventListener('keydown', tekanTombol)
  fokusSebelumnya?.focus?.()
})
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" @click.self="ajakan.tutup()">
    <div role="dialog" aria-modal="true" aria-labelledby="judul-ajak-login" aria-describedby="isi-ajak-login"
      class="max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-5 text-center sm:p-6">
      <SagiMaskot ekspresi="menyapa" dekoratif :ukuran="130" class="mx-auto" />
      <h2 id="judul-ajak-login" class="mt-3 text-xl font-bold">Eits, daftar dulu yuk!</h2>
      <p id="isi-ajak-login" class="mt-2 text-text-muted">
        Biar wadah, chat, dan hasil analisismu tersimpan aman, dan tetap ada walau kamu ganti HP.
      </p>
      <div class="mt-6 flex flex-col gap-2">
        <RouterLink ref="tombolDaftar" to="/registrasi" @click="ajakan.tutup()"
          class="rounded-xl bg-primary py-3.5 text-lg font-semibold text-white hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          Daftar gratis
        </RouterLink>
        <RouterLink to="/login" @click="ajakan.tutup()"
          class="rounded-xl border border-primary py-3 font-semibold text-primary hover:bg-primary-light/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          Masuk
        </RouterLink>
        <button type="button" class="min-h-11 rounded-lg py-2 text-sm text-text-muted hover:text-text" @click="ajakan.tutup()">
          Nanti saja
        </button>
      </div>
    </div>
  </div>
</template>
