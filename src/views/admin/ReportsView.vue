<script setup>
import { ref, computed } from 'vue'
import { useSalesStore, resumir, topVendidos } from '@/stores/sales'
import { useCatalogStore } from '@/stores/catalog'
import { useCajaStore } from '@/stores/caja'
import { formatMoney } from '@/composables/useCurrency'
import StatCard from '@/components/ui/StatCard.vue'
import FoodThumb from '@/components/ui/FoodThumb.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import Icon from '@/components/icons/Icon.vue'

const sales = useSalesStore()
const catalog = useCatalogStore()
const caja = useCajaStore()

const periodo = ref('diario') // diario | semanal | mensual | personalizado
const desdePers = ref('')
const hastaPers = ref('')
const showReset = ref(false)

function inicioDia(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0)
}
function finDia(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59)
}

const rango = computed(() => {
  const hoy = new Date()
  if (periodo.value === 'diario') {
    return { desde: inicioDia(hoy), hasta: finDia(hoy), etiqueta: 'Hoy' }
  }
  if (periodo.value === 'semanal') {
    const d = new Date(hoy)
    d.setDate(d.getDate() - 6)
    return { desde: inicioDia(d), hasta: finDia(hoy), etiqueta: 'Últimos 7 días' }
  }
  if (periodo.value === 'mensual') {
    const d = new Date(hoy)
    d.setDate(d.getDate() - 29)
    return { desde: inicioDia(d), hasta: finDia(hoy), etiqueta: 'Últimos 30 días' }
  }
  // personalizado
  const desde = desdePers.value ? inicioDia(new Date(desdePers.value + 'T00:00')) : inicioDia(hoy)
  const hasta = hastaPers.value ? finDia(new Date(hastaPers.value + 'T00:00')) : finDia(hoy)
  return { desde, hasta, etiqueta: 'Rango personalizado' }
})

const ventas = computed(() => sales.ventasEnRango(rango.value.desde, rango.value.hasta))
const resumen = computed(() => resumir(ventas.value))
const top = computed(() => topVendidos(ventas.value, 6))

// Serie diaria para el gráfico de barras
const serie = computed(() => {
  const dias = []
  const cur = new Date(rango.value.desde)
  const fin = new Date(rango.value.hasta)
  // Limitar a 31 barras como máximo
  while (cur <= fin && dias.length < 31) {
    const ini = inicioDia(cur)
    const f = finDia(cur)
    const total = ventas.value
      .filter((v) => {
        const d = new Date(v.fecha)
        return d >= ini && d <= f
      })
      .reduce((s, v) => s + v.total, 0)
    dias.push({
      fecha: new Date(cur),
      total: +total.toFixed(2),
    })
    cur.setDate(cur.getDate() + 1)
  }
  return dias
})
const maxSerie = computed(() => Math.max(1, ...serie.value.map((d) => d.total)))

// Cierres de caja cuya fecha de cierre cae dentro del periodo seleccionado
const cierresDelPeriodo = computed(() =>
  caja.historialOrdenado.filter((c) => {
    const f = new Date(c.cerradaEn)
    return f >= rango.value.desde && f <= rango.value.hasta
  }),
)

function etiquetaBarra(d) {
  if (serie.value.length <= 1) return d.fecha.toLocaleDateString('es-EC', { day: '2-digit', month: 'short' })
  if (serie.value.length <= 7) return d.fecha.toLocaleDateString('es-EC', { weekday: 'short' })
  return String(d.fecha.getDate())
}

function resetDemo() {
  sales.resetFabrica()
  catalog.resetFabrica()
  showReset.value = false
}
</script>

<template>
  <div>
    <header class="page-head">
      <div>
        <h1 class="section-title">Reportes</h1>
        <p class="section-sub">Ventas, cuadre de caja y productos destacados por periodo.</p>
      </div>
      <BaseButton variant="ghost" size="sm" @click="showReset = true">
        <Icon name="refresh" :size="15" /> Restaurar datos demo
      </BaseButton>
    </header>

    <!-- Selector de periodo -->
    <div class="periodbar card">
      <div class="segmented">
        <button :class="{ on: periodo === 'diario' }" @click="periodo = 'diario'">Diario</button>
        <button :class="{ on: periodo === 'semanal' }" @click="periodo = 'semanal'">Semanal</button>
        <button :class="{ on: periodo === 'mensual' }" @click="periodo = 'mensual'">Mensual</button>
        <button :class="{ on: periodo === 'personalizado' }" @click="periodo = 'personalizado'">Personalizado</button>
      </div>
      <div v-if="periodo === 'personalizado'" class="rangepick">
        <input class="input" type="date" v-model="desdePers" />
        <span>→</span>
        <input class="input" type="date" v-model="hastaPers" />
      </div>
      <span v-else class="periodbar__label">{{ rango.etiqueta }}</span>
    </div>

    <!-- KPIs -->
    <div class="stats">
      <StatCard label="Total vendido" :value="formatMoney(resumen.total)" icon="cash" tone="primary" />
      <StatCard label="N.º de ventas" :value="resumen.numVentas" icon="receipt" tone="accent" />
      <StatCard label="Promedio por venta" :value="formatMoney(resumen.promedioPorVenta)" icon="chart" tone="info" />
    </div>

    <div class="grid">
      <!-- Gráfico de ventas -->
      <section class="card panel chartpanel">
        <div class="panel__head">
          <h2>Ventas por día</h2>
          <span class="section-sub">{{ rango.etiqueta }}</span>
        </div>
        <div v-if="serie.length" class="chart">
          <div v-for="(d, i) in serie" :key="i" class="bar">
            <div class="bar__track">
              <div
                class="bar__fill"
                :style="{ height: (d.total / maxSerie) * 100 + '%' }"
                :title="formatMoney(d.total)"
              >
                <span v-if="d.total > 0" class="bar__val">{{ Math.round(d.total) }}</span>
              </div>
            </div>
            <span class="bar__lbl">{{ etiquetaBarra(d) }}</span>
          </div>
        </div>
        <div v-else class="empty">Sin datos en el periodo.</div>
      </section>

      <!-- Cuadre de caja -->
      <section class="card panel">
        <div class="panel__head">
          <h2>Cuadre de caja</h2>
          <span class="section-sub">Estimado del periodo, por método de pago</span>
        </div>
        <p class="cuadre__note">
          Este cálculo es un estimado agregado por periodo. Para el arqueo real por turno
          (efectivo/transferencia contado vs. esperado), usa
          <RouterLink to="/admin/caja">Caja</RouterLink>.
        </p>
        <div class="cuadre">
          <div class="cuadre__row cuadre__row--cash">
            <div class="cuadre__ic"><Icon name="cash" :size="22" /></div>
            <div class="cuadre__info">
              <span>Efectivo esperado</span>
              <small>{{ resumen.pctEfectivo }}% de las ventas</small>
            </div>
            <strong>{{ formatMoney(resumen.efectivo) }}</strong>
          </div>
          <div class="cuadre__row cuadre__row--transfer">
            <div class="cuadre__ic"><Icon name="bank" :size="22" /></div>
            <div class="cuadre__info">
              <span>Transferencias</span>
              <small>{{ resumen.pctTransferencia }}% de las ventas</small>
            </div>
            <strong>{{ formatMoney(resumen.transferencia) }}</strong>
          </div>
          <div class="cuadre__total">
            <span>Total recaudado</span>
            <strong>{{ formatMoney(resumen.total) }}</strong>
          </div>
        </div>

        <!-- Barra de proporción -->
        <div class="split">
          <div class="split__bar">
            <div class="split__cash" :style="{ width: resumen.pctEfectivo + '%' }" />
            <div class="split__transfer" :style="{ width: resumen.pctTransferencia + '%' }" />
          </div>
          <div class="split__legend">
            <span><i class="dot dot--cash" /> Efectivo {{ resumen.pctEfectivo }}%</span>
            <span><i class="dot dot--transfer" /> Transferencia {{ resumen.pctTransferencia }}%</span>
          </div>
        </div>
      </section>
    </div>

    <!-- Top productos/combos -->
    <section class="card panel">
      <div class="panel__head">
        <h2>Más vendidos del periodo</h2>
        <span class="section-sub">Por unidades</span>
      </div>
      <div v-if="top.length" class="topgrid">
        <div v-for="(t, i) in top" :key="i" class="topitem">
          <span class="topitem__rank">{{ i + 1 }}</span>
          <FoodThumb :icon="t.icon" :imagen="t.imagen" color="#f2f4f3" size="sm" />
          <div class="topitem__info">
            <strong>{{ t.nombre }}</strong>
            <span>{{ t.cantidad }} uds · {{ formatMoney(t.ingreso) }}</span>
          </div>
          <span class="badge" :class="t.tipo === 'combo' ? 'badge--transfer' : 'badge--on'">
            {{ t.tipo === 'combo' ? 'Combo' : 'Producto' }}
          </span>
        </div>
      </div>
      <div v-else class="empty">Sin ventas en el periodo.</div>
    </section>

    <!-- Cierres de caja del periodo -->
    <section class="card panel">
      <div class="panel__head">
        <h2>Cierres de caja del periodo</h2>
        <RouterLink to="/admin/caja" class="panel__link">Ir a Caja →</RouterLink>
      </div>
      <div v-if="cierresDelPeriodo.length" class="tablewrap">
      <table class="table">
        <thead>
          <tr>
            <th>Cerrado</th>
            <th>Cajero</th>
            <th class="num">Efectivo (dif.)</th>
            <th class="num">Transfer. (dif.)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in cierresDelPeriodo" :key="c.id">
            <td>{{ new Date(c.cerradaEn).toLocaleString('es-EC', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) }}</td>
            <td>{{ c.cerradoPorNombre }}</td>
            <td class="num">
              {{ formatMoney(c.efectivoContado) }}
              <span v-if="c.diferenciaEfectivo !== 0" class="diftag" :class="c.diferenciaEfectivo > 0 ? 'sobra' : 'falta'">
                {{ c.diferenciaEfectivo > 0 ? '+' : '' }}{{ formatMoney(c.diferenciaEfectivo) }}
              </span>
            </td>
            <td class="num">
              {{ formatMoney(c.transferenciaContado) }}
              <span v-if="c.diferenciaTransferencia !== 0" class="diftag" :class="c.diferenciaTransferencia > 0 ? 'sobra' : 'falta'">
                {{ c.diferenciaTransferencia > 0 ? '+' : '' }}{{ formatMoney(c.diferenciaTransferencia) }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
      </div>
      <div v-else class="empty">No hay cierres de caja registrados en este periodo.</div>
    </section>

    <ConfirmDialog
      v-if="showReset"
      title="Restaurar datos de demostración"
      message="Se reemplazarán productos, combos y ventas por los datos de ejemplo originales. Perderás los cambios y ventas registradas en la demo. ¿Continuar?"
      confirm-text="Restaurar"
      variant="danger"
      @confirm="resetDemo"
      @cancel="showReset = false"
    />
  </div>
</template>

<style scoped>
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
.periodbar {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 12px 16px;
  margin-bottom: 20px;
}
.segmented {
  display: inline-flex;
  background: var(--surface-2);
  border-radius: var(--radius-pill);
  padding: 4px;
  gap: 2px;
}
.segmented button {
  padding: 8px 18px;
  border-radius: var(--radius-pill);
  font-weight: 700;
  font-size: 0.88rem;
  color: var(--text-muted);
  transition: all 0.15s;
}
.segmented button.on {
  background: var(--brand-primary);
  color: #fff;
  box-shadow: var(--shadow-sm);
}
.rangepick {
  display: flex;
  align-items: center;
  gap: 8px;
}
.periodbar__label {
  color: var(--text-muted);
  font-weight: 600;
  font-size: 0.9rem;
}
.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}
.grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}
.panel {
  padding: 20px;
}
.panel__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 18px;
}
.panel__head h2 {
  font-size: 1.1rem;
}
.panel__link {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--brand-primary);
}
.cuadre__note {
  font-size: 0.78rem;
  color: var(--text-soft);
  margin-bottom: 14px;
}
.cuadre__note a {
  color: var(--brand-primary);
  font-weight: 600;
  text-decoration: underline;
}

/* Gráfico */
.chart {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  height: 220px;
  padding-top: 20px;
}
.bar {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  height: 100%;
  min-width: 0;
}
.bar__track {
  flex: 1;
  width: 100%;
  max-width: 46px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.bar__fill {
  width: 100%;
  background: linear-gradient(180deg, var(--brand-primary), var(--brand-primary-dark));
  border-radius: 6px 6px 0 0;
  min-height: 3px;
  display: flex;
  justify-content: center;
  position: relative;
  transition: height 0.3s ease;
}
.bar__val {
  position: absolute;
  top: -18px;
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--text-muted);
}
.bar__lbl {
  font-size: 0.68rem;
  color: var(--text-soft);
  white-space: nowrap;
  text-transform: capitalize;
}

/* Cuadre */
.cuadre {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.cuadre__row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
}
.cuadre__row--cash {
  background: var(--brand-primary-soft);
  border-color: transparent;
}
.cuadre__row--transfer {
  background: #e6eef7;
  border-color: transparent;
}
.cuadre__ic {
  font-size: 1.4rem;
}
.cuadre__info {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.cuadre__info span {
  font-weight: 700;
  font-size: 0.9rem;
}
.cuadre__info small {
  font-size: 0.72rem;
  color: var(--text-muted);
}
.cuadre__row strong {
  font-size: 1.2rem;
  font-weight: 800;
}
.cuadre__total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  border-top: 2px dashed var(--border);
  margin-top: 4px;
}
.cuadre__total span {
  font-weight: 700;
  color: var(--text-muted);
}
.cuadre__total strong {
  font-size: 1.5rem;
  font-weight: 800;
}
.split {
  margin-top: 16px;
}
.split__bar {
  display: flex;
  height: 12px;
  border-radius: var(--radius-pill);
  overflow: hidden;
  background: var(--surface-2);
}
.split__cash {
  background: var(--pay-cash);
}
.split__transfer {
  background: var(--pay-transfer);
}
.split__legend {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 0.78rem;
  color: var(--text-muted);
}
.dot {
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  margin-right: 4px;
}
.dot--cash {
  background: var(--pay-cash);
}
.dot--transfer {
  background: var(--pay-transfer);
}

/* Top */
.topgrid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}
.topitem {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: var(--radius);
  background: var(--surface-2);
}
.topitem__rank {
  width: 26px;
  height: 26px;
  display: grid;
  place-items: center;
  background: var(--brand-accent-soft);
  color: var(--brand-accent-dark);
  border-radius: 50%;
  font-weight: 800;
  font-size: 0.82rem;
}
.topitem__info {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.topitem__info strong {
  font-size: 0.88rem;
}
.topitem__info span {
  font-size: 0.74rem;
  color: var(--text-muted);
}
.empty {
  padding: 40px;
  text-align: center;
  color: var(--text-soft);
}
.table {
  width: 100%;
  border-collapse: collapse;
}
.table th {
  text-align: left;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  color: var(--text-soft);
  padding: 10px 12px;
  border-bottom: 1px solid var(--border);
}
.table td {
  padding: 10px 12px;
  border-bottom: 1px solid var(--surface-2);
  font-size: 0.85rem;
}
.num {
  text-align: right;
}
.diftag {
  display: inline-block;
  margin-left: 6px;
  font-size: 0.7rem;
  font-weight: 800;
  padding: 1px 6px;
  border-radius: var(--radius-pill);
}
.diftag.sobra {
  background: #e6eef7;
  color: var(--info);
}
.diftag.falta {
  background: var(--danger-soft);
  color: var(--danger);
}
@media (max-width: 1100px) {
  .grid {
    grid-template-columns: 1fr;
  }
  .stats {
    grid-template-columns: 1fr;
  }
  .topgrid {
    grid-template-columns: 1fr;
  }
}

.tablewrap {
  overflow-x: auto;
}

@media (max-width: 640px) {
  .page-head {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  .periodbar {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  .segmented {
    flex-wrap: wrap;
  }
  .rangepick {
    flex-wrap: wrap;
  }
  .table {
    min-width: 480px;
  }
  .chart {
    overflow-x: auto;
    justify-content: flex-start;
  }
  .bar {
    flex: 0 0 auto;
    min-width: 26px;
  }
}
</style>
