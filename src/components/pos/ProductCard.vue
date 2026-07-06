<script setup>
import { computed } from 'vue'
import FoodThumb from '@/components/ui/FoodThumb.vue'
import Icon from '@/components/icons/Icon.vue'
import { formatMoney } from '@/composables/useCurrency'

const props = defineProps({
  item: { type: Object, required: true },
  tipo: { type: String, required: true }, // 'combo' | 'producto'
  qty: { type: Number, default: 0 }, // cantidad ya en el carrito
})
defineEmits(['add'])

const enCarrito = computed(() => props.qty > 0)
</script>

<template>
  <button class="pcard" :class="{ 'pcard--active': enCarrito }" @click="$emit('add')">
    <div class="pcard__thumb">
      <FoodThumb :icon="item.icon" :color="item.color" :imagen="item.imagen" />
      <span v-if="tipo === 'combo'" class="pcard__tag">COMBO</span>
      <span v-if="enCarrito" class="pcard__qty">{{ qty }}</span>
    </div>
    <div class="pcard__body">
      <strong class="pcard__name">{{ item.nombre }}</strong>
      <span class="pcard__desc">{{ item.descripcion }}</span>
      <div class="pcard__foot">
        <span class="pcard__price">{{ formatMoney(item.precio) }}</span>
        <span class="pcard__add"><Icon name="plus" :size="16" /></span>
      </div>
    </div>
  </button>
</template>

<style scoped>
.pcard {
  text-align: left;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.08s, box-shadow 0.15s, border-color 0.15s;
}
.pcard:hover {
  box-shadow: var(--shadow);
  transform: translateY(-2px);
}
.pcard--active {
  border-color: var(--brand-primary);
  box-shadow: 0 0 0 2px var(--brand-primary-soft);
}
.pcard__thumb {
  position: relative;
  padding: 12px 12px 0;
}
.pcard__tag {
  position: absolute;
  top: 18px;
  left: 18px;
  background: var(--brand-accent);
  color: #fff;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.5px;
  padding: 3px 8px;
  border-radius: var(--radius-pill);
}
.pcard__qty {
  position: absolute;
  top: 18px;
  right: 18px;
  min-width: 26px;
  height: 26px;
  padding: 0 6px;
  background: var(--brand-primary);
  color: #fff;
  font-weight: 800;
  font-size: 0.85rem;
  border-radius: var(--radius-pill);
  display: grid;
  place-items: center;
  box-shadow: var(--shadow-sm);
}
.pcard__body {
  padding: 10px 14px 14px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1;
}
.pcard__name {
  font-size: 0.98rem;
  font-weight: 700;
}
.pcard__desc {
  font-size: 0.76rem;
  color: var(--text-muted);
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}
.pcard__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
}
.pcard__price {
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--brand-primary-dark);
}
.pcard__add {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  background: var(--brand-primary-soft);
  color: var(--brand-primary-dark);
  border-radius: 50%;
  font-size: 1.2rem;
  font-weight: 700;
}
.pcard:hover .pcard__add {
  background: var(--brand-primary);
  color: #fff;
}
</style>
