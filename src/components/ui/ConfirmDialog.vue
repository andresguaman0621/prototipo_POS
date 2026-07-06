<script setup>
import BaseModal from './BaseModal.vue'
import BaseButton from './BaseButton.vue'

defineProps({
  title: { type: String, default: 'Confirmar' },
  message: { type: String, default: '' },
  confirmText: { type: String, default: 'Confirmar' },
  cancelText: { type: String, default: 'Cancelar' },
  variant: { type: String, default: 'danger' },
})
const emit = defineEmits(['confirm', 'cancel'])
</script>

<template>
  <BaseModal :title="title" size="sm" @close="emit('cancel')">
    <p class="msg">{{ message }}</p>
    <template #footer>
      <BaseButton variant="ghost" @click="emit('cancel')">{{ cancelText }}</BaseButton>
      <BaseButton :variant="variant" @click="emit('confirm')">{{ confirmText }}</BaseButton>
    </template>
  </BaseModal>
</template>

<style scoped>
.msg {
  color: var(--text-muted);
  line-height: 1.55;
}
</style>
