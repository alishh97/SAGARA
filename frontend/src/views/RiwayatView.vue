<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageCard from '@/components/PageCard.vue'
import WadahKosong from '@/components/WadahKosong.vue'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/services/api'

const auth = useAuthStore()

const riwayat = ref([])
const memuat = ref(true)
const pesanError = ref('')

// UC-15: daftar riwayat, satu kartu per wadah (seperti daftar percakapan)
onMounted(async () => {
  if (auth.modeTamu) return (memuat.value = false) // mode tamu: tanpa data
  try {
    riwayat.value = (await api.get('/chat')).riwayat
  } catch (err) {
    pesanError.value = err.pesan || 'Gagal memuat riwayat, silakan coba lagi nanti'
  } finally {
    memuat.value = false
  }
})

const formatWaktu = (w) => new Date(w).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
</script>

<template>
  <AppLayout>
    <PageCard judul="Riwayat" deskripsi="Riwayat chat dan analisis foto per wadah">
      <EmptyState v-if="pesanError" ekspresi="bingung" judul="Waduh, riwayat gagal dimuat" :pesan="pesanError" />
      <p v-else-if="memuat" class="text-text-muted">Memuat riwayat...</p>

      <!-- Riwayat dikelompokkan per wadah; kosong berarti belum punya wadah -->
      <WadahKosong v-else-if="riwayat.length === 0" judul="Belum ada riwayat"
        pesan="Riwayat chat dan analisis foto muncul di sini setelah kamu punya wadah." />

      <div v-else class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-3 sm:gap-4">
        <RouterLink v-for="r in riwayat" :key="r.id_wadah" :to="`/riwayat/${r.id_wadah}`"
          class="block min-w-0 rounded-xl border border-border p-4 transition hover:border-primary focus-visible:outline-2 focus-visible:outline-primary sm:p-5">
          <div class="flex items-start justify-between gap-3">
            <p class="min-w-0 font-semibold">
              {{ r.nama_wadah }}
              <span class="font-normal text-text-muted">· {{ r.jenis_wadah === 'KOLAM' ? 'Kolam' : 'Akuarium' }}</span>
            </p>
            <p v-if="r.aktivitas_terakhir" class="shrink-0 text-sm text-text-muted">{{ formatWaktu(r.aktivitas_terakhir) }}</p>
          </div>
          <p class="mt-1 truncate text-text-muted">
            {{ r.pertanyaan_terakhir ? `"${r.pertanyaan_terakhir}"` : 'Belum ada percakapan' }}
          </p>
          <p class="mt-2 text-sm text-text-muted">{{ r.jumlah_pesan }} pesan · {{ r.jumlah_foto }} analisis foto</p>
        </RouterLink>
      </div>
    </PageCard>
  </AppLayout>
</template>
