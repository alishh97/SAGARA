<script setup>
// Kartu pembungkus isi setiap halaman: latar putih, sudut membulat, border tipis, padding lebih kecil di HP.
// Bagian atas berisi judul halaman (h1) dan deskripsi; slot "info" untuk keterangan tambahan di bawah judul,
// slot "aksi" untuk tombol utama halaman (di HP turun ke bawah judul dan selebar kartu).
import { useId } from 'vue'

defineProps({
  judul: { type: String, required: true },
  deskripsi: String,
})
const idJudul = useId()
</script>

<template>
  <section :aria-labelledby="idJudul" class="rounded-2xl border border-border bg-white p-4 sm:p-6 lg:p-8">
    <header class="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div class="min-w-0">
        <h1 :id="idJudul" class="break-words text-2xl font-bold sm:text-3xl">{{ judul }}</h1>
        <p v-if="deskripsi" class="mt-1 max-w-prose text-text-muted">{{ deskripsi }}</p>
        <slot name="info" />
      </div>
      <div v-if="$slots.aksi" class="flex w-full flex-wrap gap-3 sm:w-auto">
        <slot name="aksi" />
      </div>
    </header>
    <div class="mt-6">
      <slot />
    </div>
  </section>
</template>
