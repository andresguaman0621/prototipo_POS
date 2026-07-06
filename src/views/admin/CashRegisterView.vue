<script setup>
import { ref, computed } from 'vue'
import { useCajaStore } from '@/stores/caja'
import { formatMoney } from '@/composables/useCurrency'
import StatCard from '@/components/ui/StatCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import Icon from '@/components/icons/Icon.vue'
import CierreCajaModal from '@/components/caja/CierreCajaModal.vue'

const caja = useCajaStore()

const showCierre = ref(false)
const cierreConfirmado = ref(null)

function abiertaDesde() {
  if (!caja.actual) return ''
  return new Date(caja.actual.abiertaEn).toLocaleString('es-EC', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}
function fechaHora(iso) {
  return new Date(iso).toLocaleString('es-EC', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
function onCerrada(cierre) {
  showCierre.value = false
  cierreConfirmado.value = cierre
}

const historial = computed(() => caja.historialOrdenado)
</script>

<template>
  <div>
    <header class="page-head">
      <div>
        <h1 class="section-title">Caja</h1>
        <p class="section-sub">Apertura, cierre y cuadre de efectivo por turno.</p>
      </div>
      <BaseButton v-if="caja.abierta" variant="primary" @click="showCierre = true">
        <Icon name="register" :size="16" /> Cerrar caja ahora
      </BaseButton>
    </header>

    <!-- Estado actual -->
    <div class="card estado" :class="caja.abierta ? 'estado--abierta' : 'estado--cerrada'">
      <div class="estado__ic"><Icon name="register" :size="28" /></div>
      <div class="estado__info">
        <strong>{{ caja.abierta ? 'Caja abierta' : 'Caja cerrada' }}</strong>
        <span v-if="caja.abierta">
          Abierta por {{ caja.actual.abiertoPorNombre }} el {{ abiertaDesde() }} · monto inicial
          {{ formatMoney(caja.actual.montoInicial) }}
        </span>
        <span v-else>No hay un turno activo. El cajero deberá abrir caja antes de vender.</span>
      </div>
      <span class="badge" :class="caja.abierta ? 'badge--on' : 'badge--off'">
        {{ caja.abierta ? '● Abierta' : '○ Cerrada' }}
      </span>
    </div>

    <!-- Resumen del turno en curso -->
    <div v-if="caja.abierta" class="stats">
      <StatCard label="Ventas del turno" :value="formatMoney(caja.resumenTurno.total)" icon="cash" tone="primary" :hint="`${caja.resumenTurno.numVentas} venta(s)`" />
      <StatCard label="Efectivo esperado" :value="formatMoney(caja.efectivoEsperado)" icon="register" tone="accent" />
      <StatCard label="Transferencias del turno" :value="formatMoney(caja.resumenTurno.transferencia)" icon="bank" tone="info" />
    </div>

    <!-- Historial de cierres -->
    <section class="card panel">
      <div class="panel__head">
        <h2>Historial de cierres</h2>
        <span class="section-sub">Diferencias detectadas quedan resaltadas</span>
      </div>
      <div class="tablewrap">
      <table class="table">
        <thead>
          <tr>
            <th>Turno</th>
            <th>Abrió / Cerró</th>
            <th class="num">Monto inicial</th>
            <th class="num">Efectivo (esp. / contado)</th>
            <th class="num">Transfer. (esp. / contado)</th>
            <th class="num">Ventas</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in historial" :key="c.id">
            <td class="mono">
              {{ fechaHora(c.abiertaEn) }}<br />
              <span class="muted">a {{ fechaHora(c.cerradaEn) }}</span>
            </td>
            <td>{{ c.abiertoPorNombre }} / {{ c.cerradoPorNombre }}</td>
            <td class="num">{{ formatMoney(c.montoInicial) }}</td>
            <td class="num" :class="{ difcell: c.diferenciaEfectivo !== 0 }">
              {{ formatMoney(c.efectivoEsperado) }} / {{ formatMoney(c.efectivoContado) }}
              <span class="diftag" :class="c.diferenciaEfectivo === 0 ? 'ok' : c.diferenciaEfectivo > 0 ? 'sobra' : 'falta'">
                {{ c.diferenciaEfectivo === 0 ? 'cuadra' : c.diferenciaEfectivo > 0 ? `+${formatMoney(c.diferenciaEfectivo)}` : `-${formatMoney(Math.abs(c.diferenciaEfectivo))}` }}
              </span>
            </td>
            <td class="num" :class="{ difcell: c.diferenciaTransferencia !== 0 }">
              {{ formatMoney(c.transferenciaEsperada) }} / {{ formatMoney(c.transferenciaContado) }}
              <span class="diftag" :class="c.diferenciaTransferencia === 0 ? 'ok' : c.diferenciaTransferencia > 0 ? 'sobra' : 'falta'">
                {{ c.diferenciaTransferencia === 0 ? 'cuadra' : c.diferenciaTransferencia > 0 ? `+${formatMoney(c.diferenciaTransferencia)}` : `-${formatMoney(Math.abs(c.diferenciaTransferencia))}` }}
              </span>
            </td>
            <td class="num">{{ formatMoney(c.totalVentas) }} · {{ c.numVentas }}</td>
          </tr>
          <tr v-if="!historial.length">
            <td colspan="6" class="empty">Aún no se han registrado cierres de caja.</td>
          </tr>
        </tbody>
      </table>
      </div>
    </section>

    <CierreCajaModal v-if="showCierre" @close="showCierre = false" @cerrada="onCerrada" />

    <BaseModal v-if="cierreConfirmado" title="Caja cerrada" size="sm" @close="cierreConfirmado = null">
      <div class="confirmado">
        <div class="confirmado__row"><span>Efectivo esperado</span><strong>{{ formatMoney(cierreConfirmado.efectivoEsperado) }}</strong></div>
        <div class="confirmado__row"><span>Efectivo contado</span><strong>{{ formatMoney(cierreConfirmado.efectivoContado) }}</strong></div>
        <div class="confirmado__row" :class="cierreConfirmado.diferenciaEfectivo !== 0 ? 'difrow' : ''">
          <span>Diferencia</span>
          <strong>{{ formatMoney(cierreConfirmado.diferenciaEfectivo) }}</strong>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="primary" block @click="cierreConfirmado = null">Entendido</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
.estado {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;
  margin-bottom: 20px;
}
.estado__ic {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  border-radius: var(--radius);
  flex-shrink: 0;
}
.estado--abierta .estado__ic {
  background: var(--brand-primary-soft);
  color: var(--brand-primary-dark);
}
.estado--cerrada .estado__ic {
  background: var(--surface-2);
  color: var(--text-muted);
}
.estado__info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.estado__info strong {
  font-size: 1.1rem;
}
.estado__info span {
  font-size: 0.85rem;
  color: var(--text-muted);
}
.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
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
  vertical-align: top;
}
.mono {
  font-family: monospace;
  font-size: 0.8rem;
}
.muted {
  color: var(--text-soft);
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
.diftag.ok {
  background: var(--brand-primary-soft);
  color: var(--brand-primary-dark);
}
.diftag.sobra {
  background: #e6eef7;
  color: var(--info);
}
.diftag.falta {
  background: var(--danger-soft);
  color: var(--danger);
}
.empty {
  text-align: center;
  color: var(--text-soft);
  padding: 30px;
}
.confirmado {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.confirmado__row {
  display: flex;
  justify-content: space-between;
  font-size: 0.92rem;
  color: var(--text-muted);
}
.confirmado__row.difrow strong {
  color: var(--danger);
}
@media (max-width: 1100px) {
  .stats {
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
  .estado {
    flex-wrap: wrap;
  }
  .table {
    min-width: 720px;
  }
}
</style>
