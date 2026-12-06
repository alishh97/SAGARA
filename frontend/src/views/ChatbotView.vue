<script setup>
import { ref, watch, nextTick, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
import EmptyState from '@/components/EmptyState.vue'
import PesanError from '@/components/PesanError.vue'
import PageCard from '@/components/PageCard.vue'
import WadahKosong from '@/components/WadahKosong.vue'
import { useAuthStore } from '@/stores/auth'
import { useAjakanStore } from '@/stores/ajakan'
import { useWadahStore } from '@/stores/wadah'
import { api } from '@/services/api'

const route = useRoute()
const router = useRouter()
const wadahStore = useWadahStore()
const auth = useAuthStore()
const ajakan = useAjakanStore()

const pesan = ref([])
const detail = ref(null)
const pertanyaan = ref('')
const mengetik = ref(false)
const gagalMuat = ref('') // error saat memuat halaman
const pesanError = ref('') // error saat mengirim pertanyaan
const sisaKuota = ref(null)
const areaChat = ref(null)
// Hasil analisis foto yang dibawa dari tombol "Tanyakan lebih lanjut ke chatbot"
const idAnalisis = ref(route.query.idAnalisis || null)
const analisisDipilih = ref(null) // data hasil analisis yang ditampilkan di atas chat
const analisisTerbuka = ref(false)

onMounted(async () => {
  if (auth.modeTamu) return // mode tamu: tanpa data, tidak memanggil API
  try {
    if (wadahStore.daftar.length === 0) await wadahStore.muatDaftar()
    await muatWadahAktif()
  } catch (err) {
    gagalMuat.value = err.pesan || 'Gagal memuat data, silakan coba lagi nanti'
  }
})

// UC-10: setiap wadah aktif berganti, muat konteks dan riwayatnya
watch(() => wadahStore.idWadahAktif, muatWadahAktif)

async function muatWadahAktif() {
  const id = wadahStore.idWadahAktif
  if (!id) return
  pesanError.value = ''
  detail.value = await api.get(`/wadah/${id}`)
  pesan.value = (await api.get(`/chat/${id}`)).pesan
  // Alternative flow UC-11: tampilkan hasil analisis foto yang dibawa di atas jendela chat
  analisisDipilih.value = null
  if (idAnalisis.value) {
    const riwayatFoto = (await api.get(`/analisis-foto/${id}`)).analisis
    analisisDipilih.value = riwayatFoto.find((a) => a.id_analisis === Number(idAnalisis.value)) || null
  }
  gulirKeBawah()
}

function gantiWadah(e) {
  idAnalisis.value = null
  analisisDipilih.value = null
  router.replace({ query: {} })
  wadahStore.pilihWadahAktif(Number(e.target.value))
}

async function gulirKeBawah() {
  await nextTick()
  if (areaChat.value) areaChat.value.scrollTop = areaChat.value.scrollHeight
}

// UC-11: Bertanya kepada Chatbot AI
async function kirim() {
  if (auth.modeTamu) return ajakan.buka()
  pesanError.value = ''
  const teks = pertanyaan.value.trim()
  if (!teks) {
    pesanError.value = 'Harap masukkan pertanyaan'
    return
  }
  pesan.value.push({ pengirim: 'PENGGUNA', isi_pesan: teks, waktu_kirim: new Date() })
  pertanyaan.value = ''
  mengetik.value = true
  gulirKeBawah()

  try {
    const data = await api.post('/chat', {
      idWadah: wadahStore.idWadahAktif,
      pertanyaan: teks,
      idAnalisis: idAnalisis.value,
    })
    pesan.value.push({ pengirim: 'AI', isi_pesan: data.jawaban, waktu_kirim: new Date() })
    sisaKuota.value = data.sisaKuota
  } catch (err) {
    // Gagal: pertanyaan tidak tersimpan, jadi dihapus dari tampilan
    pesan.value.pop()
    pertanyaan.value = teks
    pesanError.value = err.pesan || 'Layanan konsultasi sementara tidak tersedia, silakan coba lagi nanti'
  } finally {
    mengetik.value = false
    gulirKeBawah()
  }
}

// Jawaban AI bisa memuat tanda ** (markdown), dibersihkan agar mudah dibaca
const bersihkan = (teks) => teks.replace(/\*\*/g, '').replace(/^\s*\* /gm, '• ').replace(/\*/g, '')
const jam = (w) => new Date(w).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
</script>

<template>
  <AppLayout>
    <PageCard judul="Chatbot" deskripsi="Tanya apa saja soal wadahmu, aku jawab sesuai datanya">
      <template v-if="wadahStore.daftar.length" #aksi>
        <label class="block w-full sm:w-auto">
          <span class="text-sm font-semibold">Wadah aktif</span>
          <select :value="wadahStore.idWadahAktif" @change="gantiWadah" class="mt-1 block min-h-11 w-full rounded-lg border border-border bg-white px-4 py-2.5 sm:w-56">
            <option v-for="w in wadahStore.daftar" :key="w.id_wadah" :value="w.id_wadah">{{ w.nama_wadah }}</option>
          </select>
        </label>
      </template>

      <EmptyState v-if="gagalMuat" ekspresi="bingung" judul="Waduh, chatbot gagal dimuat" :pesan="gagalMuat" />

      <!-- Belum punya wadah (termasuk mode jelajah): tombol Tambah wadah; di mode jelajah membuka modal ajakan -->
      <WadahKosong v-else-if="!wadahStore.daftar.length"
        pesan="Tambahkan wadah dulu, ya. Aku perlu tahu isi wadahmu supaya jawabanku pas." />

      <div v-else class="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <!-- Jendela chat -->
        <div class="flex h-[65dvh] min-h-[24rem] min-w-0 flex-col overflow-hidden rounded-xl border border-border">
          <p class="border-b border-border bg-accent-soft/60 px-4 py-2 text-xs sm:px-5">
            Jawaban chatbot bersifat edukasi awal, bukan diagnosis profesional.
          </p>
          <!-- Kartu hasil analisis foto yang sedang dibahas -->
          <div v-if="analisisDipilih" class="flex gap-3 border-b border-border bg-primary-light/30 px-4 py-3 sm:gap-4 sm:px-5 sm:py-4">
            <img :src="analisisDipilih.path_foto" alt="Foto yang dianalisis"
              class="h-16 w-16 shrink-0 rounded-lg bg-white object-cover sm:h-20 sm:w-20" />
            <div class="min-w-0 flex-1 text-sm">
              <p class="font-semibold">Hasil analisis foto yang sedang dibahas</p>
              <p class="text-xs text-text-muted">
                {{ new Date(analisisDipilih.waktu_analisis).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) }}
              </p>
              <p :class="['mt-1 max-w-prose whitespace-pre-line', analisisTerbuka ? '' : 'line-clamp-3']">
                {{ bersihkan(analisisDipilih.hasil_analisis) }}
              </p>
              <button type="button" class="inline-flex min-h-11 items-center font-semibold text-primary"
                @click="analisisTerbuka = !analisisTerbuka">
                {{ analisisTerbuka ? 'Tutup' : 'Lihat selengkapnya' }}
              </button>
            </div>
          </div>

          <div ref="areaChat" class="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
            <div class="max-w-[min(85%,42rem)] rounded-xl border border-border bg-bg px-4 py-3">
              Halo! Saya asisten SAGARA. Saya sudah membaca data
              <b>{{ detail?.wadah.nama_wadah }}</b>. Ada yang ingin ditanyakan?
            </div>

            <div v-for="(p, i) in pesan" :key="i" :class="p.pengirim === 'AI' ? '' : 'flex flex-col items-end'">
              <div :class="['max-w-[min(85%,42rem)] whitespace-pre-line break-words rounded-xl px-4 py-3',
                p.pengirim === 'AI' ? 'border border-border bg-bg' : 'bg-primary text-white']">
                {{ bersihkan(p.isi_pesan) }}
              </div>
              <p class="mt-1 text-xs text-text-muted">{{ jam(p.waktu_kirim) }}</p>
            </div>

            <p v-if="mengetik" class="text-sm text-text-muted">AI sedang mengetik...</p>
          </div>

          <PesanError v-if="pesanError" :pesan="pesanError" class="mx-4 mb-2 sm:mx-5" />

          <form class="flex gap-2 border-t border-border p-3 sm:gap-3 sm:p-4" @submit.prevent="kirim">
            <input v-model="pertanyaan" :disabled="mengetik"
              :placeholder="`Tanya soal ${detail?.wadah.nama_wadah || 'wadahmu'}...`"
              aria-label="Pertanyaan untuk chatbot"
              class="min-h-11 min-w-0 flex-1 rounded-lg border border-border px-4 py-2.5 outline-none focus:border-primary" />
            <button type="submit" :disabled="mengetik" aria-label="Kirim pertanyaan"
              class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-semibold bg-primary text-white hover:bg-primary/90 shrink-0 !px-4 disabled:opacity-60 sm:!px-5">
              <i class="fa-solid fa-paper-plane" aria-hidden="true"></i><span class="hidden sm:inline">Kirim</span>
            </button>
          </form>
        </div>

        <!-- Panel konteks: di bawah chat (2 kolom di tablet), di samping chat pada layar lebar -->
        <div class="grid content-start gap-5 sm:grid-cols-2 xl:grid-cols-1">
          <div v-if="detail" class="rounded-xl border border-border p-5">
            <h2 class="text-lg font-semibold">Konteks AI</h2>
            <dl class="mt-4 grid grid-cols-[6rem_minmax(0,1fr)] gap-y-3 text-sm">
              <dt class="text-text-muted">Jenis</dt>
              <dd>{{ detail.wadah.jenis_wadah === 'KOLAM' ? 'Kolam' : 'Akuarium' }}</dd>
              <dt class="text-text-muted">Volume</dt>
              <dd>{{ Number(detail.wadah.volume).toLocaleString('id-ID') }} liter</dd>
              <template v-for="h in detail.hewan" :key="h.id_hewan">
                <dt class="text-text-muted">Hewan</dt>
                <dd class="break-words">{{ h.jenis_hewan }}, {{ h.jumlah }} ekor</dd>
              </template>
            </dl>
          </div>
          <div class="rounded-xl border border-border p-5">
            <p class="font-semibold">Sisa chat hari ini</p>
            <p class="mt-1 text-text-muted">
              {{ sisaKuota === null ? 'Terlihat setelah bertanya' : `${sisaKuota} pertanyaan lagi` }}
            </p>
          </div>
        </div>
      </div>
    </PageCard>
  </AppLayout>
</template>
