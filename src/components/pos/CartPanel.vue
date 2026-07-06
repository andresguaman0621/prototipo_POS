<script setup>
import { useSalesStore } from '@/stores/sales'
import { formatMoney } from '@/composables/useCurrency'
import FoodThumb from '@/components/ui/FoodThumb.vue'
import QtyStepper from '@/components/ui/QtyStepper.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import Icon from '@/components/icons/Icon.vue'

const sales = useSalesStore()
defineEmits(['checkout'])
</script>

<template>
  <div class="cart">
    <header class="cart__head">
      <div>
        <h2>Pedido actual</h2>
        <span class="cart__count">{{ sales.cartCount }} ítem(s)</span>
      </div>
      <button v-if="!sales.cartEmpty" class="cart__clear" @click="sales.clearCart()">
        Vaciar
      </button>
    </header>

    <!-- Vacío -->
    <div v-if="sales.cartEmpty" class="cart__empty">
      <div class="cart__empty-ic"><Icon name="cart" :size="40" /></div>
      <p>Agrega combos o productos para empezar el pedido.</p>
    </div>

    <!-- Líneas -->
    <ul v-else class="cart__lines">
      <li v-for="l in sales.cart" :key="l.key" class="line">
        <FoodThumb :icon="l.icon" :imagen="l.imagen" color="#f2f4f3" size="sm" />
        <div class="line__info">
          <strong class="line__name">
            {{ l.nombre }}
            <span v-if="l.tipo === 'combo'" class="line__combo">combo</span>
          </strong>
          <span class="line__unit">{{ formatMoney(l.precio) }} c/u</span>
        </div>
        <div class="line__right">
          <QtyStepper
            :model-value="l.cantidad"
            :min="0"
            size="sm"
            @update:model-value="(v) => sales.setCantidad(l.key, v)"
          />
          <strong class="line__sub">{{ formatMoney(l.precio * l.cantidad) }}</strong>
        </div>
      </li>
    </ul>

    <!-- Total + cobrar -->
    <footer class="cart__foot">
      <div class="cart__total">
        <span>Total a cobrar</span>
        <strong>{{ formatMoney(sales.cartTotal) }}</strong>
      </div>
      <BaseButton
        variant="accent"
        size="lg"
        block
        :disabled="sales.cartEmpty"
        @click="$emit('checkout')"
      >
        Cobrar {{ formatMoney(sales.cartTotal) }}
      </BaseButton>
    </footer>
  </div>
</template>

<style scoped>
.cart {
  background: var(--surface);
  border-left: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  height: 100%;
}
.cart__head {
  padding: 18px 20px;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.cart__head h2 {
  font-size: 1.15rem;
}
.cart__count {
  font-size: 0.8rem;
  color: var(--text-muted);
}
.cart__clear {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--danger);
  padding: 5px 10px;
  border-radius: var(--radius-sm);
}
.cart__clear:hover {
  background: var(--danger-soft);
}
.cart__empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: var(--text-soft);
  padding: 30px;
  gap: 10px;
}
.cart__empty-ic {
  font-size: 3rem;
  opacity: 0.6;
}
.cart__lines {
  flex: 1;
  overflow-y: auto;
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.line {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-radius: var(--radius);
}
.line:hover {
  background: var(--surface-2);
}
.line__info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.line__name {
  font-size: 0.88rem;
  display: flex;
  align-items: center;
  gap: 6px;
}
.line__combo {
  font-size: 0.6rem;
  font-weight: 800;
  color: var(--brand-accent-dark);
  background: var(--brand-accent-soft);
  padding: 1px 6px;
  border-radius: var(--radius-pill);
  text-transform: uppercase;
}
.line__unit {
  font-size: 0.74rem;
  color: var(--text-soft);
}
.line__right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}
.line__sub {
  font-size: 0.9rem;
  font-weight: 700;
}
.cart__foot {
  border-top: 1px solid var(--border);
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.cart__total {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}
.cart__total span {
  color: var(--text-muted);
  font-weight: 600;
}
.cart__total strong {
  font-size: 1.7rem;
  font-weight: 800;
  color: var(--text);
}
</style>
