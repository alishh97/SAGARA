<script setup>
import { ref, onMounted } from 'vue'
import AdminLayout from '@/components/AdminLayout.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageCard from '@/components/PageCard.vue'
import { api } from '@/services/api'

const filter = ref('') // '', 'GRATIS', atau 'PREMIUM'
const data = ref(null)
const memuat = ref(true)
const pesanError = ref('')

// UC-22: Melihat Daftar Pengguna dan Langganan
async function muat() {
  memuat.value = true
  pesanError.value = ''
  try {
    data.value = await api.get(`/admin/pengguna${filter.value ? `?jenis=${filter.value}` : ''}`)
  } catch (err) {
    pesanError.value = err.pesan || 'Gagal memuat daftar pengguna, silakan coba lagi nanti'
  } finally {
    memuat.value = false
  }
}
onMounted(muat)

function pilihFilter(nilai) {
  filter.value = nilai
  muat()
}

const pilihanFilter = [
  { label: 'Semua', nilai: '' },
  { label: 'Gratis', nilai: 'GRATIS' },
  { label: 'Premium', nilai: 'PREMIUM' },
]
const formatTanggal = (t) => new Date(t).toLocaleDateString('id-ID', { dateStyle: 'medium' })
</script>

<template>
  <AdminLayout>
    <PageCard judul="Pengguna" deskripsi="Daftar pengguna terdaftar beserta jenis akunnya">
      <div v-if="data" class="grid grid-cols-3 gap-3 sm:gap-4">
        <div class="rounded-xl border border-border p-3 sm:p-4">
          <p class="text-xs text-text-muted sm:text-sm">Total pengguna</p>
          <p class="text-xl font-bold sm:text-2xl">{{ data.total }}</p>
        </div>
        <div class="rounded-xl border border-border p-3 sm:p-4">
          <p class="text-xs text-text-muted sm:text-sm">Premium</p>
          <p class="text-xl font-bold sm:text-2xl">{{ data.totalPremium }}</p>
        </div>
        <div class="rounded-xl border border-border p-3 sm:p-4">
          <p class="text-xs text-text-muted sm:text-sm">Persentase premium</p>
          <p class="text-xl font-bold sm:text-2xl">{{ data.total ? Math.round((data.totalPremium / data.total) * 100) : 0 }}%</p>
        </div>
      </div>

      <div class="mt-5 flex w-full max-w-md rounded-lg border border-border bg-bg p-1">
        <button v-for="p in pilihanFilter" :key="p.nilai" type="button" :aria-pressed="filter === p.nilai"
          :class="['min-h-11 flex-1 rounded-md font-semibold', filter === p.nilai ? 'bg-primary text-white' : 'text-text hover:bg-white']"
          @click="pilihFilter(p.nilai)">{{ p.label }}</button>
      </div>

      <div class="mt-5">
        <EmptyState v-if="pesanError" ekspresi="bingung" judul="Daftar pengguna gagal dimuat" :pesan="pesanError" />
        <p v-else-if="memuat" class="text-text-muted">Memuat daftar pengguna...</p>
        <EmptyState v-else-if="data.pengguna.length === 0" judul="Belum ada pengguna" pesan="Belum ada pengguna pada kategori ini." />

        <!-- Tabel bisa digeser ke samping di HP -->
        <div v-else class="overflow-x-auto rounded-xl border border-border">
          <table class="w-full min-w-[40rem] text-left text-sm">
            <thead class="border-b border-border bg-bg text-text-muted">
              <tr>
                <th class="px-4 py-3 font-semibold sm:px-5">Nama</th>
                <th class="px-4 py-3 font-semibold sm:px-5">Email</th>
                <th class="px-4 py-3 font-semibold sm:px-5">Jenis akun</th>
                <th class="px-4 py-3 font-semibold sm:px-5">Jumlah wadah</th>
                <th class="px-4 py-3 font-semibold sm:px-5">Tanggal bergabung</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in data.pengguna" :key="p.id_pengguna" class="border-b border-border last:border-0">
                <td class="px-4 py-3 sm:px-5">{{ p.nama }}</td>
                <td class="px-4 py-3 sm:px-5">{{ p.email }}</td>
                <td class="px-4 py-3 sm:px-5">
                  <span :class="['whitespace-nowrap rounded-full px-3 py-0.5 text-xs font-semibold',
                    p.status_akun === 'PREMIUM' ? 'bg-primary text-white' : 'bg-bg text-text']">
                    {{ p.status_akun === 'PREMIUM' ? `Premium · ${p.paket === 'PEMBUDIDAYA' ? 'Pembudidaya' : 'Hobi'}` : 'Gratis' }}
                  </span>
                </td>
                <td class="px-4 py-3 sm:px-5">{{ p.jumlah_wadah }}</td>
                <td class="px-4 py-3 sm:px-5">{{ formatTanggal(p.tanggal_daftar) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </PageCard>
  </AdminLayout>
</template>
