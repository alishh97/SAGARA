<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageCard from '@/components/PageCard.vue'
import { useWadahStore } from '@/stores/wadah'
import { api } from '@/services/api'

const route = useRoute()
const router = useRouter()
const wadahStore = useWadahStore()

const data = ref(null)
const pesanError = ref('')
const konfirmasiHapus = ref(false)
const menghapus = ref(false)
const pesanErrorHapus = ref('')

// UC-07: Melihat Detail Wadah
onMounted(async () => {
  try {
    data.value = await api.get(`/wadah/${route.params.id}`)
  } catch (err) {
    pesanError.value = err.pesan || 'Gagal memuat detail wadah, silakan coba lagi nanti'
  }
})

// UC-10: tetapkan wadah ini sebagai konteks aktif, lalu buka fitur AI
function bukaDenganWadahAktif(tujuan) {
  wadahStore.pilihWadahAktif(data.value.wadah.id_wadah)
  router.push(tujuan)
}

// UC-09: Menghapus Wadah (setelah pengguna mengonfirmasi)
async function hapusWadah() {
  menghapus.value = true
  pesanErrorHapus.value = ''
  try {
    const id = data.value.wadah.id_wadah
    await api.delete(`/wadah/${id}`)
    // Jika wadah yang dihapus adalah wadah aktif, kosongkan pilihan wadah aktif
    if (wadahStore.idWadahAktif === id) {
      wadahStore.idWadahAktif = null
      localStorage.removeItem('idWadahAktif')
    }
    router.push('/dashboard')
  } catch (err) {
    pesanErrorHapus.value = err.pesan || 'Wadah gagal dihapus, silakan coba lagi nanti'
  } finally {
    menghapus.value = false
  }
}

const formatTujuan = (t) => (t === 'BREEDING' ? 'Breeding' : 'Pemeliharaan')
const formatAngka = (n) => (n == null ? '-' : Number(n).toLocaleString('id-ID', { maximumFractionDigits: 1 }))
</script>

<template>
  <AppLayout>
    <RouterLink to="/dashboard" class="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
      <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>Kembali ke Wadah Saya
    </RouterLink>

    <PageCard :judul="data ? data.wadah.nama_wadah : 'Detail wadah'"
      :deskripsi="data?.hewan[0] ? `Tujuan: ${formatTujuan(data.hewan[0].tujuan)}` : undefined">
      <template v-if="data" #info>
        <span class="mt-2 inline-block rounded-full bg-primary-light px-3 py-0.5 text-sm font-semibold">
          {{ data.wadah.jenis_wadah === 'KOLAM' ? 'Kolam' : 'Akuarium' }}
        </span>
      </template>
      <template v-if="data" #aksi>
        <RouterLink :to="`/wadah/${data.wadah.id_wadah}/edit`" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-semibold border border-primary text-primary hover:bg-primary-light/30 flex-1 sm:flex-none">
          <i class="fa-solid fa-pen" aria-hidden="true"></i>Edit
        </RouterLink>
        <button type="button" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-semibold flex-1 border border-error text-error hover:bg-error/5 sm:flex-none"
          @click="konfirmasiHapus = true"><i class="fa-solid fa-trash" aria-hidden="true"></i>Hapus</button>
        <button type="button" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-semibold bg-primary text-white hover:bg-primary/90 w-full sm:w-auto" @click="bukaDenganWadahAktif('/chatbot')">
          <i class="fa-solid fa-comments" aria-hidden="true"></i>Chat
        </button>
      </template>

      <EmptyState v-if="pesanError" ekspresi="bingung" judul="Waduh, detail wadah gagal dimuat" :pesan="pesanError" />
      <p v-else-if="!data" class="text-text-muted">Memuat detail wadah...</p>

      <!-- 1 kolom di HP, 2 kolom di laptop, 4 kolom di monitor lebar (tidak ada sisi kanan kosong) -->
      <div v-else class="grid gap-4 sm:gap-5 lg:grid-cols-2 2xl:grid-cols-4">
        <div class="rounded-xl border border-border p-5">
          <h2 class="text-lg font-semibold">Data wadah</h2>
          <dl class="mt-4 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-y-3">
            <dt class="text-text-muted">Jenis</dt>
            <dd>{{ data.wadah.jenis_wadah === 'KOLAM' ? 'Kolam' : 'Akuarium' }}</dd>
            <dt class="text-text-muted">Volume</dt>
            <dd>{{ Number(data.wadah.volume).toLocaleString('id-ID') }} liter</dd>
            <template v-for="h in data.hewan" :key="h.id_hewan">
              <dt class="text-text-muted">Hewan</dt>
              <dd class="break-words">{{ h.jenis_hewan }}</dd>
              <dt class="text-text-muted">Jumlah</dt>
              <dd>{{ h.jumlah }} ekor</dd>
              <dt class="text-text-muted">Tujuan</dt>
              <dd>{{ formatTujuan(h.tujuan) }}</dd>
            </template>
          </dl>
        </div>

        <div class="rounded-xl border border-border p-5">
          <h2 class="text-lg font-semibold">Parameter air</h2>
          <div v-if="data.parameterAir" class="mt-4 grid grid-cols-2 gap-4">
            <div>
              <p class="text-text-muted">Suhu</p>
              <p class="text-3xl font-bold sm:text-4xl">{{ formatAngka(data.parameterAir.suhu) }}°C</p>
            </div>
            <div>
              <p class="text-text-muted">pH</p>
              <p class="text-3xl font-bold sm:text-4xl">{{ formatAngka(data.parameterAir.ph) }}</p>
            </div>
            <p class="col-span-2 text-sm text-text-muted">
              Dicatat {{ new Date(data.parameterAir.tanggal_catat).toLocaleDateString('id-ID', { dateStyle: 'long' }) }}
            </p>
          </div>
          <p v-else class="mt-4 text-text-muted">Parameter air belum dicatat.</p>
        </div>

        <div class="flex flex-col gap-4 rounded-xl border border-border p-5">
          <div>
            <h2 class="text-lg font-semibold">Tanya AI tentang {{ data.wadah.nama_wadah }}</h2>
            <p class="mt-1 text-text-muted">AI sudah tahu data wadah ini, tinggal bertanya</p>
          </div>
          <button type="button" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-semibold border border-primary text-primary hover:bg-primary-light/30 mt-auto w-full sm:w-auto sm:self-start"
            @click="bukaDenganWadahAktif('/chatbot')">Buka chat</button>
        </div>
        <div class="flex flex-col gap-4 rounded-xl border border-border p-5">
          <div>
            <h2 class="text-lg font-semibold">Analisis foto {{ data.wadah.nama_wadah }}</h2>
            <p class="mt-1 text-text-muted">Unggah foto hewan atau wadah untuk dianalisis</p>
          </div>
          <button type="button" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-semibold border border-primary text-primary hover:bg-primary-light/30 mt-auto w-full sm:w-auto sm:self-start"
            @click="bukaDenganWadahAktif('/analisis-foto')">Unggah foto</button>
        </div>
      </div>
    </PageCard>

    <!-- Dialog konfirmasi hapus wadah (UC-09) -->
    <ConfirmDialog v-if="konfirmasiHapus" :judul="`Hapus wadah &quot;${data.wadah.nama_wadah}&quot;?`"
      pesan="Data hewan, parameter air, riwayat chat, dan analisis foto wadah ini juga akan terhapus dan tidak bisa dikembalikan."
      :memproses="menghapus" :pesan-error="pesanErrorHapus"
      @batal="konfirmasiHapus = false" @setuju="hapusWadah" />
  </AppLayout>
</template>
