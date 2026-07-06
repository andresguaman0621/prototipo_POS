<script setup>
import { ref, computed } from 'vue'
import { useCajaStore } from '@/stores/caja'
import { useAuthStore } from '@/stores/auth'
import { formatMoney } from '@/composables/useCurrency'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import Icon from '@/components/icons/Icon.vue'

const emit = defineEmits(['abierta', 'salir'])
const caja = useCajaStore()
const auth = useAuthStore()

const monto = ref(null)
const valido = computed(() => monto.value !== null && Number(monto.value) >= 0)

function abrir() {
  if (!valido.value) return
  caja.abrir(Number(monto.value), { id: auth.userId, nombre: auth.nombre })
  emit('abierta')
}
</script>

<template>
  <BaseModal title="Apertura de caja" size="sm" :closable="false">
    <div class="intro">
      <Icon name="register" :size="26" />
      <p>
        Antes de vender, registra el efectivo con el que arranca el turno. Este monto se usa para
        calcular el cambio disponible y el cuadre al cerrar caja.
      </p>
    </div>
    <label class="field-label">Monto inicial en efectivo (USD) *</label>
    <input
      class="input input--big"
      v-model="monto"
      type="number"
      min="0"
      step="0.5"
      placeholder="0.00"
      autofocus
    />
    <p class="preview">{{ formatMoney(Number(monto) || 0) }}</p>

    <template #footer>
      <div class="foot">
        <BaseButton variant="primary" block :disabled="!valido" @click="abrir">
          Abrir caja y empezar a vender
        </BaseButton>
        <button type="button" class="salir-link" @click="emit('salir')">
          No voy a vender ahora · Cerrar sesión
        </button>
      </div>
    </template>
  </BaseModal>
</template>

<style scoped>
.intro {
  display: flex;
  align-items: center;
  gap: 14px;
  color: var(--brand-primary-dark);
  background: var(--brand-primary-soft);
  padding: 14px;
  border-radius: var(--radius);
  margin-bottom: 18px;
}
.intro p {
  font-size: 0.85rem;
  color: var(--text-muted);
  line-height: 1.5;
}
.input--big {
  font-size: 1.5rem;
  font-weight: 800;
  text-align: center;
}
.preview {
  text-align: center;
  margin-top: 8px;
  color: var(--text-soft);
  font-size: 0.8rem;
}
.foot {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.salir-link {
  text-align: center;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-muted);
  padding: 4px;
}
.salir-link:hover {
  color: var(--danger);
  text-decoration: underline;
}
</style>
