<script setup>
// Landing page (Beranda): halaman informasi yang bisa dibuka tanpa login
import { ref, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useWadahStore } from '@/stores/wadah'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/services/api'
import BrandLogo from '@/components/BrandLogo.vue'
import AppFooter from '@/components/AppFooter.vue'
import HeroAkuarium from '@/components/HeroAkuarium.vue'
import PesanError from '@/components/PesanError.vue'

const auth = useAuthStore()
const router = useRouter()
const wadahStore = useWadahStore()

// Mode tamu: masuk ke aplikasi tanpa login dan tanpa data
function lihatLihat() {
  wadahStore.daftar = []
  wadahStore.idWadahAktif = null
  auth.mulaiTamu()
  router.push('/dashboard')
}

const FITUR = [
  {
    ikon: 'fa-solid fa-fish',
    judul: 'Kelola wadah',
    teks: 'Catat akuarium dan kolam beserta jenis hewan, jumlah, suhu, dan pH air dalam satu tempat.',
  },
  {
    ikon: 'fa-solid fa-comments',
    judul: 'Chatbot AI',
    teks: 'Tanya soal pakan, kualitas air, atau breeding. Jawaban disesuaikan dengan data wadahmu.',
  },
  {
    ikon: 'fa-solid fa-camera',
    judul: 'Analisis foto',
    teks: 'Unggah foto ikan atau air, lalu dapatkan perkiraan kondisi dan saran perawatan.',
  },
  {
    ikon: 'fa-solid fa-clock-rotate-left',
    judul: 'Riwayat',
    teks: 'Lihat lagi percakapan dan hasil analisis sebelumnya untuk setiap wadah.',
  },
]

// Paket harga diambil dari backend (config/paket.js) lewat endpoint publik, tanpa login
const daftarPaket = ref([])
const memuatPaket = ref(true)
const errorPaket = ref('')

onMounted(async () => {
  try {
    const data = await api.get('/langganan/paket')
    daftarPaket.value = data.daftarPaket
  } catch (err) {
    errorPaket.value = err.pesan || 'Paket harga gagal dimuat, silakan coba lagi nanti'
  } finally {
    memuatPaket.value = false
  }
})
const rupiah = (n) => (n === 0 ? 'Rp0' : `Rp${n.toLocaleString('id-ID')}`)

// Kelas tombol dipakai berulang; fokus keyboard diberi outline yang jelas
const tombolUtama =
  'inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
const tombolGaris =
  'inline-flex min-h-11 items-center justify-center rounded-lg border border-primary px-5 py-2.5 font-semibold text-primary hover:bg-primary-light/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <a href="#isi" class="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
      Lewati ke isi halaman
    </a>

    <!-- Header landing page -->
    <header class="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2 sm:px-5">
        <RouterLink to="/" aria-label="SAGARA, ke Beranda" class="inline-flex min-h-11 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-primary">
          <BrandLogo ukuran="sm" />
        </RouterLink>
        <nav aria-label="Navigasi beranda" class="flex items-center gap-1 sm:gap-2">
          <RouterLink :to="{ hash: '#fitur' }" class="hidden min-h-11 items-center rounded-lg px-3 text-text-muted hover:text-primary sm:inline-flex">Fitur</RouterLink>
          <RouterLink :to="{ hash: '#harga' }" class="hidden min-h-11 items-center rounded-lg px-3 text-text-muted hover:text-primary sm:inline-flex">Harga</RouterLink>
          <RouterLink v-if="auth.sudahLogin" to="/dashboard" :class="[tombolUtama, '!px-3 !py-2 text-sm sm:!px-4']">
            Buka Dashboard
          </RouterLink>
          <template v-else>
            <RouterLink to="/login" :class="[tombolGaris, '!px-3 !py-2 text-sm sm:!px-4']">Masuk</RouterLink>
            <RouterLink to="/registrasi" :class="[tombolUtama, '!px-3 !py-2 text-sm sm:!px-4']">Daftar</RouterLink>
          </template>
        </nav>
      </div>
    </header>

    <main id="isi" class="flex-1">
      <!-- Hero -->
      <section class="bg-primary text-white" aria-labelledby="judul-hero">
        <div class="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 md:grid-cols-2 md:py-20">
          <div>
            <p class="inline-block rounded-full bg-white/15 px-3 py-1 text-sm">
              <i class="fa-solid fa-water mr-1" aria-hidden="true"></i>Untuk akuarium dan kolam
            </p>
            <h1 id="judul-hero" class="mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Asisten AI untuk perawatan dan breeding hewan air
            </h1>
            <p class="mt-4 text-lg text-white/90">
              SAGARA membantu kamu memantau kondisi wadah, bertanya ke chatbot AI, dan menganalisis foto ikan,
              semuanya dalam satu aplikasi.
            </p>
            <div class="mt-8 flex flex-col gap-3 sm:flex-row">
              <RouterLink v-if="auth.sudahLogin" to="/dashboard"
                class="rounded-lg bg-white px-6 py-3 text-center font-semibold text-primary hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                Buka Dashboard
              </RouterLink>
              <template v-else>
                <RouterLink to="/registrasi"
                  class="rounded-lg bg-white px-6 py-3 text-center font-semibold text-primary hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  Daftar gratis
                </RouterLink>
                <RouterLink to="/login"
                  class="rounded-lg border border-white px-6 py-3 text-center font-semibold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  Saya sudah punya akun
                </RouterLink>
              </template>
            </div>
            <button v-if="!auth.sudahLogin" type="button" @click="lihatLihat"
              class="mt-4 inline-flex min-h-11 items-center gap-1 rounded font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              Jelajahi SAGARA dulu <span aria-hidden="true">→</span>
            </button>
          </div>
          <!-- Di HP ilustrasi tampil di bawah judul (urutan grid), lebarnya mengikuti layar -->
          <HeroAkuarium class="mx-auto max-w-md md:max-w-none" />
        </div>
      </section>

      <!-- Fitur utama -->
      <section id="fitur" class="mx-auto max-w-6xl px-5 py-14 md:py-20" aria-labelledby="judul-fitur">
        <h2 id="judul-fitur" class="text-center text-2xl font-bold sm:text-3xl">Fitur utama</h2>
        <p class="mx-auto mt-2 max-w-xl text-center text-text-muted">
          Semua yang kamu butuhkan untuk merawat hewan air, dari pencatatan sampai konsultasi.
        </p>
        <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <article v-for="f in FITUR" :key="f.judul" class="rounded-xl border border-border bg-white p-6">
            <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-xl text-primary">
              <i :class="f.ikon" aria-hidden="true"></i>
            </div>
            <h3 class="mt-4 text-lg font-semibold">{{ f.judul }}</h3>
            <p class="mt-2 text-sm text-text-muted">{{ f.teks }}</p>
          </article>
        </div>
      </section>

      <!-- Paket harga (data dari backend GET /langganan/paket, sama dengan halaman Langganan) -->
      <section id="harga" class="border-y border-border bg-white" aria-labelledby="judul-harga">
        <div class="mx-auto max-w-6xl px-5 py-14 md:py-20">
          <h2 id="judul-harga" class="text-center text-2xl font-bold sm:text-3xl">Paket harga</h2>
          <p class="mx-auto mt-2 max-w-xl text-center text-text-muted">
            Mulai gratis, lalu upgrade kapan saja sesuai jumlah wadah yang kamu kelola.
          </p>
          <p v-if="memuatPaket" class="mt-10 text-center text-text-muted" role="status">Memuat paket harga...</p>
          <PesanError v-else-if="errorPaket" :pesan="errorPaket" class="mx-auto mt-10 max-w-md" />
          <div v-else class="mt-10 grid gap-5 md:grid-cols-3">
            <article v-for="p in daftarPaket" :key="p.kode" class="flex flex-col rounded-xl border border-border bg-bg p-6">
              <h3 class="text-lg font-bold">{{ p.nama }}</h3>
              <p class="mt-1">
                <span class="text-3xl font-bold">{{ rupiah(p.harga) }}</span>
                <span v-if="p.harga" class="text-sm text-text-muted"> / 30 hari</span>
              </p>
              <ul class="mt-5 space-y-2 text-sm">
                <li><i class="fa-solid fa-check mr-2 text-success" aria-hidden="true"></i>Maksimal <b>{{ p.wadah }}</b> wadah</li>
                <li><i class="fa-solid fa-check mr-2 text-success" aria-hidden="true"></i><b>{{ p.chat }}</b> chat AI per hari</li>
                <li><i class="fa-solid fa-check mr-2 text-success" aria-hidden="true"></i><b>{{ p.foto }}</b> analisis foto per hari</li>
              </ul>
              <div class="mt-auto pt-6">
                <RouterLink :to="auth.sudahLogin ? '/langganan' : '/registrasi'"
                  :class="[p.harga ? tombolUtama : tombolGaris, 'block text-center']">
                  {{ p.harga ? `Pilih paket ${p.nama}` : 'Mulai gratis' }}
                </RouterLink>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- Ajakan penutup -->
      <section class="mx-auto max-w-6xl px-5 py-14" aria-labelledby="judul-ajakan">
        <div class="flex flex-col items-start gap-5 rounded-2xl bg-accent-soft p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 id="judul-ajakan" class="text-2xl font-bold">Siap merawat hewan airmu dengan lebih tenang?</h2>
            <p class="mt-1">Buat akun gratis dan tambahkan wadah pertamamu.</p>
          </div>
          <RouterLink :to="auth.sudahLogin ? '/dashboard' : '/registrasi'" :class="[tombolUtama, 'shrink-0 !px-6 !py-3']">
            {{ auth.sudahLogin ? 'Buka Dashboard' : 'Daftar sekarang' }}
          </RouterLink>
        </div>
      </section>
    </main>

    <AppFooter />
  </div>
</template>
