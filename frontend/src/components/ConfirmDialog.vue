<script setup>
// Dialog (modal) konfirmasi yang bisa dipakai ulang: hapus wadah, hapus riwayat, simulasi pembayaran.
// Tombol Esc dan klik di luar kotak menutup dialog (selama tidak sedang memproses).
import { onMounted, onUnmounted, ref } from 'vue'
import PesanError from './PesanError.vue'

const props = defineProps({
  judul: { type: String, required: true },
  pesan: String,
  teksSetuju: { type: String, default: 'Ya, hapus' },
  teksBatal: { type: String, default: 'Batal' },
  bahaya: { type: Boolean, default: true }, // tombol merah untuk aksi menghapus
  memproses: Boolean,
  pesanError: String,
})
const emit = defineEmits(['setuju', 'batal'])
const tombolBatal = ref(null)

function tutup() {
  if (!props.memproses) emit('batal')
}
const tekanTombol = (e) => e.key === 'Escape' && tutup()

onMounted(() => {
  window.addEventListener('keydown', tekanTombol)
  tombolBatal.value?.focus() // fokus keyboard langsung ke dialog (aksesibilitas)
})
onUnmounted(() => window.removeEventListener('keydown', tekanTombol))
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" @click.self="tutup">
    <div role="dialog" aria-modal="true" aria-labelledby="judul-dialog" class="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-xl bg-white p-5 sm:p-6">
      <h2 id="judul-dialog" class="flex items-center gap-2 text-lg font-semibold">
        <i :class="bahaya ? 'fa-solid fa-triangle-exclamation text-error' : 'fa-solid fa-circle-info text-primary'"
          aria-hidden="true"></i>
        {{ judul }}
      </h2>
      <p v-if="pesan" class="mt-2 text-text-muted">{{ pesan }}</p>
      <slot />
      <PesanError v-if="pesanError" :pesan="pesanError" class="mt-4" />
      <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button ref="tombolBatal" class="min-h-11 rounded-lg border border-border px-5 py-2.5 font-semibold" :disabled="memproses"
          @click="tutup">{{ teksBatal }}</button>
        <button class="min-h-11 rounded-lg px-5 py-2.5 font-semibold text-white disabled:opacity-60" :disabled="memproses"
          :class="bahaya ? 'bg-error' : 'bg-primary'" @click="emit('setuju')">
          {{ memproses ? 'Memproses...' : teksSetuju }}
        </button>
      </div>
    </div>
  </div>
</template>
