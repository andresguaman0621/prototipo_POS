<script setup>
import { ref, computed } from 'vue'
import { useCajaStore } from '@/stores/caja'
import { useAuthStore } from '@/stores/auth'
import { formatMoney } from '@/composables/useCurrency'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import Icon from '@/components/icons/Icon.vue'

const emit = defineEmits(['close', 'cerrada'])
const caja = useCajaStore()
const auth = useAuthStore()

const efectivoContado = ref(null)
const transferenciaContado = ref(null)
const notas = ref('')

const resumen = computed(() => caja.resumenTurno)
const efectivoEsperado = computed(() => caja.efectivoEsperado)
const transferenciaEsperada = computed(() => resumen.value.transferencia)

const diferenciaEfectivo = computed(() =>
  efectivoContado.value === null ? null : +(Number(efectivoContado.value) - efectivoEsperado.value).toFixed(2),
)
const diferenciaTransferencia = computed(() =>
  transferenciaContado.value === null
    ? null
    : +(Number(transferenciaContado.value) - transferenciaEsperada.value).toFixed(2),
)

const listo = computed(() => efectivoContado.value !== null && transferenciaContado.value !== null)

function confirmar() {
  if (!listo.value) return
  const cierre = caja.cerrar(
    {
      efectivoContado: Number(efectivoContado.value),
      transferenciaContado: Number(transferenciaContado.value),
      notas: notas.value,
    },
    { nombre: auth.nombre },
  )
  emit('cerrada', cierre)
}

function claseDiferencia(v) {
  if (v === null) return ''
  if (v === 0) return 'ok'
  return v > 0 ? 'sobra' : 'falta'
}
</script>

<template>
  <BaseModal
    title="Cierre de caja"
    :subtitle="`Turno abierto por ${caja.actual?.abiertoPorNombre || '—'} · ${resumen.numVentas} venta(s)`"
    size="md"
    @close="emit('close')"
  >
    <div class="resumen">
      <div class="resumen__row">
        <span>Monto inicial</span>
        <strong>{{ formatMoney(caja.actual?.montoInicial || 0) }}</strong>
      </div>
      <div class="resumen__row">
        <span>Ventas en efectivo (turno)</span>
        <strong>{{ formatMoney(resumen.efectivo) }}</strong>
      </div>
      <div class="resumen__row resumen__row--total">
        <span>Efectivo esperado en caja</span>
        <strong>{{ formatMoney(efectivoEsperado) }}</strong>
      </div>
      <div class="resumen__row">
        <span>Transferencias esperadas (turno)</span>
        <strong>{{ formatMoney(transferenciaEsperada) }}</strong>
      </div>
    </div>

    <div class="conteo">
      <div>
        <label class="field-label">Efectivo contado físicamente *</label>
        <input class="input" v-model="efectivoContado" type="number" min="0" step="0.25" placeholder="0.00" />
        <p v-if="diferenciaEfectivo !== null" class="dif" :class="claseDiferencia(diferenciaEfectivo)">
          {{ diferenciaEfectivo === 0 ? 'Cuadra exacto' : diferenciaEfectivo > 0 ? `Sobran ${formatMoney(diferenciaEfectivo)}` : `Faltan ${formatMoney(Math.abs(diferenciaEfectivo))}` }}
        </p>
      </div>
      <div>
        <label class="field-label">Transferencias confirmadas (banco/app) *</label>
        <input class="input" v-model="transferenciaContado" type="number" min="0" step="0.25" placeholder="0.00" />
        <p v-if="diferenciaTransferencia !== null" class="dif" :class="claseDiferencia(diferenciaTransferencia)">
          {{ diferenciaTransferencia === 0 ? 'Cuadra exacto' : diferenciaTransferencia > 0 ? `Sobran ${formatMoney(diferenciaTransferencia)}` : `Faltan ${formatMoney(Math.abs(diferenciaTransferencia))}` }}
        </p>
      </div>
    </div>

    <label class="field-label" style="margin-top: 14px">Notas (opcional)</label>
    <textarea
      class="input textarea"
      v-model="notas"
      rows="2"
      placeholder="Ej. Faltante por vuelto mal entregado a las 13:20"
    />

    <p v-if="diferenciaEfectivo || diferenciaTransferencia" class="warn">
      <Icon name="warning" :size="14" />
      Hay una diferencia respecto a lo esperado por el sistema; quedará registrada en el historial de caja.
    </p>

    <template #footer>
      <BaseButton variant="ghost" @click="emit('close')">Cancelar</BaseButton>
      <BaseButton variant="primary" :disabled="!listo" @click="confirmar">Confirmar cierre de caja</BaseButton>
    </template>
  </BaseModal>
</template>

<style scoped>
.resumen {
  background: var(--surface-2);
  border-radius: var(--radius);
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 18px;
}
.resumen__row {
  display: flex;
  justify-content: space-between;
  font-size: 0.88rem;
  color: var(--text-muted);
}
.resumen__row--total {
  padding-top: 8px;
  border-top: 1px dashed var(--border);
  color: var(--text);
  font-weight: 700;
}
.conteo {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.textarea {
  resize: vertical;
  font-family: inherit;
}
.dif {
  margin-top: 6px;
  font-size: 0.8rem;
  font-weight: 700;
}
.dif.ok {
  color: var(--brand-primary-dark);
}
.dif.sobra {
  color: var(--info);
}
.dif.falta {
  color: var(--danger);
}
.warn {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  color: var(--warning);
  background: #fdf6e3;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  font-size: 0.82rem;
  font-weight: 600;
}
@media (max-width: 560px) {
  .conteo {
    grid-template-columns: 1fr;
  }
}
</style>
