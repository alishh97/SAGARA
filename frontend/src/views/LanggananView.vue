<script setup>
import { ref, computed, onMounted } from 'vue'
import AppLayout from '@/components/AppLayout.vue'
import { api } from '@/services/api'

const data = ref(null)
const memuat = ref(true)
const pesanError = ref('')

// UC-17: Melihat Status Kuota Akun
onMounted(async () => {
  try {
    data.value = await api.get('/langganan/kuota')
  } catch (err) {
    pesanError.value = err.pesan || 'Gagal memuat status kuota, silakan coba lagi nanti'
  } finally {
    memuat.value = false
  }
})

const daftarKuota = computed(() => {
  if (!data.value) return []
  const k = data.value.kuota
  return [
    { label: 'Wadah', satuan: 'wadah', ...k.wadah, catatan: 'Jumlah wadah yang terdaftar' },
    { label: 'Chat hari ini', satuan: 'chat', ...k.chat, catatan: 'Direset setiap hari pukul 00.00' },
    { label: 'Analisis foto hari ini', satuan: 'foto', ...k.foto, catatan: 'Direset setiap hari pukul 00.00' },
  ]
})

const persen = (q) => Math.min(100, Math.round((q.terpakai / q.batas) * 100))
const warnaBatang = (q) => (q.terpakai >= q.batas ? 'bg-error' : persen(q) >= 80 ? 'bg-warning' : 'bg-primary')
const rupiah = (n) => (n === 0 ? 'Rp0' : `Rp${n.toLocaleString('id-ID')}`)
</script>

<template>
  <AppLayout>
    <h1 class="text-3xl font-bold">Langganan</h1>
    <p class="mt-1 text-text-muted">Status kuota dan pilihan paket SAGARA</p>

    <p v-if="pesanError" class="mt-6 rounded-lg bg-error/10 px-4 py-3 text-error">{{ pesanError }}</p>
    <p v-else-if="memuat" class="mt-6 text-text-muted">Memuat status kuota...</p>

    <template v-else>
      <!-- Status kuota saat ini -->
      <div class="mt-6 rounded-xl border border-border bg-white p-6">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-lg font-semibold">Kuota kamu</h2>
          <span class="rounded-full bg-primary-light px-3 py-1 text-sm font-semibold">Paket {{ data.namaPaket }}</span>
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
      <h2 class="mt-8 text-lg font-semibold">Pilihan paket</h2>
      <div class="mt-4 grid gap-5 md:grid-cols-3">
        <div v-for="p in data.daftarPaket" :key="p.kode"
          :class="['flex flex-col rounded-xl border bg-white p-6', p.kode === data.paket ? 'border-primary ring-2 ring-primary-light' : 'border-border']">
          <p class="text-lg font-bold">{{ p.nama }}</p>
          <p class="mt-1">
            <span class="text-2xl font-bold">{{ rupiah(p.harga) }}</span>
            <span v-if="p.harga" class="text-sm text-text-muted"> / 30 hari</span>
          </p>
          <ul class="mt-4 space-y-2 text-sm">
            <li>✓ Maksimal <b>{{ p.wadah }}</b> wadah</li>
            <li>✓ <b>{{ p.chat }}</b> chat AI per hari</li>
            <li>✓ <b>{{ p.foto }}</b> analisis foto per hari</li>
          </ul>
          <div class="mt-auto pt-6">
            <p v-if="p.kode === data.paket" class="rounded-lg bg-bg py-2.5 text-center text-sm font-semibold">
              Paket saat ini
            </p>
            <button v-else-if="p.harga" disabled
              class="w-full cursor-not-allowed rounded-lg bg-primary/40 py-2.5 font-semibold text-white"
              title="Pembayaran akan tersedia setelah integrasi Midtrans">
              Upgrade (segera)
            </button>
          </div>
        </div>
      </div>
    </template>
  </AppLayout>
</template>
