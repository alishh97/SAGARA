// Daftar menu pengguna, dipakai bersama oleh SidebarNav (desktop) dan BottomNav (HP).
// Profil tidak ada di sini: aksesnya lewat nama pengguna di sidebar dan ikon profil di header HP.
export const MENU = [
  // Sementara ke '/' karena route /dashboard belum ada di IPPL
  { label: 'Wadah', to: '/', ikon: 'fa-solid fa-fish' },
  { label: 'Chatbot', to: '/chatbot', ikon: 'fa-solid fa-comments' },
  { label: 'Analisis Foto', to: '/analisis-foto', ikon: 'fa-solid fa-camera' },
  { label: 'Riwayat', to: '/riwayat', ikon: 'fa-solid fa-clock-rotate-left' },
  { label: 'Langganan', to: '/langganan', ikon: 'fa-solid fa-crown' },
]
