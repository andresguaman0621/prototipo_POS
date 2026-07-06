import { defineStore } from 'pinia'
import { useUsersStore } from './users'

const STORAGE_KEY = 'pos_auth'

const PUESTO = {
  admin: 'Administrador/a',
  cajero: 'Cajero/a',
}

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: loadSession(),
  }),
  getters: {
    isAuthenticated: (s) => !!s.user,
    role: (s) => s.user?.rol || null,
    userId: (s) => s.user?.id || null,
    nombre: (s) => s.user?.nombre || '',
    puesto: (s) => PUESTO[s.user?.rol] || '',
    homeRoute: (s) => (s.user?.rol === 'admin' ? '/admin/dashboard' : '/pos'),
  },
  actions: {
    login(usuario, clave) {
      const users = useUsersStore()
      const found = users.authenticate(usuario, clave)
      if (!found) {
        return { ok: false, error: 'Usuario o contraseña incorrectos.' }
      }
      this.user = {
        id: found.id,
        rol: found.rol,
        usuario: found.usuario,
        nombre: found.nombre,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.user))
      return { ok: true, homeRoute: this.homeRoute }
    },
    logout() {
      this.user = null
      localStorage.removeItem(STORAGE_KEY)
    },
  },
})
