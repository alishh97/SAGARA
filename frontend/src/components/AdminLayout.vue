<script setup>
import { RouterLink, useRouter } from 'vue-router'
import { useAdminStore } from '@/stores/admin'

const adminStore = useAdminStore()
const router = useRouter()

const menu = [
  { label: 'Statistik', to: '/admin/statistik' },
  { label: 'Pengguna', to: '/admin/pengguna' },
]

// UC-21: Logout Admin
function keluar() {
  adminStore.logout()
  router.push('/admin/login')
}
</script>

<template>
  <div class="min-h-dvh md:flex">
    <aside class="sticky top-0 hidden h-screen w-56 shrink-0 flex-col border-r border-border bg-white p-5 md:flex">
      <p class="text-2xl font-bold text-primary">SAGARA</p>
      <p class="mb-8 text-sm text-text-muted">Panel Admin</p>
      <nav aria-label="Menu admin" class="flex flex-col gap-1">
        <RouterLink v-for="m in menu" :key="m.to" :to="m.to"
          class="rounded-lg px-4 py-2.5 text-text-muted hover:bg-bg"
          exact-active-class="!bg-primary-light font-semibold !text-text">
          {{ m.label }}
        </RouterLink>
      </nav>
      <div class="mt-auto border-t border-border pt-4">
        <p class="px-4 py-2 text-sm text-text-muted">{{ adminStore.admin?.email }}</p>
        <button type="button" class="min-h-11 w-full rounded-lg px-4 py-2.5 text-left text-text-muted hover:bg-bg" @click="keluar">
          Logout
        </button>
      </div>
    </aside>

    <header class="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-white px-4 py-2 md:hidden">
      <p class="text-xl font-bold text-primary">SAGARA Admin</p>
      <button type="button" class="min-h-11 rounded-lg px-3 text-sm text-text-muted hover:bg-bg" @click="keluar">Logout</button>
    </header>

    <main class="mx-auto w-full min-w-0 max-w-[100rem] flex-1 px-4 pb-24 pt-5 sm:px-6 md:px-8 md:py-8">
      <p class="mb-4 inline-block rounded-full bg-bg px-3 py-1 text-xs text-text-muted">
        Mode lihat saja: admin tidak dapat mengubah data pengguna
      </p>
      <slot />
    </main>

    <nav aria-label="Menu admin" class="fixed inset-x-0 bottom-0 z-30 grid h-16 grid-cols-2 border-t border-border bg-white md:hidden">
      <RouterLink v-for="m in menu" :key="m.to" :to="m.to"
        class="flex items-center justify-center text-sm text-text-muted" exact-active-class="font-semibold !text-primary">
        {{ m.label }}
      </RouterLink>
    </nav>
  </div>
</template>
