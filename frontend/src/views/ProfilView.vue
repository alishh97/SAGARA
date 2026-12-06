<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
import EmptyState from '@/components/EmptyState.vue'
import PesanError from '@/components/PesanError.vue'
import PageCard from '@/components/PageCard.vue'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/services/api'

const auth = useAuthStore()

const form = ref({ nama: '', email: '', kataSandiLama: '', kataSandiBaru: '' })
const akun = ref(null)
const langganan = ref(null) // { paket, namaPaket, berakhir } dari /langganan/kuota
const memuat = ref(true)
const menyimpan = ref(false)
const gagalMuat = ref('') // error saat memuat data akun
const pesanError = ref('') // error saat menyimpan
const pesanBerhasil = ref('')
const tampilkanSandi = ref(false)

// UC-19 langkah 1: tampilkan data akun saat ini pada form
onMounted(async () => {
  try {
    // Paket & tanggal berakhir diambil dari endpoint yang sama dengan halaman Langganan.
    // Jika gagal, form profil tetap bisa dipakai (baris paket saja yang tidak tampil).
    const [dataAkun, dataKuota] = await Promise.all([api.get('/akun'), api.get('/langganan/kuota').catch(() => null)])
    akun.value = dataAkun.akun
    langganan.value = dataKuota
    form.value.nama = akun.value.nama
    form.value.email = akun.value.email
  } catch (err) {
    gagalMuat.value = err.pesan || 'Gagal memuat data akun, silakan coba lagi nanti'
  } finally {
    memuat.value = false
  }
})

const premium = computed(() => langganan.value && langganan.value.paket !== 'GRATIS')
const formatTanggal = (t) => new Date(t).toLocaleDateString('id-ID', { dateStyle: 'long' })

// Syarat kata sandi baru sama dengan registrasi
const syaratSandi = computed(() => [
  { teks: 'Minimal 8 karakter', ok: form.value.kataSandiBaru.length >= 8 },
  { teks: 'Mengandung huruf', ok: /[A-Za-z]/.test(form.value.kataSandiBaru) },
  { teks: 'Mengandung angka', ok: /[0-9]/.test(form.value.kataSandiBaru) },
])

// UC-19: Mengubah Data Akun
async function simpan() {
  pesanError.value = ''
  pesanBerhasil.value = ''
  const f = form.value
  if (!f.nama.trim() || !f.email.trim()) {
    pesanError.value = 'Harap isi kolom ini'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) {
    pesanError.value = 'Format email tidak valid'
    return
  }
  if (f.kataSandiBaru) {
    if (!f.kataSandiLama) {
      pesanError.value = 'Masukkan kata sandi lama untuk mengganti kata sandi'
      return
    }
    if (!syaratSandi.value.every((s) => s.ok)) {
      pesanError.value = 'Kata sandi baru belum memenuhi syarat'
      return
    }
  }

  menyimpan.value = true
  try {
    const data = await api.put('/akun', {
      nama: f.nama,
      email: f.email,
      kataSandiLama: f.kataSandiLama || undefined,
      kataSandiBaru: f.kataSandiBaru || undefined,
    })
    auth.perbaruiPengguna(data.pengguna)
    form.value.email = data.pengguna.email
    form.value.kataSandiLama = ''
    form.value.kataSandiBaru = ''
    pesanBerhasil.value = data.pesan
  } catch (err) {
    pesanError.value = err.pesan || 'Perubahan gagal disimpan, silakan coba lagi nanti'
  } finally {
    menyimpan.value = false
  }
}

const kelasInput = 'mt-2 w-full rounded-lg border border-border bg-white px-4 py-3 outline-none focus:border-primary'
</script>

<template>
  <AppLayout>
    <PageCard judul="Profil" deskripsi="Lihat dan perbarui data akunmu">
      <template v-if="akun" #info>
        <div class="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-text-muted">
          <!-- Paket yang dibeli (Hobi/Pembudidaya) lebih jelas daripada sekadar "Premium" -->
          <p v-if="langganan" class="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Paket: <b class="text-text">{{ langganan.namaPaket }}</b></span>
            <template v-if="premium">
              <span class="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-white">Premium</span>
              <span v-if="langganan.berakhir">aktif sampai {{ formatTanggal(langganan.berakhir) }}</span>
            </template>
            <RouterLink v-else to="/langganan"
              class="inline-flex min-h-11 items-center gap-1 font-semibold text-primary hover:underline sm:min-h-0">
              <i class="fa-solid fa-crown text-xs" aria-hidden="true"></i>Upgrade
            </RouterLink>
          </p>
          <p class="flex items-center">Bergabung: {{ formatTanggal(akun.tanggal_daftar) }}</p>
        </div>
      </template>

      <p v-if="memuat" class="text-text-muted">Memuat data akun...</p>
      <EmptyState v-else-if="gagalMuat" ekspresi="bingung" judul="Waduh, data akun gagal dimuat" :pesan="gagalMuat" />

      <!-- Dua bagian berdampingan di layar lebar supaya tidak ada ruang kosong besar di kanan -->
      <form v-else @submit.prevent="simpan">
        <div class="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <fieldset class="min-w-0 rounded-xl border border-border p-4 sm:p-6">
            <legend class="px-1 text-lg font-semibold">Data akun</legend>
            <label for="profil-nama" class="mt-2 block text-sm font-semibold">Nama</label>
            <input id="profil-nama" v-model="form.nama" type="text" autocomplete="name" :class="kelasInput" />

            <label for="profil-email" class="mt-4 block text-sm font-semibold">Email</label>
            <input id="profil-email" v-model="form.email" type="email" autocomplete="email" :class="kelasInput" />
          </fieldset>

          <fieldset class="min-w-0 rounded-xl border border-border p-4 sm:p-6">
            <legend class="px-1 text-lg font-semibold">Ganti kata sandi</legend>
            <p id="ket-sandi" class="text-sm text-text-muted">Kosongkan jika tidak ingin mengganti kata sandi</p>

            <label for="sandi-lama" class="mt-4 block text-sm font-semibold">Kata sandi lama</label>
            <input id="sandi-lama" v-model="form.kataSandiLama" :type="tampilkanSandi ? 'text' : 'password'"
              autocomplete="current-password" aria-describedby="ket-sandi" :class="kelasInput" />

            <label for="sandi-baru" class="mt-4 block text-sm font-semibold">Kata sandi baru</label>
            <div class="relative mt-2">
              <input id="sandi-baru" v-model="form.kataSandiBaru" :type="tampilkanSandi ? 'text' : 'password'"
                autocomplete="new-password" aria-describedby="ket-sandi" :class="kelasInput + ' !mt-0 pr-24'" />
              <button type="button" class="absolute inset-y-0 right-0 min-w-11 px-4 text-sm font-semibold text-primary"
                :aria-pressed="tampilkanSandi" @click="tampilkanSandi = !tampilkanSandi">{{ tampilkanSandi ? 'Sembunyi' : 'Lihat' }}</button>
            </div>
            <ul v-if="form.kataSandiBaru" class="mt-2 space-y-1 text-sm">
              <li v-for="s in syaratSandi" :key="s.teks" :class="s.ok ? 'text-primary' : 'text-text-muted'">
                {{ s.ok ? '✓' : '•' }} {{ s.teks }}
              </li>
            </ul>
          </fieldset>
        </div>

        <PesanError v-if="pesanError" :pesan="pesanError" class="mt-6" />
        <p v-if="pesanBerhasil" role="status" class="mt-6 rounded-lg bg-success/10 px-4 py-2 text-sm text-success">{{ pesanBerhasil }}</p>

        <div class="mt-6 flex justify-end">
          <button type="submit" :disabled="menyimpan" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-semibold bg-primary text-white hover:bg-primary/90 w-full px-8 disabled:opacity-60 sm:w-auto">
            {{ menyimpan ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </form>
    </PageCard>
  </AppLayout>
</template>
