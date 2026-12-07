import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import BerandaView from '@/views/BerandaView.vue'
import LoginView from '@/views/LoginView.vue'
import RegistrasiView from '@/views/RegistrasiView.vue'
import LupaKataSandiView from '@/views/LupaKataSandiView.vue'
import ResetKataSandiView from '@/views/ResetKataSandiView.vue'
import DashboardView from '@/views/DashboardView.vue'
import TambahWadahView from '@/views/TambahWadahView.vue'
import DetailWadahView from '@/views/DetailWadahView.vue'
import ChatbotView from '@/views/ChatbotView.vue'
import AnalisisFotoView from '@/views/AnalisisFotoView.vue'
import RiwayatView from '@/views/RiwayatView.vue'
import RiwayatDetailView from '@/views/RiwayatDetailView.vue'
import ProfilView from '@/views/ProfilView.vue'
import LanggananView from '@/views/LanggananView.vue'
import AdminLoginView from '@/views/admin/AdminLoginView.vue'
import AdminStatistikView from '@/views/admin/AdminStatistikView.vue'
import AdminPenggunaView from '@/views/admin/AdminPenggunaView.vue'
import { useAdminStore } from '@/stores/admin'
import { useAjakanStore } from '@/stores/ajakan'

const router = createRouter({
  history: createWebHistory(),
  // Pindah halaman selalu mulai dari atas; link #fitur / #harga di Beranda di-scroll halus ke section-nya
  scrollBehavior(to, from, posisiTersimpan) {
    if (posisiTersimpan) return posisiTersimpan
    if (to.hash) return { el: to.hash, top: 80, behavior: 'smooth' }
    return { top: 0 }
  },
  routes: [
    // Landing page: bisa dibuka tanpa login (publik)
    { path: '/', component: BerandaView, meta: { publik: true } },
    { path: '/login', component: LoginView, meta: { tamu: true } },
    { path: '/registrasi', component: RegistrasiView, meta: { tamu: true } },
    // UC-04: Reset kata sandi lewat email (tamu: tetap bisa dibuka di mode jelajah)
    { path: '/lupa-kata-sandi', component: LupaKataSandiView, meta: { tamu: true } },
    { path: '/reset-kata-sandi', component: ResetKataSandiView, meta: { tamu: true } },
    { path: '/dashboard', component: DashboardView },
    // butuhAkun: di mode tamu (mode jelajah) halaman ini tidak dibuka, diganti modal ajakan daftar
    { path: '/wadah/tambah', component: TambahWadahView, meta: { butuhAkun: true } },
    { path: '/wadah/:id', component: DetailWadahView, meta: { butuhAkun: true } },
    { path: '/wadah/:id/edit', component: TambahWadahView, meta: { butuhAkun: true } },
    { path: '/chatbot', component: ChatbotView },
    { path: '/analisis-foto', component: AnalisisFotoView },
    { path: '/riwayat', component: RiwayatView },
    { path: '/riwayat/:idWadah', component: RiwayatDetailView, meta: { butuhAkun: true } },
    { path: '/profil', component: ProfilView, meta: { butuhAkun: true } },
    { path: '/langganan', component: LanggananView },
    // Panel admin (view-only)
    { path: '/admin/login', component: AdminLoginView, meta: { tamu: true, admin: true } },
    { path: '/admin', redirect: '/admin/statistik' },
    { path: '/admin/statistik', component: AdminStatistikView, meta: { admin: true } },
    { path: '/admin/pengguna', component: AdminPenggunaView, meta: { admin: true } },
    // URL yang tidak dikenal diarahkan ke Beranda
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// Penjaga halaman: yang belum login hanya boleh membuka halaman tamu (login/daftar) dan Beranda,
// kecuali sedang mode tamu
router.beforeEach((to, from) => {
  // Halaman admin dijaga dengan sesi admin, terpisah dari sesi pengguna
  if (to.meta.admin) {
    const admin = useAdminStore()
    if (!to.meta.tamu && !admin.sudahLogin) return '/admin/login'
    if (to.meta.tamu && admin.sudahLogin) return '/admin/statistik'
    return
  }
  // Halaman publik (Beranda) boleh dibuka siapa saja
  if (to.meta.publik) return
  const auth = useAuthStore()
  // Yang sudah login tidak perlu membuka halaman login/registrasi lagi
  if (to.meta.tamu && auth.sudahLogin) return '/dashboard'
  if (to.meta.tamu || auth.sudahLogin) return
  // Mode tamu: halaman pengguna boleh dibuka tanpa data, kecuali yang butuh akun
  if (auth.modeTamu) {
    if (!to.meta.butuhAkun) return
    useAjakanStore().buka()
    // Dari klik di dalam aplikasi: batalkan pindah halaman. Dari URL langsung: buka Dashboard.
    return from.matched.length ? false : '/dashboard'
  }
  return '/login'
})

export default router