<script setup>
import { ref, computed } from 'vue'
import { useSalesStore } from '@/stores/sales'
import { formatMoney } from '@/composables/useCurrency'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import FoodThumb from '@/components/ui/FoodThumb.vue'
import Icon from '@/components/icons/Icon.vue'
import { imprimirComprobante } from '@/composables/usePrintReceipt'

const sales = useSalesStore()

const filtroMetodo = ref('todos')
const filtroFecha = ref('') // yyyy-mm-dd
const detalle = ref(null)

const lista = computed(() => {
  let l = sales.ventasOrdenadas
  if (filtroMetodo.value !== 'todos') l = l.filter((v) => v.metodo === filtroMetodo.value)
  if (filtroFecha.value) {
    l = l.filter((v) => new Date(v.fecha).toISOString().slice(0, 10) === filtroFecha.value)
  }
  return l
})

const totalFiltrado = computed(() => +lista.value.reduce((s, v) => s + v.total, 0).toFixed(2))

function fechaHora(iso) {
  return new Date(iso).toLocaleString('es-EC', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
function limpiar() {
  filtroMetodo.value = 'todos'
  filtroFecha.value = ''
}
</script>

<template>
  <div>
    <header class="page-head">
      <div>
        <h1 class="section-title">Historial de ventas</h1>
        <p class="section-sub">{{ lista.length }} venta(s) · Total filtrado: {{ formatMoney(totalFiltrado) }}</p>
      </div>
    </header>

    <div class="toolbar card">
      <div class="fld">
        <label class="field-label">Fecha</label>
        <input class="input" type="date" v-model="filtroFecha" />
      </div>
      <div class="fld">
        <label class="field-label">Método</label>
        <select class="input" v-model="filtroMetodo">
          <option value="todos">Todos</option>
          <option value="efectivo">Efectivo</option>
          <option value="transferencia">Transferencia</option>
        </select>
      </div>
      <button class="clear" @click="limpiar">Limpiar filtros</button>
    </div>

    <div class="card tablewrap">
      <table class="table">
        <thead>
          <tr>
            <th>Venta</th>
            <th>Fecha y hora</th>
            <th>Cajero</th>
            <th>Ítems</th>
            <th>Método</th>
            <th class="num">Total</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="v in lista" :key="v.id" class="row" @click="detalle = v">
            <td class="mono">{{ v.id }}</td>
            <td>{{ fechaHora(v.fecha) }}</td>
            <td>{{ v.cajero }}</td>
            <td>{{ v.items.reduce((n, i) => n + i.cantidad, 0) }}</td>
            <td>
              <span class="badge" :class="v.metodo === 'efectivo' ? 'badge--cash' : 'badge--transfer'">
                <Icon :name="v.metodo === 'efectivo' ? 'cash' : 'bank'" :size="13" />
                {{ v.metodo === 'efectivo' ? 'Efectivo' : 'Transferencia' }}
              </span>
            </td>
            <td class="num">{{ formatMoney(v.total) }}</td>
            <td class="acts" @click.stop>
              <button class="iconbtn" title="Imprimir comprobante" @click="imprimirComprobante(v)">
                <Icon name="printer" :size="15" />
              </button>
              <span class="see" @click="detalle = v">Ver ›</span>
            </td>
          </tr>
          <tr v-if="!lista.length">
            <td colspan="7" class="empty">No hay ventas con estos filtros.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Detalle de venta -->
    <BaseModal v-if="detalle" :title="`Venta ${detalle.id}`" :subtitle="fechaHora(detalle.fecha)" @close="detalle = null">
      <ul class="det">
        <li v-for="(it, i) in detalle.items" :key="i" class="detline">
          <FoodThumb :icon="it.icon" :imagen="it.imagen" color="#f2f4f3" size="sm" />
          <div class="detline__info">
            <strong>{{ it.nombre }} <span v-if="it.tipo === 'combo'" class="tag">combo</span></strong>
            <span>{{ it.cantidad }} × {{ formatMoney(it.precio) }}</span>
          </div>
          <strong>{{ formatMoney(it.subtotal) }}</strong>
        </li>
      </ul>
      <div class="det__totals">
        <div class="det__row det__row--big"><span>Total</span><strong>{{ formatMoney(detalle.total) }}</strong></div>
        <div class="det__row"><span>Cajero</span><span>{{ detalle.cajero }}</span></div>
        <div class="det__row">
          <span>Método</span>
          <span class="badge" :class="detalle.metodo === 'efectivo' ? 'badge--cash' : 'badge--transfer'">
            {{ detalle.metodo }}
          </span>
        </div>
        <template v-if="detalle.metodo === 'efectivo'">
          <div class="det__row"><span>Recibido</span><span>{{ formatMoney(detalle.recibido) }}</span></div>
          <div class="det__row"><span>Cambio</span><span>{{ formatMoney(detalle.cambio) }}</span></div>
        </template>
      </div>
      <template #footer>
        <BaseButton variant="primary" block @click="imprimirComprobante(detalle)">
          <Icon name="printer" :size="16" /> Imprimir comprobante
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
.page-head {
  margin-bottom: 20px;
}
.toolbar {
  display: flex;
  align-items: flex-end;
  gap: 16px;
  padding: 14px 16px;
  margin-bottom: 16px;
}
.fld {
  display: flex;
  flex-direction: column;
}
.fld .input {
  min-width: 160px;
}
.clear {
  margin-left: auto;
  color: var(--brand-primary);
  font-weight: 600;
  font-size: 0.85rem;
  padding: 10px;
}
.table {
  width: 100%;
  border-collapse: collapse;
}
.table th {
  text-align: left;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-soft);
  padding: 14px 16px;
  border-bottom: 1px solid var(--border);
}
.table td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--surface-2);
  font-size: 0.9rem;
}
.row {
  cursor: pointer;
}
.row:hover {
  background: var(--surface-2);
}
.mono {
  font-family: monospace;
  font-weight: 700;
}
.num {
  text-align: right;
  font-weight: 700;
}
.acts {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}
.iconbtn {
  padding: 6px 8px;
  border-radius: var(--radius-sm);
  font-size: 1rem;
}
.iconbtn:hover {
  background: var(--surface-2);
}
.see {
  color: var(--brand-primary);
  font-weight: 600;
  font-size: 0.82rem;
  cursor: pointer;
}
.empty {
  text-align: center;
  color: var(--text-soft);
  padding: 40px;
}
/* Detalle */
.det {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 14px;
}
.detline {
  display: flex;
  align-items: center;
  gap: 10px;
}
.detline__info {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.detline__info span {
  font-size: 0.78rem;
  color: var(--text-muted);
}
.tag {
  font-size: 0.6rem;
  font-weight: 800;
  color: var(--brand-accent-dark);
  background: var(--brand-accent-soft);
  padding: 1px 6px;
  border-radius: var(--radius-pill);
  text-transform: uppercase;
}
.det__totals {
  border-top: 1px dashed var(--border);
  padding-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.det__row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
  color: var(--text-muted);
}
.det__row--big {
  font-size: 1.1rem;
  color: var(--text);
}
.det__row--big strong {
  font-size: 1.4rem;
}
.tablewrap {
  overflow-x: auto;
}

@media (max-width: 640px) {
  .toolbar {
    flex-wrap: wrap;
    align-items: stretch;
  }
  .fld .input {
    min-width: 140px;
  }
  .clear {
    margin-left: 0;
  }
  .table {
    min-width: 640px;
  }
}
</style>
