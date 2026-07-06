<script setup>
import Icon from '@/components/icons/Icon.vue'

/* Logo de marca PLACEHOLDER.
   >>> CLIENTE: reemplace este bloque por su logotipo real (SVG o <img>).
   El isotipo y el nombre son marcadores de posición para la demo. */
const props = defineProps({
  size: { type: String, default: 'md' }, // sm | md | lg
  mono: { type: Boolean, default: false }, // versión para fondos de color
})
const markSize = { sm: 20, md: 24, lg: 30 }
</script>

<template>
  <div class="brand" :class="[`brand--${size}`, { 'brand--mono': mono }]">
    <div class="brand__mark" title="Reemplazable por el logo del cliente">
      <Icon name="store" :size="markSize[size]" />
    </div>
    <div class="brand__text">
      <span class="brand__name">Sabor Express</span>
      <span class="brand__tag">Punto de Venta</span>
    </div>
  </div>
</template>

<style scoped>
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.brand__mark {
  display: grid;
  place-items: center;
  background: var(--brand-primary);
  color: #fff;
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}
.brand__text {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}
.brand__name {
  font-weight: 800;
  letter-spacing: -0.3px;
}
.brand__tag {
  font-size: 0.68rem;
  color: var(--text-soft);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* sizes */
.brand--sm .brand__mark {
  width: 34px;
  height: 34px;
  font-size: 1.1rem;
}
.brand--sm .brand__name {
  font-size: 0.95rem;
}
.brand--md .brand__mark {
  width: 42px;
  height: 42px;
  font-size: 1.35rem;
}
.brand--md .brand__name {
  font-size: 1.1rem;
}
.brand--lg .brand__mark {
  width: 56px;
  height: 56px;
  font-size: 1.8rem;
  border-radius: var(--radius-lg);
}
.brand--lg .brand__name {
  font-size: 1.4rem;
}

/* mono (sobre fondos de color) */
.brand--mono .brand__mark {
  background: rgba(255, 255, 255, 0.2);
}
.brand--mono .brand__name,
.brand--mono .brand__tag {
  color: #fff;
}
.brand--mono .brand__tag {
  color: rgba(255, 255, 255, 0.75);
}
</style>
