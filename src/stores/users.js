import { defineStore } from 'pinia'

const STORAGE_KEY = 'pos_users'

const SEED_USUARIOS = [
  {
    id: 'u1',
    nombre: 'Andrea Torres',
    usuario: 'admin',
    clave: 'admin123',
    rol: 'admin',
    activo: true,
  },
  {
    id: 'u2',
    nombre: 'María López',
    usuario: 'cajero',
    clave: 'cajero123',
    rol: 'cajero',
    activo: true,
  },
]

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (Array.isArray(raw) && raw.length) return raw
  } catch {
    /* noop */
  }
  return JSON.parse(JSON.stringify(SEED_USUARIOS))
}

export const useUsersStore = defineStore('users', {
  state: () => ({
    usuarios: load(),
  }),
  getters: {
    activos: (s) => s.usuarios.filter((u) => u.activo),
    admins: (s) => s.usuarios.filter((u) => u.rol === 'admin'),
    adminsActivos: (s) => s.usuarios.filter((u) => u.rol === 'admin' && u.activo),
    byId: (s) => (id) => s.usuarios.find((u) => u.id === id),
  },
  actions: {
    persist() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.usuarios))
    },
    _id() {
      return 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1000)
    },

    authenticate(usuario, clave) {
      const found = this.usuarios.find(
        (u) => u.usuario === usuario.trim() && u.clave === clave && u.activo,
      )
      return found || null
    },

    existeUsuario(usuario, excluirId = null) {
      return this.usuarios.some((u) => u.usuario === usuario && u.id !== excluirId)
    },

    crear(data) {
      if (this.existeUsuario(data.usuario)) {
        return { ok: false, error: 'Ya existe un usuario con ese nombre de usuario.' }
      }
      this.usuarios.push({ id: this._id(), activo: true, ...data })
      this.persist()
      return { ok: true }
    },

    actualizar(id, data) {
      const u = this.usuarios.find((x) => x.id === id)
      if (!u) return { ok: false, error: 'Usuario no encontrado.' }
      if (data.usuario && this.existeUsuario(data.usuario, id)) {
        return { ok: false, error: 'Ya existe un usuario con ese nombre de usuario.' }
      }
      // No permitir dejar el sistema sin administradores activos
      if (u.rol === 'admin' && (data.rol === 'cajero' || data.activo === false)) {
        const otrosAdmins = this.adminsActivos.filter((a) => a.id !== id)
        if (otrosAdmins.length === 0) {
          return { ok: false, error: 'Debe existir al menos un administrador activo.' }
        }
      }
      Object.assign(u, data)
      this.persist()
      return { ok: true }
    },

    toggleActivo(id) {
      const u = this.usuarios.find((x) => x.id === id)
      if (!u) return { ok: false, error: 'Usuario no encontrado.' }
      if (u.activo && u.rol === 'admin') {
        const otrosAdmins = this.adminsActivos.filter((a) => a.id !== id)
        if (otrosAdmins.length === 0) {
          return { ok: false, error: 'Debe existir al menos un administrador activo.' }
        }
      }
      u.activo = !u.activo
      this.persist()
      return { ok: true }
    },

    eliminar(id) {
      const u = this.usuarios.find((x) => x.id === id)
      if (!u) return { ok: false, error: 'Usuario no encontrado.' }
      if (u.rol === 'admin') {
        const otrosAdmins = this.adminsActivos.filter((a) => a.id !== id)
        if (otrosAdmins.length === 0) {
          return { ok: false, error: 'Debe existir al menos un administrador activo.' }
        }
      }
      this.usuarios = this.usuarios.filter((x) => x.id !== id)
      this.persist()
      return { ok: true }
    },

    resetFabrica() {
      this.usuarios = JSON.parse(JSON.stringify(SEED_USUARIOS))
      this.persist()
    },
  },
})
