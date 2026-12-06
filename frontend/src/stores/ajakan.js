import { defineStore } from 'pinia'
import { ref } from 'vue'

// Modal ajakan daftar/masuk untuk mode jelajah (mode tamu).
// Bisa dibuka dari halaman mana pun (atau dari router guard) dengan ajakan.buka().
export const useAjakanStore = defineStore('ajakan', () => {
  const terbuka = ref(false)

  function buka() {
    terbuka.value = true
  }
  function tutup() {
    terbuka.value = false
  }

  return { terbuka, buka, tutup }
})
