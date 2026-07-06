<script setup>
import Icon from '@/components/icons/Icon.vue'

const props = defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  size: { type: String, default: 'md' }, // sm | md | lg
  closable: { type: Boolean, default: true },
})
const emit = defineEmits(['close'])

function onOverlayClick() {
  if (props.closable) emit('close')
}
</script>

<template>
  <teleport to="body">
    <div class="overlay" @mousedown.self="onOverlayClick">
      <div class="modal" :class="`modal--${size}`" role="dialog" aria-modal="true">
        <header class="modal__head">
          <div>
            <h3 class="modal__title">{{ title }}</h3>
            <p v-if="subtitle" class="modal__sub">{{ subtitle }}</p>
          </div>
          <button v-if="closable" class="modal__close" aria-label="Cerrar" @click="emit('close')">
            <Icon name="close" :size="16" />
          </button>
        </header>
        <div class="modal__body">
          <slot />
        </div>
        <footer v-if="$slots.footer" class="modal__foot">
          <slot name="footer" />
        </footer>
      </div>
    </div>
  </teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(20, 30, 26, 0.42);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 100;
  animation: fade 0.15s ease;
}
.modal {
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  width: 100%;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  animation: pop 0.16s ease;
}
.modal--sm {
  max-width: 420px;
}
.modal--md {
  max-width: 560px;
}
.modal--lg {
  max-width: 780px;
}
.modal__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 22px 14px;
  border-bottom: 1px solid var(--border);
}
.modal__title {
  font-size: 1.15rem;
}
.modal__sub {
  color: var(--text-muted);
  font-size: 0.85rem;
  margin-top: 2px;
}
.modal__close {
  color: var(--text-muted);
  font-size: 1.1rem;
  border-radius: var(--radius-sm);
  width: 32px;
  height: 32px;
  flex-shrink: 0;
}
.modal__close:hover {
  background: var(--surface-2);
  color: var(--text);
}
.modal__body {
  padding: 20px 22px;
  overflow-y: auto;
}
.modal__foot {
  padding: 14px 22px 20px;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
@media (max-width: 480px) {
  .overlay {
    padding: 0;
    align-items: flex-end;
  }
  .modal {
    max-width: 100% !important;
    width: 100%;
    max-height: 92vh;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  }
  .modal__head {
    padding: 16px 16px 12px;
  }
  .modal__body {
    padding: 16px;
  }
  .modal__foot {
    padding: 12px 16px 16px;
    flex-wrap: wrap;
  }
  .modal__foot > * {
    flex: 1 1 auto;
  }
}
@keyframes fade {
  from {
    opacity: 0;
  }
}
@keyframes pop {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.98);
  }
}
</style>
