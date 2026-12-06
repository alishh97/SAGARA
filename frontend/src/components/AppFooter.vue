<script setup>
// Footer: satu baris copyright rata tengah. Posisinya selalu di bawah layar diatur oleh layout
// (kolom flex setinggi layar dengan isi halaman flex-1), bukan oleh footer ini.
const tahun = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-border bg-white px-4 py-4 text-center text-sm text-text-muted">
    <p>
      <i class="fa-solid fa-water mr-1 text-secondary" aria-hidden="true"></i>
      © {{ tahun }} SAGARA · Alisha Zalfa Safitri
    </p>
  </footer>
</template>
