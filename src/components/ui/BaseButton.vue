<script setup>
defineProps({
  variant: { type: String, default: 'primary' }, // primary | accent | ghost | danger | soft
  size: { type: String, default: 'md' }, // sm | md | lg
  block: { type: Boolean, default: false },
})
</script>

<template>
  <button
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block }]"
  >
    <slot />
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-weight: 600;
  border-radius: var(--radius-sm);
  transition: transform 0.05s, background 0.15s, box-shadow 0.15s, opacity 0.15s;
  white-space: nowrap;
}
.btn:active {
  transform: translateY(1px);
}
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.btn--block {
  width: 100%;
}

/* sizes */
.btn--sm {
  padding: 6px 12px;
  font-size: 0.82rem;
}
.btn--md {
  padding: 10px 16px;
  font-size: 0.92rem;
}
.btn--lg {
  padding: 14px 20px;
  font-size: 1.05rem;
}

/* variants */
.btn--primary {
  background: var(--brand-primary);
  color: #fff;
}
.btn--primary:hover:not(:disabled) {
  background: var(--brand-primary-dark);
}
.btn--accent {
  background: var(--brand-accent);
  color: #fff;
}
.btn--accent:hover:not(:disabled) {
  background: var(--brand-accent-dark);
}
.btn--ghost {
  background: transparent;
  color: var(--text-muted);
  border: 1px solid var(--border);
}
.btn--ghost:hover:not(:disabled) {
  background: var(--surface-2);
  color: var(--text);
}
.btn--soft {
  background: var(--brand-primary-soft);
  color: var(--brand-primary-dark);
}
.btn--soft:hover:not(:disabled) {
  background: #d8ecdf;
}
.btn--danger {
  background: var(--danger);
  color: #fff;
}
.btn--danger:hover:not(:disabled) {
  filter: brightness(0.95);
}
</style>
