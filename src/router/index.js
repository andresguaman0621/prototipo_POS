import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true },
  },
  {
    path: '/pos',
    name: 'pos',
    component: () => import('@/views/cashier/POSView.vue'),
    meta: { roles: ['cajero', 'admin'] },
  },
  {
    path: '/admin',
    component: () => import('@/components/layout/AppShell.vue'),
    meta: { roles: ['admin'] },
    children: [
      { path: '', redirect: { name: 'admin-dashboard' } },
      {
        path: 'dashboard',
        name: 'admin-dashboard',
        component: () => import('@/views/admin/DashboardView.vue'),
      },
      {
        path: 'productos',
        name: 'admin-productos',
        component: () => import('@/views/admin/ProductsView.vue'),
      },
      {
        path: 'combos',
        name: 'admin-combos',
        component: () => import('@/views/admin/CombosView.vue'),
      },
      {
        path: 'ventas',
        name: 'admin-ventas',
        component: () => import('@/views/admin/SalesHistoryView.vue'),
      },
      {
        path: 'reportes',
        name: 'admin-reportes',
        component: () => import('@/views/admin/ReportsView.vue'),
      },
      {
        path: 'caja',
        name: 'admin-caja',
        component: () => import('@/views/admin/CashRegisterView.vue'),
      },
      {
        path: 'usuarios',
        name: 'admin-usuarios',
        component: () => import('@/views/admin/UsersView.vue'),
      },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/login' },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

// Guard por rol
router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.public) {
    // Si ya está logueado y va al login, mándalo a su home
    if (auth.isAuthenticated && to.name === 'login') {
      return { path: auth.homeRoute }
    }
    return true
  }

  if (!auth.isAuthenticated) {
    return { name: 'login' }
  }

  const allowed = to.meta.roles
  if (allowed && !allowed.includes(auth.role)) {
    return { path: auth.homeRoute }
  }

  return true
})

export default router
