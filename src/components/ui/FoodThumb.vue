<script setup>
import { computed, ref, watch } from 'vue'
import Icon from '@/components/icons/Icon.vue'

/* Miniatura de plato: muestra la fotografía real si existe (`imagen`);
   si no hay imagen (o falla al cargar), cae a un ícono SVG genérico sobre
   fondo de color como placeholder.
   >>> CLIENTE: el administrador sube/reemplaza la foto desde el formulario
   de Productos/Combos. */
const props = defineProps({
  icon: { type: String, default: 'plate' },
  color: { type: String, default: '#e6f4ec' },
  imagen: { type: String, default: '' },
  size: { type: String, default: 'md' }, // sm | md | lg
})

const iconSize = computed(() => ({ sm: 18, md: 34, lg: 26 }[props.size] || 24))
const fallo = ref(false)
watch(() => props.imagen, () => (fallo.value = false))
const mostrarImagen = computed(() => !!props.imagen && !fallo.value)
</script>

<template>
  <div class="thumb" :class="`thumb--${size}`" :style="mostrarImagen ? null : { background: color }">
    <img v-if="mostrarImagen" :src="imagen" alt="" class="thumb__img" @error="fallo = true" />
    <Icon v-else :name="icon" :size="iconSize" />
  </div>
</template>

<style scoped>
.thumb {
  display: grid;
  place-items: center;
  border-radius: var(--radius);
  flex-shrink: 0;
  color: var(--brand-primary-dark);
  overflow: hidden;
}
.thumb__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.thumb--sm {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
}
.thumb--md {
  width: 100%;
  aspect-ratio: 16 / 10;
}
.thumb--lg {
  width: 64px;
  height: 64px;
}
</style>
