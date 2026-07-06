import { defineStore } from 'pinia'
import { PRODUCTOS_SEED, COMBOS_SEED, CATEGORIAS } from '@/data/seed'

const STORAGE_KEY = 'pos_catalog'

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (raw && raw.productos && raw.combos) return raw
  } catch {
    /* noop */
  }
  return null
}

function fresh() {
  return {
    productos: JSON.parse(JSON.stringify(PRODUCTOS_SEED)),
    combos: JSON.parse(JSON.stringify(COMBOS_SEED)),
  }
}

export const useCatalogStore = defineStore('catalog', {
  state: () => {
    const data = load() || fresh()
    return { productos: data.productos, combos: data.combos, categorias: CATEGORIAS }
  },
  getters: {
    productosActivos: (s) => s.productos.filter((p) => p.activo),
    combosActivos: (s) => s.combos.filter((c) => c.activo),
    productoById: (s) => (id) => s.productos.find((p) => p.id === id),
    // Precio sumado de los productos que componen un combo (para calcular ahorro)
    precioIndividualCombo: (s) => (combo) =>
      combo.items.reduce((sum, id) => {
        const p = s.productos.find((x) => x.id === id)
        return sum + (p ? p.precio : 0)
      }, 0),
  },
  actions: {
    persist() {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ productos: this.productos, combos: this.combos }),
      )
    },
    _id(prefix) {
      return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1000)
    },

    // ---- Productos ----
    crearProducto(data) {
      this.productos.push({ id: this._id('p'), activo: true, ...data })
      this.persist()
    },
    actualizarProducto(id, data) {
      const p = this.productos.find((x) => x.id === id)
      if (p) Object.assign(p, data)
      this.persist()
    },
    toggleProducto(id) {
      const p = this.productos.find((x) => x.id === id)
      if (p) p.activo = !p.activo
      this.persist()
    },
    eliminarProducto(id) {
      this.productos = this.productos.filter((x) => x.id !== id)
      // Quitar el producto de cualquier combo que lo use
      this.combos.forEach((c) => {
        c.items = c.items.filter((pid) => pid !== id)
      })
      this.persist()
    },

    // ---- Combos ----
    crearCombo(data) {
      this.combos.push({ id: this._id('c'), activo: true, icon: 'combo', color: '#e6f4ec', ...data })
      this.persist()
    },
    actualizarCombo(id, data) {
      const c = this.combos.find((x) => x.id === id)
      if (c) Object.assign(c, data)
      this.persist()
    },
    toggleCombo(id) {
      const c = this.combos.find((x) => x.id === id)
      if (c) c.activo = !c.activo
      this.persist()
    },
    eliminarCombo(id) {
      this.combos = this.combos.filter((x) => x.id !== id)
      this.persist()
    },

    resetFabrica() {
      const data = fresh()
      this.productos = data.productos
      this.combos = data.combos
      this.persist()
    },
  },
})
