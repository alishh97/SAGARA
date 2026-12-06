<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
import EmptyState from '@/components/EmptyState.vue'
import PesanError from '@/components/PesanError.vue'
import SagiMaskot from '@/components/SagiMaskot.vue'
import PageCard from '@/components/PageCard.vue'
import { useWadahStore } from '@/stores/wadah'
import { api } from '@/services/api'

const route = useRoute()
const router = useRouter()
const wadahStore = useWadahStore()

// Halaman ini dipakai untuk tambah (UC-05) dan edit (UC-08). Mode edit jika URL punya id wadah.
const idWadah = route.params.id
const modeEdit = computed(() => Boolean(idWadah))
const urlKembali = computed(() => (modeEdit.value ? `/wadah/${idWadah}` : '/dashboard'))

const form = ref({
  namaWadah: '',
  jenisWadah: 'AKUARIUM',
  volume: '',
  jenisHewan: '',
  jumlah: '',
  tujuan: 'PEMELIHARAAN',
  suhu: '',
  ph: '',
})
const memuat = ref(modeEdit.value)
const gagalMuat = ref('') // error saat memuat data wadah (mode edit)
const pesanError = ref('') // error validasi / saat menyimpan
const kuotaPenuh = ref(false) // true jika simpan ditolak 403 (kuota wadah penuh), untuk tautan "Lihat paket"
const kolomKosong = ref([]) // nama kolom yang belum diisi, untuk menandai input (aria-invalid)
const menyimpan = ref(false)
const perayaan = ref(false) // layar perayaan setelah wadah PERTAMA dibuat
const judulPerayaan = ref(null)

// ===== Langkah-langkah form =====
// wajib: kolom yang harus diisi sebelum boleh lanjut (sama dengan validasi form sebelumnya)
const LANGKAH = [
  { label: 'Nama', wajib: ['namaWadah'], ekspresi: 'mencatat',
    tanya: 'Kasih nama wadahmu dulu, yuk!', bantu: 'Nama ini yang nanti kamu lihat di Dashboard.' },
  { label: 'Jenis & volume', wajib: ['volume'], ekspresi: 'mencatat',
    tanya: 'Wadahmu akuarium atau kolam?', bantu: 'Volume air membantuku menghitung takaran pakan dan obat.' },
  { label: 'Hewan', wajib: ['jenisHewan', 'jumlah'], ekspresi: 'mencatat',
    tanya: 'Siapa yang tinggal di sana?', bantu: 'Ceritakan jenis hewannya, berapa ekor, dan mau diapakan.' },
  { label: 'Kondisi air', wajib: [], ekspresi: 'mencatat',
    tanya: 'Gimana kondisi airnya?', bantu: 'Boleh dikosongkan kalau belum sempat diukur. Nanti bisa diisi lagi.' },
  { label: 'Ringkasan', wajib: [], ekspresi: 'menyapa',
    tanya: 'Sudah benar semua?', bantu: 'Cek lagi sebentar, lalu simpan. Kamu bisa ubah bagian mana pun.' },
]
const langkah = ref(0) // indeks 0..4
const sekarang = computed(() => LANGKAH[langkah.value])
const terakhir = computed(() => langkah.value === LANGKAH.length - 1)
const dariRingkasan = ref(false) // true jika pengguna menekan "Ubah" di ringkasan
const judulLangkah = ref(null)

// Validasi per langkah: kolom wajib di langkah ini harus terisi
function validasiLangkah() {
  kolomKosong.value = sekarang.value.wajib.filter((k) => !form.value[k])
  if (kolomKosong.value.length) {
    pesanError.value = 'Harap isi kolom ini'
    return false
  }
  pesanError.value = ''
  return true
}

// Pindah langkah, lalu fokus ke pertanyaan baru supaya pembaca layar membacakannya
async function keLangkah(i) {
  langkah.value = i
  pesanError.value = ''
  kuotaPenuh.value = false
  kolomKosong.value = []
  await nextTick()
  judulLangkah.value?.focus()
}

// Tombol "Lanjutkan" (juga dipanggil saat menekan Enter di dalam form)
function lanjut() {
  if (terakhir.value) return simpan()
  if (!validasiLangkah()) return
  if (dariRingkasan.value) {
    dariRingkasan.value = false
    return keLangkah(LANGKAH.length - 1)
  }
  keLangkah(langkah.value + 1)
}
function mundur() {
  dariRingkasan.value = false
  keLangkah(langkah.value - 1)
}
function ubah(i) {
  dariRingkasan.value = true
  keLangkah(i)
}

// UC-08 langkah awal: isi form dengan data wadah yang sekarang
onMounted(async () => {
  if (!modeEdit.value) return
  try {
    const data = await api.get(`/wadah/${idWadah}`)
    const h = data.hewan[0] || {}
    // Kolom NUMERIC dari PostgreSQL datang sebagai string ("28.00"), diubah ke angka ("28") untuk input.
    // null/undefined (belum dicatat) tetap kosong, bukan 0.
    const keAngka = (v) => (v == null ? '' : Number(v))
    form.value = {
      namaWadah: data.wadah.nama_wadah,
      jenisWadah: data.wadah.jenis_wadah,
      volume: keAngka(data.wadah.volume),
      jenisHewan: h.jenis_hewan || '',
      jumlah: h.jumlah || '',
      tujuan: h.tujuan || 'PEMELIHARAAN',
      suhu: keAngka(data.parameterAir?.suhu),
      ph: keAngka(data.parameterAir?.ph),
    }
  } catch (err) {
    gagalMuat.value = err.pesan || 'Gagal memuat data wadah, silakan coba lagi nanti'
  } finally {
    memuat.value = false
  }
})

// UC-05: Menambah Wadah / UC-08: Mengedit Wadah
async function simpan() {
  pesanError.value = ''
  const f = form.value
  // Pemeriksaan akhir (sama seperti sebelumnya), jaga-jaga jika ada langkah yang terlewat
  const kosong = LANGKAH.findIndex((l) => l.wajib.some((k) => !f[k]))
  if (kosong !== -1) {
    await keLangkah(kosong)
    validasiLangkah()
    return
  }
  menyimpan.value = true
  try {
    const isi = {
      namaWadah: f.namaWadah,
      jenisWadah: f.jenisWadah,
      volume: Number(f.volume),
      hewan: [{ jenisHewan: f.jenisHewan, jumlah: Number(f.jumlah), tujuan: f.tujuan }],
      suhu: f.suhu ? Number(f.suhu) : null,
      ph: f.ph ? Number(f.ph) : null,
    }
    if (modeEdit.value) {
      await api.put(`/wadah/${idWadah}`, isi)
      router.push(`/wadah/${idWadah}`)
    } else {
      await api.post('/wadah', isi)
      // Wadah pertama? Muat ulang daftar wadah; jika isinya baru 1, tampilkan layar perayaan.
      // Wadah sudah tersimpan: jika daftar gagal dimuat, langsung ke Dashboard (bukan pesan "gagal disimpan").
      try {
        await wadahStore.muatDaftar()
      } catch {
        return router.push('/dashboard')
      }
      if (wadahStore.daftar.length === 1) {
        perayaan.value = true
        await nextTick()
        judulPerayaan.value?.focus() // fokus keyboard & pembaca layar pindah ke pesan perayaan
      } else {
        router.push('/dashboard')
      }
    }
  } catch (err) {
    kuotaPenuh.value = err.status === 403
    pesanError.value = err.pesan || 'Wadah gagal disimpan, silakan coba lagi nanti'
  } finally {
    menyimpan.value = false
  }
}

// Teks untuk ringkasan
const angka = (n) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: 1 })
const ringkasan = computed(() => {
  const f = form.value
  return [
    { langkah: 0, label: 'Nama wadah', isi: f.namaWadah },
    { langkah: 1, label: 'Jenis & volume', isi: `${f.jenisWadah === 'KOLAM' ? 'Kolam' : 'Akuarium'} · ${angka(f.volume)} liter` },
    { langkah: 2, label: 'Hewan', isi: `${f.jenisHewan}, ${angka(f.jumlah)} ekor · ${f.tujuan === 'BREEDING' ? 'Breeding' : 'Pemeliharaan'}` },
    {
      langkah: 3, label: 'Kondisi air',
      isi: f.suhu === '' && f.ph === ''
        ? 'Belum diisi'
        : `Suhu ${f.suhu === '' ? '-' : `${angka(f.suhu)}°C`} · pH ${f.ph === '' ? '-' : angka(f.ph)}`,
    },
  ]
})

const kelasInput = (kolom) =>
  `mt-2 w-full rounded-lg border bg-white px-4 py-3 text-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary-light ${
    kolomKosong.value.includes(kolom) ? 'border-error' : 'border-border'}`
// Kartu pilihan (radio asli yang disembunyikan; kartu ikut berubah saat radio terpilih atau difokus)
const kelasKartu =
  'flex flex-1 cursor-pointer items-center gap-3 rounded-xl border-2 border-border bg-white p-4 font-semibold transition hover:border-secondary has-[:checked]:border-primary has-[:checked]:bg-primary-light/40 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary'
</script>

<template>
  <AppLayout>
    <!-- Layar perayaan setelah wadah pertama berhasil dibuat -->
    <section v-if="perayaan" class="mx-auto mt-4 flex max-w-xl flex-col items-center rounded-2xl border border-border bg-white px-6 py-10 text-center"
      aria-labelledby="judul-perayaan">
      <SagiMaskot ekspresi="merayakan" :ukuran="180" class="mt-4" />
      <h1 id="judul-perayaan" ref="judulPerayaan" tabindex="-1" class="mt-6 text-2xl font-bold outline-none sm:text-3xl">
        Hore, wadah pertamamu jadi!
      </h1>
      <p class="mt-2 text-text-muted">
        <b class="text-text">{{ form.namaWadah }}</b> sudah aku catat. Sekarang aku bisa bantu jawab pertanyaanmu soal wadah ini.
      </p>
      <RouterLink to="/dashboard" class="mt-8 w-full rounded-xl bg-primary py-4 text-lg font-semibold text-white sm:w-auto sm:px-10">
        Ke Dashboard
      </RouterLink>
    </section>

    <EmptyState v-else-if="gagalMuat" ekspresi="bingung" judul="Waduh, data wadah gagal dimuat" :pesan="gagalMuat" />
    <p v-else-if="memuat" class="mt-6 text-text-muted">Memuat data wadah...</p>

    <template v-else>
      <RouterLink :to="urlKembali" class="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
        <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>{{ modeEdit ? 'Batal edit' : 'Batal' }}
      </RouterLink>

      <PageCard :judul="modeEdit ? 'Edit Wadah' : 'Tambah Wadah'" deskripsi="Isi sekali, aku akan mengingatnya">
        <!-- Progress -->
        <p class="text-sm font-semibold text-text-muted">
          Langkah {{ langkah + 1 }} dari {{ LANGKAH.length }} · <span class="text-primary">{{ sekarang.label }}</span>
        </p>
        <div class="mt-2 flex gap-1.5 xl:hidden" aria-hidden="true">
          <span v-for="(l, i) in LANGKAH" :key="l.label"
            :class="['h-2 flex-1 rounded-full transition-colors', i <= langkah ? 'bg-primary' : 'bg-border']"></span>
        </div>

        <form class="mt-6 grid gap-6 md:mt-8 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10 xl:grid-cols-[13rem_minmax(0,1fr)_14rem]" @submit.prevent="lanjut">
          <!-- Sagi bertanya: di HP berjajar (Sagi kiri, balon kanan); di desktop balon di atas Sagi -->
          <div class="flex items-center gap-3 md:flex-col-reverse md:items-stretch md:justify-end">
            <SagiMaskot :ekspresi="sekarang.ekspresi" dekoratif
              class="h-auto w-20 shrink-0 sm:w-24 md:mx-auto md:w-44" />
            <div class="relative flex-1 rounded-2xl bg-primary-light/40 px-4 py-3 md:flex-none md:px-5 md:py-4">
              <h2 ref="judulLangkah" tabindex="-1" class="text-lg font-bold outline-none md:text-xl">{{ sekarang.tanya }}</h2>
              <p class="mt-1 text-sm">{{ sekarang.bantu }}</p>
            </div>
          </div>

          <div class="flex min-w-0 flex-col">
            <!-- (1) Nama wadah -->
            <div v-if="langkah === 0">
              <label for="nama-wadah" class="block font-semibold">Nama wadah</label>
              <input id="nama-wadah" v-model="form.namaWadah" placeholder="Contoh: Kolam 1" autocomplete="off"
                :aria-invalid="kolomKosong.includes('namaWadah')" :class="kelasInput('namaWadah')" />
            </div>

            <!-- (2) Jenis wadah dan volume -->
            <div v-else-if="langkah === 1" class="space-y-6">
              <fieldset>
                <legend class="font-semibold">Jenis wadah</legend>
                <div class="mt-2 flex flex-col gap-3 sm:flex-row">
                  <label :class="kelasKartu">
                    <input v-model="form.jenisWadah" type="radio" name="jenis" value="AKUARIUM" class="sr-only" />
                    <i class="fa-solid fa-fish w-6 text-center text-xl text-primary" aria-hidden="true"></i>Akuarium
                  </label>
                  <label :class="kelasKartu">
                    <input v-model="form.jenisWadah" type="radio" name="jenis" value="KOLAM" class="sr-only" />
                    <i class="fa-solid fa-water w-6 text-center text-xl text-primary" aria-hidden="true"></i>Kolam
                  </label>
                </div>
              </fieldset>
              <div>
                <label for="volume" class="block font-semibold">Volume air (liter)</label>
                <input id="volume" v-model="form.volume" type="number" min="1" step="any" inputmode="decimal"
                  :placeholder="form.jenisWadah === 'KOLAM' ? 'Contoh: 2000' : 'Contoh: 60'"
                  :aria-invalid="kolomKosong.includes('volume')" :class="kelasInput('volume')" />
              </div>
            </div>

            <!-- (3) Hewan -->
            <div v-else-if="langkah === 2" class="space-y-6">
              <div class="grid gap-6 sm:grid-cols-2">
                <div>
                  <label for="jenis-hewan" class="block font-semibold">Jenis hewan</label>
                  <input id="jenis-hewan" v-model="form.jenisHewan" placeholder="Contoh: Lele" autocomplete="off"
                    :aria-invalid="kolomKosong.includes('jenisHewan')" :class="kelasInput('jenisHewan')" />
                </div>
                <div>
                  <label for="jumlah" class="block font-semibold">Jumlah (ekor)</label>
                  <input id="jumlah" v-model="form.jumlah" type="number" min="1" inputmode="numeric" placeholder="Contoh: 200"
                    :aria-invalid="kolomKosong.includes('jumlah')" :class="kelasInput('jumlah')" />
                </div>
              </div>
              <fieldset>
                <legend class="font-semibold">Tujuan</legend>
                <div class="mt-2 flex flex-col gap-3 sm:flex-row">
                  <label :class="kelasKartu">
                    <input v-model="form.tujuan" type="radio" name="tujuan" value="PEMELIHARAAN" class="sr-only" />
                    <i class="fa-solid fa-heart w-6 text-center text-xl text-primary" aria-hidden="true"></i>Pemeliharaan
                  </label>
                  <label :class="kelasKartu">
                    <input v-model="form.tujuan" type="radio" name="tujuan" value="BREEDING" class="sr-only" />
                    <i class="fa-solid fa-egg w-6 text-center text-xl text-primary" aria-hidden="true"></i>Breeding
                  </label>
                </div>
              </fieldset>
            </div>

            <!-- (4) Suhu dan pH (opsional) -->
            <div v-else-if="langkah === 3" class="grid gap-6 sm:grid-cols-2">
              <div>
                <label for="suhu" class="block font-semibold">Suhu (°C) <span class="font-normal text-text-muted">· opsional</span></label>
                <input id="suhu" v-model="form.suhu" type="number" step="any" inputmode="decimal" placeholder="Contoh: 28" :class="kelasInput('suhu')" />
              </div>
              <div>
                <label for="ph" class="block font-semibold">pH <span class="font-normal text-text-muted">· opsional</span></label>
                <input id="ph" v-model="form.ph" type="number" step="any" inputmode="decimal" placeholder="Contoh: 7,0" :class="kelasInput('ph')" />
              </div>
            </div>

            <!-- (5) Ringkasan -->
            <dl v-else class="divide-y divide-border rounded-xl border border-border">
              <div v-for="r in ringkasan" :key="r.label" class="flex items-start justify-between gap-4 px-4 py-3">
                <div class="min-w-0">
                  <dt class="text-sm text-text-muted">{{ r.label }}</dt>
                  <dd class="mt-0.5 break-words font-semibold">{{ r.isi }}</dd>
                </div>
                <button type="button" class="inline-flex min-h-11 shrink-0 items-center rounded-lg px-3 text-sm font-semibold text-primary hover:bg-primary-light/30"
                  :aria-label="`Ubah ${r.label.toLowerCase()}`" @click="ubah(r.langkah)">Ubah</button>
              </div>
            </dl>

            <PesanError v-if="pesanError" :pesan="pesanError" class="mt-5" />
            <p v-if="pesanError && kuotaPenuh" class="mt-2 text-sm">
              <RouterLink to="/langganan" class="ml-1 font-semibold text-primary">Lihat paket</RouterLink>
            </p>

            <!-- Tombol: di HP "Lanjutkan" penuh di atas, "Kembali" di bawahnya -->
            <div class="mt-8 flex flex-col-reverse gap-3 sm:flex-row md:mt-auto md:pt-8">
              <button v-if="langkah > 0" type="button" :disabled="menyimpan" @click="mundur"
                class="rounded-xl border border-border px-6 py-4 font-semibold hover:bg-bg disabled:opacity-60">
                <i class="fa-solid fa-arrow-left mr-1" aria-hidden="true"></i>Kembali
              </button>
              <button type="submit" :disabled="menyimpan"
                class="flex-1 rounded-xl bg-primary py-4 text-lg font-semibold text-white hover:bg-primary/90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                <template v-if="terakhir">{{ menyimpan ? 'Menyimpan...' : modeEdit ? 'Simpan perubahan' : 'Simpan wadah' }}</template>
                <template v-else>{{ dariRingkasan ? 'Kembali ke ringkasan' : 'Lanjutkan' }}</template>
              </button>
            </div>
          </div>

            <!-- Daftar langkah di layar lebar (mengisi sisi kanan); duplikat visual dari teks "Langkah x dari 5" -->
            <ol class="hidden self-start border-l border-border pl-5 xl:block" aria-hidden="true">
              <li v-for="(l, i) in LANGKAH" :key="l.label"
                :class="['flex items-center gap-3 py-2', i === langkah ? 'font-semibold text-primary' : i < langkah ? 'text-text' : 'text-text-muted']">
                <span :class="['flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm',
                  i < langkah ? 'bg-primary text-white' : i === langkah ? 'border-2 border-primary' : 'border border-border']">
                  <i v-if="i < langkah" class="fa-solid fa-check text-xs"></i><template v-else>{{ i + 1 }}</template>
                </span>
                {{ l.label }}
              </li>
            </ol>
        </form>
      </PageCard>
    </template>
  </AppLayout>
</template>
