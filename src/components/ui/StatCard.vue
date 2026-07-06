<script setup>
import Icon from '@/components/icons/Icon.vue'

defineProps({
  label: String,
  value: [String, Number],
  icon: { type: String, default: '' },
  hint: { type: String, default: '' },
  tone: { type: String, default: 'primary' }, // primary | accent | info | neutral
})
</script>

<template>
  <div class="stat card" :class="`stat--${tone}`">
    <div class="stat__icon" v-if="icon"><Icon :name="icon" :size="22" /></div>
    <div class="stat__body">
      <span class="stat__label">{{ label }}</span>
      <strong class="stat__value">{{ value }}</strong>
      <span v-if="hint" class="stat__hint">{{ hint }}</span>
    </div>
  </div>
</template>

<style scoped>
.stat {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px;
}
.stat__icon {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: var(--radius);
  flex-shrink: 0;
}
.stat--primary .stat__icon {
  background: var(--brand-primary-soft);
  color: var(--brand-primary-dark);
}
.stat--accent .stat__icon {
  background: var(--brand-accent-soft);
  color: var(--brand-accent-dark);
}
.stat--info .stat__icon {
  background: #e6eef7;
  color: var(--info);
}
.stat--neutral .stat__icon {
  background: var(--surface-2);
  color: var(--text-muted);
}
.stat__body {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.stat__label {
  font-size: 0.8rem;
  color: var(--text-muted);
  font-weight: 600;
}
.stat__value {
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.5px;
}
.stat__hint {
  font-size: 0.75rem;
  color: var(--text-soft);
}
</style>
