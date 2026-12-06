<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
import WadahCard from '@/components/WadahCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageCard from '@/components/PageCard.vue'
import WadahKosong from '@/components/WadahKosong.vue'
import { useAuthStore } from '@/stores/auth'
import { useWadahStore } from '@/stores/wadah'
import { api } from '@/services/api'

const router = useRouter()
const wadahStore = useWadahStore()
const auth = useAuthStore()

const memuat = ref(true)
const pesanError = ref('')
const kuota = ref(null)
const pesanKuota = ref('')

// UC-06: Melihat Daftar Wadah
onMounted(async () => {
  // Mode tamu: tanpa data, tidak memanggil API
  if (auth.modeTamu) {
    memuat.value = false
    return
  }
  try {
    await wadahStore.muatDaftar()
    await muatKuota()
  } catch (err) {
    pesanError.value = err.pesan || 'Gagal memuat daftar wadah, silakan coba lagi nanti'
  } finally {
    memuat.value = false
  }
})

async function muatKuota() {
  try {
    kuota.value = await api.get('/wadah/kuota')
  } catch (err) {
    // Status 403 berarti kuota penuh, datanya tetap dikirim
    if (err.status === 403) kuota.value = err
  }
}

// UC-05 langkah 1: periksa kuota sebelum membuka form
function tambahWadah() {
  pesanKuota.value = ''
  if (kuota.value && !kuota.value.boleh) {
    pesanKuota.value = kuota.value.pesan
    return
  }
  router.push('/wadah/tambah')
}

// UC-10: pilih wadah aktif lalu buka chatbot
function bukaChat(idWadah) {
  wadahStore.pilihWadahAktif(idWadah)
  router.push('/chatbot')
}
</script>

<template>
  <AppLayout>
    <PageCard judul="Wadah Saya" deskripsi="Semua akuarium dan kolam yang kamu rawat">
      <template #info>
        <p v-if="kuota" class="mt-2 text-sm text-text-muted">
          Paket {{ kuota.namaPaket }} · {{ kuota.terpakai }} dari {{ kuota.batas }} wadah terpakai ·
          <RouterLink to="/langganan" class="font-semibold text-primary hover:underline">Lihat kuota</RouterLink>
        </p>
      </template>
      <!-- Tombol di kepala kartu hanya saat sudah ada wadah; saat kosong, tombol besar ada di tampilan kosong -->
      <template v-if="wadahStore.daftar.length" #aksi>
        <button type="button" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-semibold bg-primary text-white hover:bg-primary/90 w-full sm:w-auto" @click="tambahWadah">
          <i class="fa-solid fa-plus" aria-hidden="true"></i>Tambah Wadah
        </button>
      </template>

      <p v-if="pesanKuota" class="mb-5 rounded-lg bg-accent-soft px-4 py-3 text-sm">
        {{ pesanKuota }}
        <RouterLink to="/langganan" class="ml-1 font-semibold text-primary">Lihat paket</RouterLink>
      </p>

      <EmptyState v-if="pesanError" ekspresi="bingung" judul="Waduh, daftar wadah gagal dimuat" :pesan="pesanError" />
      <p v-else-if="memuat" class="text-text-muted">Memuat wadah...</p>

      <!-- Tampilan kosong (UC-06 alternative flow) -->
      <WadahKosong v-else-if="wadahStore.daftar.length === 0"
        pesan="Yuk tambahkan wadah pertamamu. Aku akan mencatat datanya supaya bisa bantu kamu." />

      <!-- auto-fill: jumlah kolom menyesuaikan lebar layar (1 di HP, 2-3 di laptop, 4+ di monitor lebar) -->
      <div v-else class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-4 sm:gap-5">
        <WadahCard v-for="w in wadahStore.daftar" :key="w.id_wadah" :wadah="w"
          :aktif="w.id_wadah === wadahStore.idWadahAktif"
          @buka="router.push(`/wadah/${w.id_wadah}`)" @chat="bukaChat(w.id_wadah)" />
      </div>
    </PageCard>
  </AppLayout>
</template>
