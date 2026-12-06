<script setup>
// Tata letak mengikuti DESWEB; logika pembayaran (Midtrans Snap sandbox) tetap dari IPPL.
// Mode jelajah: hanya daftar paket dari endpoint publik; kuota & riwayat tidak dimuat, Upgrade membuka modal ajakan.
import { ref, computed, onMounted } from 'vue'
import AppLayout from '@/components/AppLayout.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageCard from '@/components/PageCard.vue'
import { useAuthStore } from '@/stores/auth'
import { useAjakanStore } from '@/stores/ajakan'
import { api } from '@/services/api'

const auth = useAuthStore()
const ajakan = useAjakanStore()

const data = ref(null)
const riwayat = ref([])
const memuat = ref(true)
const pesanError = ref('')
const pesanBayar = ref(null) // { jenis: 'sukses' | 'info' | 'error', teks }
const paketDiproses = ref(null)

// UC-17: Melihat Status Kuota Akun
async function muat() {
  try {
    // Mode tamu: tidak ada kuota/riwayat (butuh login). Daftar paket dari endpoint publik GET /langganan/paket.
    if (auth.modeTamu) {
      const { daftarPaket } = await api.get('/langganan/paket')
      data.value = { paket: null, daftarPaket }
      return
    }
    const [kuota, r] = await Promise.all([api.get('/langganan/kuota'), api.get('/langganan/riwayat')])
    data.value = kuota
    riwayat.value = r.riwayat
  } catch (err) {
    pesanError.value = err.pesan || 'Gagal memuat status kuota, silakan coba lagi nanti'
  } finally {
    memuat.value = false
  }
}
onMounted(muat)

// Memuat script Snap Midtrans sekali saja
function muatSnap(url, clientKey) {
  if (window.snap) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = url
    s.setAttribute('data-client-key', clientKey)
    s.onload = resolve
    s.onerror = () => reject(new Error('Gagal memuat halaman pembayaran'))
    document.head.appendChild(s)
  })
}

// Setelah jendela pembayaran selesai/ditutup, status dicek ke server (yang bertanya langsung ke Midtrans)
async function konfirmasi(orderId) {
  try {
    const { status } = await api.post('/langganan/konfirmasi', { orderId })
    if (status === 'SUKSES') {
      pesanBayar.value = { jenis: 'sukses', teks: 'Pembayaran berhasil! Akunmu sekarang premium selama 30 hari.' }
    } else if (status === 'GAGAL') {
      pesanBayar.value = { jenis: 'error', teks: 'Pembayaran tidak berhasil, akun tetap pada paket sebelumnya.' }
    } else {
      pesanBayar.value = {
        jenis: 'info',
        teks: 'Pembayaran belum selesai. Jika sudah membayar, tunggu sebentar lalu tekan "Cek status pembayaran".',
        orderId,
      }
    }
    await muat()
  } catch (err) {
    pesanBayar.value = { jenis: 'error', teks: err.pesan || 'Gagal memeriksa status pembayaran' }
  }
}

// UC-18: Upgrade ke Akun Premium
async function upgrade(paket) {
  if (auth.modeTamu) return ajakan.buka() // mode tamu: tidak membuat transaksi, ajak daftar/masuk dulu
  pesanBayar.value = null
  paketDiproses.value = paket.kode
  try {
    const trx = await api.post('/langganan/upgrade', { paket: paket.kode })
    await muatSnap(trx.snapJs, trx.clientKey)
    window.snap.pay(trx.token, {
      onSuccess: () => konfirmasi(trx.orderId),
      onPending: () => konfirmasi(trx.orderId),
      onError: () => konfirmasi(trx.orderId),
      onClose: () => konfirmasi(trx.orderId),
    })
  } catch (err) {
    pesanBayar.value = { jenis: 'error', teks: err.pesan || err.message || 'Layanan pembayaran sementara tidak tersedia' }
  } finally {
    paketDiproses.value = null
  }
}

const URUTAN = ['GRATIS', 'HOBI', 'PEMBUDIDAYA']
const bisaDibeli = (p) => p.harga > 0 && URUTAN.indexOf(p.kode) >= URUTAN.indexOf(data.value.paket)
const hampirBerakhir = computed(
  () => data.value?.berakhir && new Date(data.value.berakhir) - new Date() <= 7 * 24 * 60 * 60 * 1000
)
const formatTanggal = (t) => new Date(t).toLocaleDateString('id-ID', { dateStyle: 'medium' })
const labelStatus = { SUKSES: 'Berhasil', MENUNGGU: 'Menunggu', GAGAL: 'Gagal' }
const warnaStatus = { SUKSES: 'bg-success/10 text-success', MENUNGGU: 'bg-warning/15 text-text', GAGAL: 'bg-error/10 text-error' }
const warnaPesan = { sukses: 'bg-success/10 text-success', info: 'bg-accent-soft', error: 'bg-error/10 text-error' }

const daftarKuota = computed(() => {
  if (!data.value?.kuota) return []
  const k = data.value.kuota
  return [
    { label: 'Wadah', satuan: 'wadah', ...k.wadah, catatan: 'Jumlah wadah yang terdaftar' },
    { label: 'Chat hari ini', satuan: 'chat', ...k.chat, catatan: 'Direset setiap hari pukul 00.00' },
    { label: 'Analisis foto hari ini', satuan: 'foto', ...k.foto, catatan: 'Direset setiap hari pukul 00.00' },
  ]
})

const persen = (q) => Math.min(100, Math.round((q.terpakai / q.batas) * 100))
const warnaBatang = (q) => (q.terpakai >= q.batas ? 'bg-error' : persen(q) >= 80 ? 'bg-warning' : 'bg-primary')
// Number(): nominal dari PostgreSQL bisa datang sebagai string; string tidak diformat oleh toLocaleString
const rupiah = (n) => {
  const angka = Number(n)
  return angka === 0 ? 'Rp0' : `Rp${angka.toLocaleString('id-ID')}`
}
</script>

<template>
  <AppLayout>
    <PageCard judul="Langganan" deskripsi="Status kuota dan pilihan paket SAGARA">
    <EmptyState v-if="pesanError" ekspresi="bingung" judul="Waduh, status kuota gagal dimuat" :pesan="pesanError" />
    <p v-else-if="memuat" class="text-text-muted">Memuat status kuota...</p>

    <template v-else>
      <div v-if="pesanBayar" role="status" :class="['mb-5 rounded-lg px-4 py-3 text-sm', warnaPesan[pesanBayar.jenis]]">
        {{ pesanBayar.teks }}
        <button v-if="pesanBayar.orderId" type="button" class="ml-1 inline-flex min-h-11 items-center font-semibold text-primary underline"
          @click="konfirmasi(pesanBayar.orderId)">Cek status pembayaran</button>
      </div>

      <!-- Status kuota saat ini (tidak ada di mode tamu) -->
      <div v-if="!auth.modeTamu" class="mb-8 rounded-xl border border-border p-4 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-lg font-semibold">Kuota kamu</h2>
          <span class="rounded-full bg-primary-light px-3 py-1 text-sm font-semibold">
            Paket {{ data.namaPaket }}<template v-if="data.berakhir"> · aktif hingga {{ formatTanggal(data.berakhir) }}</template>
          </span>
        </div>

        <div class="mt-5 grid gap-6 md:grid-cols-3">
          <div v-for="q in daftarKuota" :key="q.label">
            <div class="flex items-baseline justify-between">
              <p class="font-semibold">{{ q.label }}</p>
              <p class="text-sm"><b>{{ q.terpakai }}</b> / {{ q.batas }} {{ q.satuan }}</p>
            </div>
            <div class="mt-2 h-2.5 rounded-full bg-bg">
              <div :class="['h-2.5 rounded-full', warnaBatang(q)]" :style="{ width: `${persen(q)}%` }"></div>
            </div>
            <p class="mt-1 text-xs" :class="q.terpakai >= q.batas ? 'font-semibold text-error' : 'text-text-muted'">
              {{ q.terpakai >= q.batas ? 'Kuota habis' : q.catatan }}
            </p>
          </div>
        </div>
      </div>

      <!-- Perbandingan paket -->
      <h2 class="text-lg font-semibold">Pilihan paket</h2>
      <div class="mt-4 grid gap-5 md:grid-cols-3">
        <div v-for="p in data.daftarPaket" :key="p.kode"
          :class="['flex flex-col rounded-xl border bg-white p-5 sm:p-6', p.kode === data.paket ? 'border-primary ring-2 ring-primary-light' : 'border-border']">
          <p class="text-lg font-bold">{{ p.nama }}</p>
          <p class="mt-1">
            <span class="text-2xl font-bold">{{ rupiah(p.harga) }}</span>
            <span v-if="p.harga" class="text-sm text-text-muted"> / 30 hari</span>
          </p>
          <ul class="mt-4 space-y-2 text-sm">
            <li><i class="fa-solid fa-check mr-1 text-success" aria-hidden="true"></i> Maksimal <b>{{ p.wadah }}</b> wadah</li>
            <li><i class="fa-solid fa-check mr-1 text-success" aria-hidden="true"></i> <b>{{ p.chat }}</b> chat AI per hari</li>
            <li><i class="fa-solid fa-check mr-1 text-success" aria-hidden="true"></i> <b>{{ p.foto }}</b> analisis foto per hari</li>
          </ul>
          <div class="mt-auto pt-6">
            <!-- Kartu paket yang sedang dipakai selalu ditandai sama, baik gratis maupun berbayar -->
            <template v-if="p.kode === data.paket">
              <div class="rounded-lg bg-bg py-2.5 text-center">
                <p class="text-sm font-semibold">Paket saat ini</p>
                <p v-if="data.berakhir" class="text-xs text-text-muted">Aktif hingga {{ formatTanggal(data.berakhir) }}</p>
              </div>
              <!-- Tombol perpanjang baru muncul saat masa aktif tinggal 7 hari atau kurang -->
              <button v-if="hampirBerakhir" type="button" :disabled="paketDiproses !== null"
                class="mt-2 min-h-11 w-full rounded-lg border border-primary py-2.5 font-semibold text-primary disabled:opacity-60"
                @click="upgrade(p)">
                {{ paketDiproses === p.kode ? 'Membuka pembayaran...' : 'Perpanjang 30 hari' }}
              </button>
            </template>
            <button v-else-if="bisaDibeli(p)" type="button" :disabled="paketDiproses !== null"
              class="min-h-11 w-full rounded-lg bg-primary py-2.5 font-semibold text-white disabled:opacity-60"
              @click="upgrade(p)">
              {{ paketDiproses === p.kode ? 'Membuka pembayaran...' : 'Upgrade' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Riwayat transaksi langganan (tidak ada di mode tamu) -->
      <div v-if="!auth.modeTamu && riwayat.length" class="mt-8 rounded-xl border border-border p-4 sm:p-6">
        <h2 class="text-lg font-semibold">Riwayat pembayaran</h2>
        <div class="overflow-x-auto">
        <table class="mt-4 w-full min-w-[32rem] text-left text-sm">
          <thead class="text-text-muted">
            <tr>
              <th class="py-2 font-semibold">Tanggal</th>
              <th class="py-2 font-semibold">Paket</th>
              <th class="py-2 font-semibold">Nominal</th>
              <th class="py-2 font-semibold">Status</th>
              <th class="py-2 font-semibold">Berlaku hingga</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in riwayat" :key="r.order_id" class="border-t border-border">
              <td class="py-2">{{ formatTanggal(r.dibuat_pada) }}</td>
              <td class="py-2">{{ r.paket === 'PEMBUDIDAYA' ? 'Pembudidaya' : 'Hobi' }}</td>
              <td class="py-2">{{ rupiah(r.nominal) }}</td>
              <td class="py-2">
                <span :class="['rounded-full px-2.5 py-0.5 text-xs font-semibold', warnaStatus[r.status_pembayaran]]">
                  {{ labelStatus[r.status_pembayaran] }}
                </span>
                <button v-if="r.status_pembayaran === 'MENUNGGU'" type="button" class="ml-1 inline-flex min-h-11 items-center px-2 text-xs font-semibold text-primary"
                  @click="konfirmasi(r.order_id)">Cek</button>
              </td>
              <td class="py-2">{{ r.tanggal_berakhir ? formatTanggal(r.tanggal_berakhir) : '-' }}</td>
            </tr>
          </tbody>
        </table>
        </div>
      </div>
    </template>
    </PageCard>
  </AppLayout>
</template>
