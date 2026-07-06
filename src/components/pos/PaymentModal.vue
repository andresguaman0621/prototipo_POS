<script setup>
import { ref, computed } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import Icon from '@/components/icons/Icon.vue'
import { formatMoney } from '@/composables/useCurrency'

const props = defineProps({
  total: { type: Number, required: true },
})
const emit = defineEmits(['close', 'confirm'])

const metodo = ref('efectivo')
const recibido = ref(null)

// Sugerencias rápidas de billetes/monto exacto
const sugerencias = computed(() => {
  const t = props.total
  const set = new Set()
  set.add(Math.ceil(t * 100) / 100) // exacto
  for (const d of [5, 10, 20, 50]) {
    set.add(Math.ceil(t / d) * d)
  }
  return [...set].filter((v) => v >= t).sort((a, b) => a - b).slice(0, 5)
})

const recibidoNum = computed(() => Number(recibido.value) || 0)
const cambio = computed(() => +(recibidoNum.value - props.total).toFixed(2))
const suficiente = computed(() => metodo.value === 'transferencia' || recibidoNum.value >= props.total)

function elegir(v) {
  recibido.value = v
}
function confirmar() {
  if (!suficiente.value) return
  emit('confirm', {
    metodo: metodo.value,
    recibido: metodo.value === 'efectivo' ? recibidoNum.value : props.total,
  })
}
</script>

<template>
  <BaseModal title="Cobro del pedido" :subtitle="`Total a cobrar: ${formatMoney(total)}`" @close="emit('close')">
    <!-- Método de pago -->
    <span class="field-label">Método de pago</span>
    <div class="methods">
      <button
        class="method"
        :class="{ 'method--on': metodo === 'efectivo' }"
        @click="metodo = 'efectivo'"
      >
        <span class="method__ic"><Icon name="cash" :size="26" /></span>
        <span>Efectivo</span>
      </button>
      <button
        class="method"
        :class="{ 'method--on': metodo === 'transferencia' }"
        @click="metodo = 'transferencia'"
      >
        <span class="method__ic"><Icon name="bank" :size="26" /></span>
        <span>Transferencia</span>
      </button>
    </div>

    <!-- Efectivo: monto recibido + cambio -->
    <template v-if="metodo === 'efectivo'">
      <label class="field-label" style="margin-top: 18px">¿Con cuánto paga el cliente?</label>
      <input
        class="input input--big"
        v-model="recibido"
        type="number"
        min="0"
        step="0.25"
        placeholder="0.00"
        autofocus
      />
      <div class="quick">
        <button v-for="s in sugerencias" :key="s" class="quick__btn" @click="elegir(s)">
          {{ formatMoney(s) }}
        </button>
      </div>

      <div class="change" :class="{ 'change--ok': suficiente && recibidoNum > 0 }">
        <span>Cambio a entregar</span>
        <strong>{{ formatMoney(suficiente ? cambio : 0) }}</strong>
      </div>
      <p v-if="recibidoNum > 0 && !suficiente" class="warn">
        El monto recibido es menor al total.
      </p>
    </template>

    <!-- Transferencia -->
    <template v-else>
      <div class="transfer-note">
        <span class="method__ic"><Icon name="bank" :size="26" /></span>
        <p>El cliente paga el monto exacto por transferencia. Confirma cuando verifiques el pago.</p>
      </div>
    </template>

    <template #footer>
      <BaseButton variant="ghost" @click="emit('close')">Cancelar</BaseButton>
      <BaseButton variant="primary" :disabled="!suficiente" @click="confirmar">
        Confirmar venta
      </BaseButton>
    </template>
  </BaseModal>
</template>

<style scoped>
.methods {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.method {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 16px;
  border: 2px solid var(--border);
  border-radius: var(--radius);
  font-weight: 700;
  color: var(--text-muted);
  transition: all 0.15s;
}
.method:hover {
  border-color: var(--brand-primary);
}
.method--on {
  border-color: var(--brand-primary);
  background: var(--brand-primary-soft);
  color: var(--brand-primary-dark);
}
.method__ic {
  font-size: 1.6rem;
}
.input--big {
  font-size: 1.6rem;
  font-weight: 800;
  text-align: center;
  padding: 14px;
}
.quick {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}
.quick__btn {
  padding: 8px 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  font-weight: 700;
  color: var(--brand-primary-dark);
  background: var(--surface);
  transition: all 0.15s;
}
.quick__btn:hover {
  background: var(--brand-primary-soft);
  border-color: var(--brand-primary);
}
.change {
  margin-top: 18px;
  padding: 16px 18px;
  border-radius: var(--radius);
  background: var(--surface-2);
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 1px dashed var(--border);
}
.change span {
  font-weight: 600;
  color: var(--text-muted);
}
.change strong {
  font-size: 1.8rem;
  font-weight: 800;
  color: var(--text-soft);
}
.change--ok {
  background: var(--brand-accent-soft);
  border-color: var(--brand-accent);
}
.change--ok strong {
  color: var(--brand-accent-dark);
}
.warn {
  color: var(--danger);
  font-size: 0.82rem;
  font-weight: 600;
  margin-top: 8px;
}
.transfer-note {
  margin-top: 18px;
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 16px;
  background: #e6eef7;
  border-radius: var(--radius);
  color: var(--info);
}
.transfer-note p {
  font-size: 0.88rem;
  line-height: 1.45;
}
</style>
