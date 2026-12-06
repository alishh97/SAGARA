<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import EmptyState from '@/components/EmptyState.vue'
import PesanError from '@/components/PesanError.vue'
import PageCard from '@/components/PageCard.vue'
import { useWadahStore } from '@/stores/wadah'
import { api } from '@/services/api'

const route = useRoute()
const router = useRouter()
const wadahStore = useWadahStore()
const idWadah = Number(route.params.idWadah)

const wadah = ref(null)
const tab = ref('chat') // 'chat' atau 'foto'
const riwayatChat = ref([])
const riwayatFoto = ref([])
const memuat = ref(true)
const gagalMuat = ref('') // error saat memuat halaman
const pesanError = ref('') // error saat menghapus riwayat
const terbuka = ref(new Set()) // id pesan/analisis yang sedang dibuka penuh
// Dialog konfirmasi hapus: { jenis: 'chat' } atau { jenis: 'foto', item }
const konfirmasi = ref(null)
const menghapus = ref(false)

// UC-15: Melihat Riwayat Wadah (chat dan analisis foto)
onMounted(async () => {
  try {
    const [detail, chat, foto] = await Promise.all([
      api.get(`/wadah/${idWadah}`),
      api.get(`/chat/${idWadah}`),
      api.get(`/analisis-foto/${idWadah}`),
    ])
    wadah.value = detail.wadah
    riwayatChat.value = chat.pesan
    riwayatFoto.value = foto.analisis
  } catch (err) {
    gagalMuat.value = err.pesan || 'Gagal memuat riwayat, silakan coba lagi nanti'
  } finally {
    memuat.value = false
  }
})

// UC-16: Menghapus Riwayat (setelah dikonfirmasi)
async function hapus() {
  menghapus.value = true
  pesanError.value = '' // pesan gagal hapus sebelumnya dibersihkan
  try {
    if (konfirmasi.value.jenis === 'chat') {
      await api.delete(`/chat/${idWadah}`)
      riwayatChat.value = []
    } else {
      const id = konfirmasi.value.item.id_analisis
      await api.delete(`/analisis-foto/item/${id}`)
      riwayatFoto.value = riwayatFoto.value.filter((a) => a.id_analisis !== id)
    }
  } catch (err) {
    pesanError.value = err.pesan || 'Riwayat gagal dihapus, silakan coba lagi nanti'
  } finally {
    konfirmasi.value = null
    menghapus.value = false
  }
}

// Lanjutkan percakapan wadah ini di halaman Chatbot
function lanjutChat() {
  wadahStore.pilihWadahAktif(idWadah)
  router.push('/chatbot')
}

function alihkan(kunci) {
  const s = new Set(terbuka.value)
  s.has(kunci) ? s.delete(kunci) : s.add(kunci)
  terbuka.value = s
}

const PANJANG_CUPLIKAN = 220
const bersihkan = (teks) => teks.replace(/\*\*/g, '').replace(/^\s*\* /gm, '• ').replace(/\*/g, '')
const panjang = (teks) => teks.length > PANJANG_CUPLIKAN
const tampilkan = (teks, kunci) =>
  terbuka.value.has(kunci) || !panjang(teks) ? bersihkan(teks) : bersihkan(teks).slice(0, PANJANG_CUPLIKAN).trimEnd() + '…'
const formatWaktu = (w) => new Date(w).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
const kelasTab = (aktif) =>
  `min-h-11 flex-1 rounded-md px-2 py-2 text-sm font-semibold sm:text-base ${aktif ? 'bg-primary text-white' : 'text-text hover:bg-white'}`
</script>

<template>
  <AppLayout>
    <RouterLink to="/riwayat" class="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
      <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>Kembali ke Riwayat
    </RouterLink>

    <PageCard :judul="wadah ? `Riwayat ${wadah.nama_wadah}` : 'Riwayat wadah'"
      :deskripsi="wadah ? (wadah.jenis_wadah === 'KOLAM' ? 'Kolam' : 'Akuarium') : undefined">
      <template v-if="wadah" #aksi>
        <button type="button" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-semibold bg-primary text-white hover:bg-primary/90 w-full sm:w-auto" @click="lanjutChat">
          <i class="fa-solid fa-comments" aria-hidden="true"></i>Lanjutkan chat
        </button>
      </template>

      <EmptyState v-if="gagalMuat" ekspresi="bingung" judul="Waduh, riwayat gagal dimuat" :pesan="gagalMuat" />
      <p v-else-if="memuat" class="text-text-muted">Memuat riwayat...</p>

      <template v-else>
        <PesanError v-if="pesanError" :pesan="pesanError" class="mb-4" />

        <div class="flex w-full max-w-md rounded-lg border border-border bg-bg p-1">
          <button type="button" :aria-pressed="tab === 'chat'" :class="kelasTab(tab === 'chat')" @click="tab = 'chat'">
            Chat ({{ riwayatChat.length }})
          </button>
          <button type="button" :aria-pressed="tab === 'foto'" :class="kelasTab(tab === 'foto')" @click="tab = 'foto'">
            Analisis Foto ({{ riwayatFoto.length }})
          </button>
        </div>

        <!-- Riwayat chat -->
        <div v-if="tab === 'chat'" class="mt-5 rounded-xl border border-border p-4 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h2 class="text-lg font-semibold">Riwayat chat</h2>
            <button v-if="riwayatChat.length" type="button"
              class="inline-flex min-h-11 items-center rounded-lg border border-error px-4 text-sm font-semibold text-error hover:bg-error/5"
              @click="konfirmasi = { jenis: 'chat' }">Hapus riwayat chat</button>
          </div>
          <EmptyState v-if="riwayatChat.length === 0" ringkas judul="Belum ada riwayat chat"
            pesan="Tanyakan sesuatu ke chatbot, nanti percakapannya tersimpan di sini." />
          <div v-else class="mt-4 flex flex-col gap-3">
            <div v-for="p in riwayatChat" :key="p.id_pesan"
              :class="['max-w-[min(85%,42rem)] break-words rounded-xl px-4 py-3', p.pengirim === 'PENGGUNA' ? 'self-end bg-primary text-white' : 'self-start bg-bg']">
              <p class="whitespace-pre-line">{{ tampilkan(p.isi_pesan, 'c' + p.id_pesan) }}</p>
              <button v-if="panjang(p.isi_pesan)" type="button" class="inline-flex min-h-11 items-center text-sm font-semibold text-primary"
                @click="alihkan('c' + p.id_pesan)">{{ terbuka.has('c' + p.id_pesan) ? 'Tutup' : 'Lihat selengkapnya' }}</button>
              <p :class="['mt-1 text-xs', p.pengirim === 'PENGGUNA' ? 'text-white/80' : 'text-text-muted']">{{ formatWaktu(p.waktu_kirim) }}</p>
            </div>
          </div>
        </div>

        <!-- Riwayat analisis foto: 2 kolom di layar lebar -->
        <div v-else class="mt-5">
          <div v-if="riwayatFoto.length === 0" class="rounded-xl border border-border">
            <EmptyState ringkas judul="Belum ada riwayat analisis foto"
              pesan="Hasil analisis foto untuk wadah ini akan tersimpan di sini." />
          </div>
          <div v-else class="grid gap-3 sm:gap-4 xl:grid-cols-2">
            <div v-for="a in riwayatFoto" :key="a.id_analisis" class="flex min-w-0 gap-3 rounded-xl border border-border p-4 sm:gap-4">
              <img :src="a.path_foto" alt="Foto yang dianalisis" class="h-16 w-16 shrink-0 rounded-lg bg-bg object-cover sm:h-20 sm:w-20" />
              <div class="min-w-0 flex-1">
                <div class="flex items-start justify-between gap-2">
                  <p class="pt-3 text-sm text-text-muted">{{ formatWaktu(a.waktu_analisis) }}</p>
                  <button type="button" class="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-error hover:bg-error/5"
                    :aria-label="`Hapus analisis foto ${formatWaktu(a.waktu_analisis)}`"
                    @click="konfirmasi = { jenis: 'foto', item: a }">Hapus</button>
                </div>
                <p class="mt-1 max-w-prose whitespace-pre-line break-words">{{ tampilkan(a.hasil_analisis, 'f' + a.id_analisis) }}</p>
                <button v-if="panjang(a.hasil_analisis)" type="button" class="inline-flex min-h-11 items-center text-sm font-semibold text-primary"
                  @click="alihkan('f' + a.id_analisis)">{{ terbuka.has('f' + a.id_analisis) ? 'Tutup' : 'Lihat selengkapnya' }}</button>
              </div>
            </div>
          </div>
        </div>
      </template>
    </PageCard>

    <!-- Dialog konfirmasi hapus riwayat (UC-16) -->
    <ConfirmDialog v-if="konfirmasi"
      :judul="konfirmasi.jenis === 'chat' ? 'Hapus semua riwayat chat wadah ini?' : 'Hapus riwayat analisis foto ini?'"
      pesan="Riwayat yang dihapus tidak bisa dikembalikan." :memproses="menghapus"
      @batal="konfirmasi = null" @setuju="hapus" />
  </AppLayout>
</template>
