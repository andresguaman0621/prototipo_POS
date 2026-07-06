<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppSidebar from './AppSidebar.vue'
import BrandLogo from './BrandLogo.vue'
import Icon from '@/components/icons/Icon.vue'

const sidebarOpen = ref(false)
const route = useRoute()
watch(
  () => route.fullPath,
  () => (sidebarOpen.value = false),
)
</script>

<template>
  <div class="shell">
    <!-- Barra superior solo visible en tablet/móvil -->
    <header class="shell__topbar">
      <button class="shell__menubtn" aria-label="Abrir menú" @click="sidebarOpen = true">
        <Icon name="menu" :size="20" />
      </button>
      <BrandLogo size="sm" />
    </header>

    <div v-if="sidebarOpen" class="shell__backdrop" @click="sidebarOpen = false" />

    <AppSidebar :open="sidebarOpen" @navigate="sidebarOpen = false" />

    <main class="shell__main">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<style scoped>
.shell {
  display: flex;
  min-height: 100vh;
  background: var(--bg);
}
.shell__main {
  flex: 1;
  min-width: 0;
  padding: 26px 30px 40px;
}
.shell__topbar {
  display: none;
}
.shell__backdrop {
  display: none;
}

@media (max-width: 900px) {
  .shell {
    flex-direction: column;
  }
  .shell__topbar {
    display: flex;
    align-items: center;
    gap: 14px;
    height: var(--header-h);
    padding: 0 18px;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    position: sticky;
    top: 0;
    z-index: 150;
    flex-shrink: 0;
  }
  .shell__menubtn {
    display: inline-flex;
    color: var(--text);
    padding: 6px;
    border-radius: var(--radius-sm);
  }
  .shell__menubtn:hover {
    background: var(--surface-2);
  }
  .shell__backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(20, 30, 26, 0.42);
    z-index: 200;
  }
  .shell__main {
    padding: 20px 16px 32px;
  }
}
</style>
