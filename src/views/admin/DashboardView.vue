<script setup>
import { computed } from 'vue'
import { useSalesStore, resumir, topVendidos } from '@/stores/sales'
import { useCatalogStore } from '@/stores/catalog'
import { formatMoney } from '@/composables/useCurrency'
import StatCard from '@/components/ui/StatCard.vue'
import FoodThumb from '@/components/ui/FoodThumb.vue'
import Icon from '@/components/icons/Icon.vue'

const sales = useSalesStore()
const catalog = useCatalogStore()

const hoy = computed(() => sales.resumenHoy)

// Resumen de los últimos 7 días para contexto
const ultimos7 = computed(() => {
  const hasta = new Date()
  const desde = new Date()
  desde.setDate(desde.getDate() - 6)
  desde.setHours(0, 0, 0, 0)
  return resumir(sales.ventasEnRango(desde, hasta))
})

const topHoy = computed(() => {
  const h = new Date()
  const ini = new Date(h.getFullYear(), h.getMonth(), h.getDate())
  const fin = new Date(h.getFullYear(), h.getMonth(), h.getDate(), 23, 59, 59)
  const top = topVendidos(sales.ventasEnRango(ini, fin), 5)
  return top.length ? top : topVendidos(sales.ventasEnRango(new Date(Date.now() - 7 * 864e5), new Date()), 5)
})

const recientes = computed(() => sales.ventasOrdenadas.slice(0, 6))

const catalogoStats = computed(() => ({
  productos: catalog.productos.length,
  activos: catalog.productosActivos.length,
  combos: catalog.combosActivos.length,
}))

function horaDe(iso) {
  return new Date(iso).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })
}
</script>

<template>
  <div>
    <header class="page-head">
      <div>
        <h1 class="section-title">Panel de control</h1>
        <p class="section-sub">Resumen del negocio en tiempo real.</p>
      </div>
    </header>

    <!-- KPIs de hoy -->
    <div class="stats">
      <StatCard label="Ventas de hoy" :value="formatMoney(hoy.total)" icon="cash" tone="primary" :hint="`${hoy.numVentas} venta(s)`" />
      <StatCard label="Promedio por venta" :value="formatMoney(hoy.promedioPorVenta)" icon="receipt" tone="accent" />
      <StatCard label="Efectivo hoy" :value="formatMoney(hoy.efectivo)" icon="cash" tone="primary" :hint="`${hoy.pctEfectivo}% del total`" />
      <StatCard label="Transferencias hoy" :value="formatMoney(hoy.transferencia)" icon="bank" tone="info" :hint="`${hoy.pctTransferencia}% del total`" />
    </div>

    <div class="grid2">
      <!-- Top del día -->
      <section class="card panel">
        <div class="panel__head">
          <h2>Más vendidos</h2>
          <span class="section-sub">Ranking reciente</span>
        </div>
        <ul class="top">
          <li v-for="(t, i) in topHoy" :key="i" class="topitem">
            <span class="topitem__rank">{{ i + 1 }}</span>
            <FoodThumb :icon="t.icon" :imagen="t.imagen" color="#f2f4f3" size="sm" />
            <div class="topitem__info">
              <strong>{{ t.nombre }}</strong>
              <span>{{ t.cantidad }} vendidos · {{ formatMoney(t.ingreso) }}</span>
            </div>
            <span class="badge" :class="t.tipo === 'combo' ? 'badge--transfer' : 'badge--on'">
              {{ t.tipo === 'combo' ? 'Combo' : 'Producto' }}
            </span>
          </li>
        </ul>
      </section>

      <!-- Ventas recientes -->
      <section class="card panel">
        <div class="panel__head">
          <h2>Ventas recientes</h2>
          <RouterLink to="/admin/ventas" class="panel__link">Ver todas →</RouterLink>
        </div>
        <ul class="recents">
          <li v-for="v in recientes" :key="v.id" class="recent">
            <div class="recent__info">
              <strong>{{ v.id }}</strong>
              <span>{{ horaDe(v.fecha) }} · {{ v.cajero }}</span>
            </div>
            <span class="badge" :class="v.metodo === 'efectivo' ? 'badge--cash' : 'badge--transfer'">
              <Icon :name="v.metodo === 'efectivo' ? 'cash' : 'bank'" :size="12" /> {{ v.metodo }}
            </span>
            <strong class="recent__total">{{ formatMoney(v.total) }}</strong>
          </li>
        </ul>
      </section>
    </div>

    <!-- Contexto adicional -->
    <div class="grid3">
      <div class="card mini">
        <span class="mini__label">Últimos 7 días</span>
        <strong class="mini__value">{{ formatMoney(ultimos7.total) }}</strong>
        <span class="mini__hint">{{ ultimos7.numVentas }} ventas · promedio {{ formatMoney(ultimos7.promedioPorVenta) }}</span>
      </div>
      <div class="card mini">
        <span class="mini__label">Catálogo</span>
        <strong class="mini__value">{{ catalogoStats.activos }}/{{ catalogoStats.productos }}</strong>
        <span class="mini__hint">productos activos</span>
      </div>
      <div class="card mini">
        <span class="mini__label">Combos activos</span>
        <strong class="mini__value">{{ catalogoStats.combos }}</strong>
        <span class="mini__hint">disponibles para venta</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-head {
  margin-bottom: 22px;
}
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 22px;
}
.grid2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}
.grid3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.panel {
  padding: 20px;
}
.panel__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 14px;
}
.panel__head h2 {
  font-size: 1.1rem;
}
.panel__link {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--brand-primary);
}
.top,
.recents {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.topitem {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 6px;
  border-radius: var(--radius-sm);
}
.topitem:hover {
  background: var(--surface-2);
}
.topitem__rank {
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  background: var(--brand-primary-soft);
  color: var(--brand-primary-dark);
  border-radius: 50%;
  font-weight: 800;
  font-size: 0.8rem;
}
.topitem__info {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.topitem__info strong {
  font-size: 0.9rem;
}
.topitem__info span {
  font-size: 0.76rem;
  color: var(--text-muted);
}
.recent {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 6px;
  border-bottom: 1px solid var(--surface-2);
}
.recent__info {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.recent__info strong {
  font-size: 0.88rem;
  font-family: monospace;
}
.recent__info span {
  font-size: 0.75rem;
  color: var(--text-muted);
}
.recent__total {
  font-size: 1rem;
  min-width: 70px;
  text-align: right;
}
.mini {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.mini__label {
  font-size: 0.8rem;
  color: var(--text-muted);
  font-weight: 600;
}
.mini__value {
  font-size: 1.6rem;
  font-weight: 800;
}
.mini__hint {
  font-size: 0.76rem;
  color: var(--text-soft);
}
@media (max-width: 1100px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }
  .grid2 {
    grid-template-columns: 1fr;
  }
  .grid3 {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .stats {
    grid-template-columns: 1fr;
  }
  .recent {
    flex-wrap: wrap;
  }
  .recent__total {
    text-align: left;
  }
}
</style>
