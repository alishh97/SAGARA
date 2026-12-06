<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
import EmptyState from '@/components/EmptyState.vue'
import PesanError from '@/components/PesanError.vue'
import PageCard from '@/components/PageCard.vue'
import WadahKosong from '@/components/WadahKosong.vue'
import { useAuthStore } from '@/stores/auth'
import { useAjakanStore } from '@/stores/ajakan'
import { useWadahStore } from '@/stores/wadah'
import { api } from '@/services/api'

const router = useRouter()
const wadahStore = useWadahStore()
const auth = useAuthStore()
const ajakan = useAjakanStore()

const inputFoto = ref(null)
const foto = ref(null)
const pratinjau = ref('')
const menganalisis = ref(false)
const hasil = ref(null)
const pesanError = ref('')
const sisaKuota = ref(null)

const gagalMuat = ref('')
onMounted(async () => {
  if (auth.modeTamu || wadahStore.daftar.length > 0) return
  try {
    await wadahStore.muatDaftar()
  } catch (err) {
    gagalMuat.value = err.pesan || 'Gagal memuat daftar wadah, silakan coba lagi nanti'
  }
})

// validasiFoto() di sisi klien; server tetap memeriksa ulang dari isi berkas
function pilihFoto(berkas) {
  pesanError.value = ''
  hasil.value = null
  if (!berkas) return
  if (!['image/jpeg', 'image/png'].includes(berkas.type)) {
    pesanError.value = 'Format harus JPG atau PNG'
    return
  }
  if (berkas.size > 5 * 1024 * 1024) {
    pesanError.value = 'Ukuran foto maksimal 5 MB'
    return
  }
  foto.value = berkas
  pratinjau.value = URL.createObjectURL(berkas)
}

// Membuka pemilih berkas; di mode tamu diganti modal ajakan login
function bukaPemilih() {
  if (auth.modeTamu) return ajakan.buka()
  inputFoto.value.click()
}

function saatDilepas(e) {
  if (auth.modeTamu) return ajakan.buka()
  pilihFoto(e.dataTransfer.files[0])
}

// UC-13 + UC-14: Mengunggah dan memproses analisis foto
async function analisis() {
  if (auth.modeTamu) return ajakan.buka()
  if (!foto.value) {
    pesanError.value = 'Harap pilih foto terlebih dahulu'
    return
  }
  pesanError.value = ''
  menganalisis.value = true
  try {
    const formData = new FormData()
    formData.append('idWadah', wadahStore.idWadahAktif)
    formData.append('foto', foto.value)
    const data = await api.post('/analisis-foto', formData)
    hasil.value = data.analisis
    sisaKuota.value = data.sisaKuota
  } catch (err) {
    pesanError.value = err.pesan || 'Layanan analisis sementara tidak tersedia, silakan coba lagi nanti'
  } finally {
    menganalisis.value = false
  }
}

// Alternative flow UC-13: lanjut bertanya dengan hasil analisis sebagai konteks
function tanyakanKeChatbot() {
  router.push({ path: '/chatbot', query: { idAnalisis: hasil.value.id_analisis } })
}

function gantiWadah(e) {
  wadahStore.pilihWadahAktif(Number(e.target.value))
  hasil.value = null
}

const bersihkan = (teks) => teks.replace(/\*\*/g, '').replace(/^\s*\* /gm, '• ').replace(/\*/g, '')
</script>

<template>
  <AppLayout>
    <PageCard judul="Analisis Foto" deskripsi="Unggah foto hewan atau wadah, nanti aku bantu lihat kondisinya">
      <template v-if="wadahStore.daftar.length" #aksi>
        <label class="block w-full sm:w-auto">
          <span class="text-sm font-semibold">Wadah aktif</span>
          <select :value="wadahStore.idWadahAktif" @change="gantiWadah" class="mt-1 block min-h-11 w-full rounded-lg border border-border bg-white px-4 py-2.5 sm:w-56">
            <option v-for="w in wadahStore.daftar" :key="w.id_wadah" :value="w.id_wadah">{{ w.nama_wadah }}</option>
          </select>
        </label>
      </template>

      <!-- Keterangan di awal: hasil analisis hanya edukasi awal (UC-13 langkah 1).
           Selalu tampil di atas, juga saat belum punya wadah atau data gagal dimuat (seperti versi IPPL lama). -->
      <div class="mb-5 rounded-xl border border-border bg-accent-soft/60 px-4 py-4 sm:px-5">
        <p class="font-semibold">Hasil analisis bersifat edukasi awal</p>
        <p class="mt-1 max-w-prose text-sm">
          Analisis foto membantu mengenali indikasi kondisi hewan dan air, tetapi bukan diagnosis profesional.
          Untuk kasus serius seperti kematian massal atau dugaan penyakit menular, konsultasikan dengan ahli perikanan
          atau dokter hewan akuatik.
        </p>
      </div>

      <EmptyState v-if="gagalMuat" ekspresi="bingung" judul="Waduh, data wadah gagal dimuat" :pesan="gagalMuat" />

      <!-- Belum punya wadah (termasuk mode jelajah): tombol Tambah wadah; di mode jelajah membuka modal ajakan -->
      <WadahKosong v-else-if="!wadahStore.daftar.length"
        pesan="Tambahkan wadah dulu, ya. Hasil analisis foto disimpan per wadah." />

      <template v-else>
        <div class="grid gap-5 lg:grid-cols-2">
          <div class="space-y-5">
            <div class="rounded-xl border border-border p-4 sm:p-6">
              <h2 class="text-lg font-semibold">Unggah foto</h2>
              <!-- Area unggah berupa <button> supaya bisa dipakai dengan keyboard (Tab lalu Enter) -->
              <button type="button" aria-describedby="ket-foto"
                class="mt-4 flex h-56 w-full items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-border hover:border-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:h-64"
                @click="bukaPemilih" @dragover.prevent @drop.prevent="saatDilepas">
                <img v-if="pratinjau" :src="pratinjau" alt="Pratinjau foto" class="h-full w-full object-contain" />
                <span v-else class="px-4 text-center">
                  <i class="fa-solid fa-cloud-arrow-up text-3xl text-primary" aria-hidden="true"></i>
                  <span class="mt-2 block font-semibold">Ketuk untuk memilih foto</span>
                  <span class="hidden text-sm text-text-muted sm:block">atau tarik foto ke sini</span>
                </span>
              </button>
              <input ref="inputFoto" type="file" accept="image/jpeg,image/png" class="hidden"
                @change="pilihFoto($event.target.files[0])" />
              <p id="ket-foto" class="mt-3 text-sm text-text-muted">Format JPG atau PNG, maksimal 5 MB</p>

              <PesanError v-if="pesanError" :pesan="pesanError" class="mt-4" />

              <div class="mt-5 grid grid-cols-2 gap-3 sm:flex sm:justify-end">
                <button type="button" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-semibold border border-primary text-primary hover:bg-primary-light/30" @click="bukaPemilih">{{ foto ? 'Ganti foto' : 'Pilih foto' }}</button>
                <button type="button" :disabled="menganalisis" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-semibold bg-primary text-white hover:bg-primary/90 disabled:opacity-60"
                  @click="analisis">{{ menganalisis ? 'Menganalisis...' : 'Analisis' }}</button>
              </div>
            </div>

            <div class="rounded-xl bg-accent-soft p-4 sm:p-6">
              <p class="font-semibold">Tips foto yang baik</p>
              <ul class="mt-2 list-disc pl-5 text-sm">
                <li>Ambil foto di tempat terang</li>
                <li>Fokus pada ikan atau bagian yang bermasalah</li>
                <li>Hindari pantulan cahaya di kaca</li>
              </ul>
              <p v-if="sisaKuota !== null" class="mt-3 text-sm">Sisa analisis foto hari ini: {{ sisaKuota }}</p>
            </div>
          </div>

          <div class="rounded-xl border border-border p-4 sm:p-6" aria-live="polite">
            <h2 class="text-lg font-semibold">Hasil analisis</h2>
            <p v-if="menganalisis" class="mt-4 text-text-muted">AI sedang menganalisis foto, mohon tunggu...</p>
            <p v-else-if="!hasil" class="mt-4 text-text-muted">Hasil analisis akan tampil di sini setelah foto dianalisis.</p>
            <template v-else>
              <p class="mt-1 text-sm text-text-muted">
                {{ wadahStore.wadahAktif?.nama_wadah }} ·
                {{ new Date(hasil.waktu_analisis).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) }}
              </p>
              <div class="mt-4 max-w-prose whitespace-pre-line">{{ bersihkan(hasil.hasil_analisis) }}</div>
              <p class="mt-6 max-w-prose rounded-lg bg-accent-soft px-4 py-3 text-sm">
                Hasil analisis bersifat indikatif dan edukasi awal, bukan diagnosis profesional.
                Untuk kasus serius, konsultasikan ke ahli perikanan.
              </p>
              <button type="button" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-semibold bg-primary text-white hover:bg-primary/90 mt-5 w-full sm:w-auto" @click="tanyakanKeChatbot">
                Tanyakan lebih lanjut ke chatbot
              </button>
            </template>
          </div>
        </div>
      </template>
    </PageCard>
  </AppLayout>
</template>
