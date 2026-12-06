import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token'))
  const pengguna = ref(JSON.parse(localStorage.getItem('pengguna') || 'null'))
  const sudahLogin = computed(() => !!token.value)
  // Mode tamu: melihat-lihat aplikasi tanpa login dan tanpa data.
  // Disimpan di sessionStorage, jadi berakhir sendiri saat tab/browser ditutup.
  // Tidak boleh aktif bersamaan dengan login (misalnya login di tab lain lalu tab ini di-refresh)
  const modeTamu = ref(!token.value && sessionStorage.getItem('sagaraTamu') === '1')
  if (token.value && sessionStorage.getItem('sagaraTamu')) sessionStorage.removeItem('sagaraTamu')
  // Banner ajakan Sagi bisa ditutup; tetap tersembunyi sampai sesi (tab) berakhir
  const bannerDitutup = ref(sessionStorage.getItem('sagaraBannerDitutup') === '1')

  function mulaiTamu() {
    modeTamu.value = true
    sessionStorage.setItem('sagaraTamu', '1')
  }
  function akhiriTamu() {
    modeTamu.value = false
    sessionStorage.removeItem('sagaraTamu')
  }
  function tutupBanner() {
    bannerDitutup.value = true
    sessionStorage.setItem('sagaraBannerDitutup', '1')
  }

  // UC-01: Registrasi Akun
  async function registrasi(nama, email, kataSandi) {
    return api.post('/auth/register', { nama, email, kataSandi })
  }

  // UC-02: Login, token disimpan di sisi klien
  async function login(email, kataSandi) {
    const data = await api.post('/auth/login', { email, kataSandi })
    token.value = data.token
    pengguna.value = data.pengguna
    localStorage.setItem('token', data.token)
    localStorage.setItem('pengguna', JSON.stringify(data.pengguna))
    akhiriTamu() // tamu yang login: mode tamu berakhir
  }

  // UC-03: Logout, token dihapus dari sisi klien
  function logout() {
    token.value = null
    pengguna.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('pengguna')
    localStorage.removeItem('idWadahAktif')
    akhiriTamu()
  }

  // UC-19: setelah data akun diubah, perbarui nama/email yang tampil di aplikasi
  function perbaruiPengguna(dataBaru) {
    pengguna.value = dataBaru
    localStorage.setItem('pengguna', JSON.stringify(dataBaru))
  }

  return { token, pengguna, sudahLogin, modeTamu, bannerDitutup, mulaiTamu, akhiriTamu, tutupBanner, registrasi, login, logout, perbaruiPengguna }
})