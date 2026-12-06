<script setup>
// Kerangka halaman pengguna: sidebar (desktop/tablet), header + nav bawah (HP), isi, dan footer
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useWadahStore } from '@/stores/wadah'
import SidebarNav from './SidebarNav.vue'
import AppHeader from './AppHeader.vue'
import BottomNav from './BottomNav.vue'
import AppFooter from './AppFooter.vue'
import TamuBanner from './TamuBanner.vue'
import AjakLoginDialog from './AjakLoginDialog.vue'
import { useAjakanStore } from '@/stores/ajakan'

const auth = useAuthStore()
const wadahStore = useWadahStore()
const router = useRouter()
const ajakan = useAjakanStore()

// UC-03: Logout
function keluar() {
  auth.logout()
  // Data wadah akun sebelumnya dikosongkan agar tidak terlihat oleh akun berikutnya
  wadahStore.daftar = []
  wadahStore.idWadahAktif = null
  router.push('/login')
}
</script>

<template>
  <div class="md:flex">
    <a href="#isi" class="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
      Lewati ke isi halaman
    </a>
    <SidebarNav :nama-pengguna="auth.pengguna?.nama" :tamu="auth.modeTamu" @keluar="keluar" />

    <!-- Kolom isi setinggi layar: header, main (flex-1, mengisi sisa tinggi), lalu footer.
         Karena main mengisi sisa ruang, footer selalu menempel di bawah walau isi halaman pendek.
         Di HP ada ruang bawah setinggi nav bawah (4rem) supaya footer tidak tertutup. -->
    <div class="flex min-h-dvh min-w-0 flex-1 flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <AppHeader :tamu="auth.modeTamu" :nama-pengguna="auth.pengguna?.nama" @keluar="keluar" />
      <main id="isi" class="mx-auto w-full max-w-[100rem] flex-1 px-4 py-5 sm:px-6 md:px-8 md:py-8">
        <TamuBanner v-if="auth.modeTamu && !auth.bannerDitutup" />
        <slot />
      </main>
      <AppFooter />
    </div>

    <BottomNav />
    <AjakLoginDialog v-if="ajakan.terbuka" />
  </div>
</template>
