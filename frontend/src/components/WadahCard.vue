<script setup>
// Kartu ringkas satu wadah di halaman Wadah Saya
defineProps({
  wadah: { type: Object, required: true },
  aktif: Boolean,
})
const emit = defineEmits(['buka', 'chat'])
</script>

<template>
  <article class="flex flex-col rounded-xl border bg-white p-5 transition hover:shadow-md sm:p-6"
    :class="aktif ? 'border-primary' : 'border-border'">
    <div class="flex items-start justify-between gap-3">
      <h2 class="min-w-0 break-words text-xl font-semibold">{{ wadah.nama_wadah }}</h2>
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
        <i :class="wadah.jenis_wadah === 'KOLAM' ? 'fa-solid fa-water' : 'fa-solid fa-fish'" aria-hidden="true"></i>
      </span>
    </div>
    <div>
    <span class="mt-1 inline-block rounded-full bg-bg px-3 py-0.5 text-sm font-semibold">
      {{ wadah.jenis_wadah === 'KOLAM' ? 'Kolam' : 'Akuarium' }}
    </span>
    <span v-if="aktif" class="ml-2 text-sm font-semibold text-primary">Wadah aktif</span>
    </div>
    <p class="mt-3 text-text-muted">
      <i class="fa-solid fa-droplet mr-2 w-4" aria-hidden="true"></i>{{ Number(wadah.volume).toLocaleString('id-ID') }} liter
    </p>
    <p class="text-text-muted">
      <i class="fa-solid fa-fish-fins mr-2 w-4" aria-hidden="true"></i>{{ wadah.total_hewan }} ekor hewan
    </p>
    <!-- mt-auto: tombol selalu sejajar di bawah walau tinggi kartu dalam satu baris berbeda -->
    <div class="mt-auto flex gap-3 pt-5">
      <button type="button" class="min-h-11 flex-1 rounded-lg bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary/90 sm:flex-none" @click="emit('buka')">Buka</button>
      <button type="button" class="min-h-11 flex-1 rounded-lg border border-primary px-5 py-2.5 font-semibold text-primary hover:bg-primary-light/30 sm:flex-none" @click="emit('chat')">
        <i class="fa-solid fa-comments mr-1" aria-hidden="true"></i>Chat
      </button>
    </div>
  </article>
</template>
