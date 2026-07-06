import { defineStore } from 'pinia'
import { useSalesStore, resumir } from './sales'

const STORAGE_KEY = 'pos_caja'

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (raw && typeof raw === 'object') return raw
  } catch {
    /* noop */
  }
  return { estado: 'cerrada', actual: null, historial: [] }
}

export const useCajaStore = defineStore('caja', {
  state: () => {
    const data = load()
    return {
      estado: data.estado || 'cerrada',
      actual: data.actual || null,
      historial: data.historial || [],
    }
  },
  getters: {
    abierta: (s) => s.estado === 'abierta',

    // Ventas registradas desde que se abrió la caja hasta ahora
    ventasDelTurno: (s) => {
      if (!s.actual) return []
      const sales = useSalesStore()
      return sales.ventasEnRango(new Date(s.actual.abiertaEn), new Date())
    },

    resumenTurno(s) {
      return resumir(this.ventasDelTurno)
    },

    // Efectivo que debería haber físicamente en caja: monto inicial + ventas en efectivo del turno
    efectivoEsperado(s) {
      if (!s.actual) return 0
      return +(s.actual.montoInicial + this.resumenTurno.efectivo).toFixed(2)
    },

    historialOrdenado: (s) => [...s.historial].sort((a, b) => new Date(b.cerradaEn) - new Date(a.cerradaEn)),
  },
  actions: {
    persist() {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ estado: this.estado, actual: this.actual, historial: this.historial }),
      )
    },
    _id() {
      return 'CZ' + Date.now().toString(36).toUpperCase()
    },

    abrir(montoInicial, usuario) {
      this.actual = {
        montoInicial: +Number(montoInicial).toFixed(2),
        abiertaEn: new Date().toISOString(),
        abiertoPorId: usuario.id,
        abiertoPorNombre: usuario.nombre,
      }
      this.estado = 'abierta'
      this.persist()
    },

    cerrar({ efectivoContado, transferenciaContado, notas }, usuario) {
      if (!this.actual) return null
      const resumen = this.resumenTurno
      const efectivoEsperado = this.efectivoEsperado
      const transferenciaEsperada = resumen.transferencia
      const cierre = {
        id: this._id(),
        abiertaEn: this.actual.abiertaEn,
        cerradaEn: new Date().toISOString(),
        abiertoPorNombre: this.actual.abiertoPorNombre,
        cerradoPorNombre: usuario.nombre,
        montoInicial: this.actual.montoInicial,
        numVentas: resumen.numVentas,
        totalVentas: resumen.total,
        efectivoEsperado,
        efectivoContado: +Number(efectivoContado).toFixed(2),
        diferenciaEfectivo: +(Number(efectivoContado) - efectivoEsperado).toFixed(2),
        transferenciaEsperada,
        transferenciaContado: +Number(transferenciaContado).toFixed(2),
        diferenciaTransferencia: +(Number(transferenciaContado) - transferenciaEsperada).toFixed(2),
        notas: (notas || '').trim(),
      }
      this.historial.push(cierre)
      this.actual = null
      this.estado = 'cerrada'
      this.persist()
      return cierre
    },

    resetFabrica() {
      this.estado = 'cerrada'
      this.actual = null
      this.historial = []
      this.persist()
    },
  },
})
