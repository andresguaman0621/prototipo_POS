<script setup>
const props = defineProps({
  modelValue: { type: Number, default: 1 },
  min: { type: Number, default: 0 },
  size: { type: String, default: 'md' }, // sm | md
})
const emit = defineEmits(['update:modelValue'])

function dec() {
  emit('update:modelValue', Math.max(props.min, props.modelValue - 1))
}
function inc() {
  emit('update:modelValue', props.modelValue + 1)
}
function onInput(e) {
  const n = parseInt(e.target.value, 10)
  emit('update:modelValue', Number.isNaN(n) ? props.min : Math.max(props.min, n))
}
</script>

<template>
  <div class="stepper" :class="`stepper--${size}`">
    <button class="stepper__btn" @click="dec" aria-label="Restar">−</button>
    <input class="stepper__val" :value="modelValue" @input="onInput" inputmode="numeric" />
    <button class="stepper__btn" @click="inc" aria-label="Sumar">+</button>
  </div>
</template>

<style scoped>
.stepper {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  background: var(--surface);
  overflow: hidden;
}
.stepper__btn {
  width: 34px;
  height: 34px;
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--brand-primary-dark);
  transition: background 0.15s;
}
.stepper__btn:hover {
  background: var(--brand-primary-soft);
}
.stepper__val {
  width: 40px;
  text-align: center;
  border: none;
  background: transparent;
  font-weight: 700;
  outline: none;
}
.stepper--sm .stepper__btn {
  width: 28px;
  height: 28px;
  font-size: 1rem;
}
.stepper--sm .stepper__val {
  width: 32px;
  font-size: 0.9rem;
}
</style>
