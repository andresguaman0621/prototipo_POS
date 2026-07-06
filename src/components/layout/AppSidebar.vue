<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import BrandLogo from './BrandLogo.vue'
import Icon from '@/components/icons/Icon.vue'

defineProps({
  open: { type: Boolean, default: false },
})
const emit = defineEmits(['navigate'])

const auth = useAuthStore()
const router = useRouter()

const nav = [
  { to: '/admin/dashboard', label: 'Panel', icon: 'dashboard' },
  { to: '/admin/productos', label: 'Productos', icon: 'plate' },
  { to: '/admin/combos', label: 'Combos', icon: 'combo' },
  { to: '/admin/ventas', label: 'Historial de ventas', icon: 'receipt' },
  { to: '/admin/reportes', label: 'Reportes', icon: 'chart' },
  { to: '/admin/caja', label: 'Caja', icon: 'register' },
  { to: '/admin/usuarios', label: 'Usuarios', icon: 'users' },
]

function irPOS() {
  emit('navigate')
  router.push('/pos')
}
function salir() {
  emit('navigate')
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <aside class="sidebar" :class="{ 'sidebar--open': open }">
    <div class="sidebar__brand">
      <BrandLogo size="sm" />
      <button class="sidebar__close" aria-label="Cerrar menú" @click="emit('navigate')">
        <Icon name="close" :size="18" />
      </button>
    </div>

    <nav class="sidebar__nav">
      <RouterLink
        v-for="item in nav"
        :key="item.to"
        :to="item.to"
        class="navlink"
        active-class="navlink--active"
        @click="emit('navigate')"
      >
        <span class="navlink__icon"><Icon :name="item.icon" :size="18" /></span>
        <span>{{ item.label }}</span>
      </RouterLink>
    </nav>

    <div class="sidebar__foot">
      <button class="navlink navlink--muted" @click="irPOS">
        <span class="navlink__icon"><Icon name="cart" :size="18" /></span>
        <span>Ir al POS (cajero)</span>
      </button>
      <div class="userbox">
        <div class="userbox__avatar">{{ auth.nombre.charAt(0) }}</div>
        <div class="userbox__info">
          <strong>{{ auth.nombre }}</strong>
          <span>{{ auth.puesto }}</span>
        </div>
        <button class="userbox__logout" title="Cerrar sesión" @click="salir">
          <Icon name="logout" :size="16" />
        </button>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: var(--sidebar-w);
  flex-shrink: 0;
  background: var(--surface);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  height: 100vh;
  position: sticky;
  top: 0;
}
.sidebar__close {
  display: none;
  color: var(--text-muted);
  padding: 6px;
  border-radius: var(--radius-sm);
}
.sidebar__close:hover {
  background: var(--surface-2);
}
.sidebar__brand {
  padding: 18px 18px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.sidebar__nav {
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}
.navlink {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 12px;
  border-radius: var(--radius-sm);
  color: var(--text-muted);
  font-weight: 600;
  font-size: 0.92rem;
  width: 100%;
  transition: background 0.15s, color 0.15s;
}
.navlink:hover {
  background: var(--surface-2);
  color: var(--text);
}
.navlink--active {
  background: var(--brand-primary-soft);
  color: var(--brand-primary-dark);
}
.navlink__icon {
  width: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.navlink--muted {
  color: var(--text-soft);
}
.sidebar__foot {
  padding: 12px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.userbox {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
}
.userbox__avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--brand-accent);
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 800;
}
.userbox__info {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
  flex: 1;
  min-width: 0;
}
.userbox__info strong {
  font-size: 0.85rem;
}
.userbox__info span {
  font-size: 0.72rem;
  color: var(--text-muted);
}
.userbox__logout {
  color: var(--text-muted);
  font-size: 1.2rem;
  padding: 4px 8px;
  border-radius: var(--radius-sm);
}
.userbox__logout:hover {
  background: var(--danger-soft);
  color: var(--danger);
}

@media (max-width: 900px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 210;
    width: min(var(--sidebar-w), 82vw);
    box-shadow: var(--shadow-lg);
    transform: translateX(-100%);
    transition: transform 0.22s ease;
  }
  .sidebar--open {
    transform: translateX(0);
  }
  .sidebar__close {
    display: inline-flex;
  }
}
</style>
