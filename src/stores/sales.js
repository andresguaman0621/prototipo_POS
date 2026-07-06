import { defineStore } from 'pinia'
import { generarVentasSeed } from '@/data/seed'

const STORAGE_KEY = 'pos_sales'

function loadVentas() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (Array.isArray(raw)) return raw
  } catch {
    /* noop */
  }
  return generarVentasSeed()
}

function sameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export const useSalesStore = defineStore('sales', {
  state: () => ({
    // Carrito activo del cajero
    cart: [], // { key, tipo, id, nombre, icon, precio, cantidad }
    // Historial de ventas
    ventas: loadVentas(),
    // Última venta confirmada (para mostrar recibo)
    ultimaVenta: null,
  }),
  getters: {
    cartCount: (s) => s.cart.reduce((n, l) => n + l.cantidad, 0),
    cartTotal: (s) => +s.cart.reduce((n, l) => n + l.precio * l.cantidad, 0).toFixed(2),
    cartEmpty: (s) => s.cart.length === 0,

    // Ventas ordenadas (más recientes primero)
    ventasOrdenadas: (s) =>
      [...s.ventas].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)),

    // Ventas dentro de un rango [desde, hasta] (Date)
    ventasEnRango: (s) => (desde, hasta) =>
      s.ventas.filter((v) => {
        const f = new Date(v.fecha)
        return f >= desde && f <= hasta
      }),

    // Resumen del día de hoy (para dashboard)
    resumenHoy(s) {
      const hoy = new Date()
      const ventasHoy = s.ventas.filter((v) => sameDay(new Date(v.fecha), hoy))
      return resumir(ventasHoy)
    },
  },
  actions: {
    persist() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.ventas))
    },

    // ---- Carrito ----
    addToCart(tipo, item) {
      const key = tipo + ':' + item.id
      const linea = this.cart.find((l) => l.key === key)
      if (linea) {
        linea.cantidad++
      } else {
        this.cart.push({
          key,
          tipo,
          id: item.id,
          nombre: item.nombre,
          icon: item.icon,
          imagen: item.imagen,
          color: item.color,
          precio: item.precio,
          cantidad: 1,
        })
      }
    },
    setCantidad(key, cantidad) {
      const linea = this.cart.find((l) => l.key === key)
      if (!linea) return
      linea.cantidad = cantidad
      if (linea.cantidad <= 0) this.removeFromCart(key)
    },
    incLinea(key) {
      const l = this.cart.find((x) => x.key === key)
      if (l) l.cantidad++
    },
    decLinea(key) {
      const l = this.cart.find((x) => x.key === key)
      if (l) this.setCantidad(key, l.cantidad - 1)
    },
    removeFromCart(key) {
      this.cart = this.cart.filter((l) => l.key !== key)
    },
    clearCart() {
      this.cart = []
    },

    // ---- Registrar venta ----
    confirmarVenta({ metodo, recibido }) {
      const total = this.cartTotal
      const rec = metodo === 'efectivo' ? recibido : total
      const venta = {
        id: 'V' + Date.now().toString(36).toUpperCase(),
        fecha: new Date().toISOString(),
        items: this.cart.map((l) => ({
          tipo: l.tipo,
          id: l.id,
          nombre: l.nombre,
          icon: l.icon,
          imagen: l.imagen,
          precio: l.precio,
          cantidad: l.cantidad,
          subtotal: +(l.precio * l.cantidad).toFixed(2),
        })),
        total,
        metodo,
        recibido: +rec.toFixed(2),
        cambio: +(rec - total).toFixed(2),
        cajero: this.cajeroActual(),
      }
      this.ventas.push(venta)
      this.persist()
      this.ultimaVenta = venta
      this.clearCart()
      return venta
    },
    cajeroActual() {
      try {
        return JSON.parse(localStorage.getItem('pos_auth'))?.nombre || 'Cajero'
      } catch {
        return 'Cajero'
      }
    },

    resetFabrica() {
      this.ventas = generarVentasSeed()
      this.cart = []
      this.ultimaVenta = null
      this.persist()
    },
  },
})

// ---- Utilidad de agregación reutilizada por dashboard y reportes ----
export function resumir(ventas) {
  const total = ventas.reduce((n, v) => n + v.total, 0)
  const efectivo = ventas.filter((v) => v.metodo === 'efectivo').reduce((n, v) => n + v.total, 0)
  const transferencia = ventas
    .filter((v) => v.metodo === 'transferencia')
    .reduce((n, v) => n + v.total, 0)
  const numVentas = ventas.length
  return {
    total: +total.toFixed(2),
    numVentas,
    promedioPorVenta: numVentas ? +(total / numVentas).toFixed(2) : 0,
    efectivo: +efectivo.toFixed(2),
    transferencia: +transferencia.toFixed(2),
    pctEfectivo: total ? Math.round((efectivo / total) * 100) : 0,
    pctTransferencia: total ? Math.round((transferencia / total) * 100) : 0,
  }
}

// Ranking de productos/combos más vendidos
export function topVendidos(ventas, limit = 5) {
  const map = new Map()
  for (const v of ventas) {
    for (const it of v.items) {
      const k = it.tipo + ':' + it.id
      const prev = map.get(k) || { nombre: it.nombre, icon: it.icon, imagen: it.imagen, tipo: it.tipo, cantidad: 0, ingreso: 0 }
      prev.cantidad += it.cantidad
      prev.ingreso += it.subtotal
      map.set(k, prev)
    }
  }
  return [...map.values()]
    .map((x) => ({ ...x, ingreso: +x.ingreso.toFixed(2) }))
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, limit)
}
