<script setup>
/* Set de iconos SVG propios (estilo lineal, un solo color = currentColor).
   Centraliza todos los pictogramas de la app para mantener un look consistente
   y evitar el uso de emojis. */
defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 20 },
})
</script>

<template>
  <svg
    class="icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <template v-if="name === 'store'">
      <path d="M4 9.5 5.5 4h13L20 9.5" />
      <path d="M4 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" />
      <path d="M5 9.5V20h14V9.5" />
      <path d="M9.5 20v-5h5v5" />
    </template>

    <template v-else-if="name === 'dashboard'">
      <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.4" />
      <rect x="13" y="3.5" width="7.5" height="4.5" rx="1.4" />
      <rect x="13" y="10" width="7.5" height="10.5" rx="1.4" />
      <rect x="3.5" y="13" width="7.5" height="7.5" rx="1.4" />
    </template>

    <template v-else-if="name === 'plate'">
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4" />
    </template>

    <template v-else-if="name === 'combo'">
      <path d="M3.5 8 12 4l8.5 4-8.5 4-8.5-4Z" />
      <path d="M3.5 8v8L12 20l8.5-4V8" />
      <path d="M12 12v8" />
    </template>

    <template v-else-if="name === 'receipt'">
      <path d="M6 3h12v18l-2.5-1.5L13 21l-2.5-1.5L8 21l-2-1.5Z" />
      <path d="M8.5 8h7M8.5 11.5h7M8.5 15h4.5" />
    </template>

    <template v-else-if="name === 'chart'">
      <path d="M4 20V10M10 20V4M16 20v-7M4 20h16" />
    </template>

    <template v-else-if="name === 'cart'">
      <circle cx="9.5" cy="19.5" r="1.4" />
      <circle cx="17" cy="19.5" r="1.4" />
      <path d="M3 4h2l2 12.2h11.2L20 8H7.4" />
    </template>

    <template v-else-if="name === 'logout'">
      <path d="M9 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H9" />
      <path d="M14 8l4 4-4 4" />
      <path d="M18 12H9" />
    </template>

    <template v-else-if="name === 'crown'">
      <path d="M4 18h16l-1.4-8.2L14 13l-2-6-2 6-4.6-3.2L4 18Z" />
    </template>

    <template v-else-if="name === 'cash'">
      <rect x="2.5" y="6" width="19" height="12" rx="1.6" />
      <circle cx="12" cy="12" r="3" />
      <path d="M5.5 9v.01M18.5 15v.01" />
    </template>

    <template v-else-if="name === 'bank'">
      <path d="M3.5 9.5 12 4l8.5 5.5" />
      <path d="M5 10v9M9.5 10v9M14.5 10v9M19 10v9" />
      <path d="M3.5 19h17" />
    </template>

    <template v-else-if="name === 'soup'">
      <path d="M4 11h16a8 8 0 0 1-8 8 8 8 0 0 1-8-8Z" />
      <path d="M9 11V6M12 11V5M15 11V6" />
    </template>

    <template v-else-if="name === 'drink'">
      <path d="M7 3h10l-1.2 15.5a2 2 0 0 1-2 1.8h-3.6a2 2 0 0 1-2-1.8Z" />
      <path d="M5.5 8h13" />
    </template>

    <template v-else-if="name === 'dessert'">
      <path d="M4 20h16" />
      <path d="M6 20 8.5 9a3.5 3.5 0 0 1 7 0L18 20" />
      <path d="M9 13h6" />
    </template>

    <template v-else-if="name === 'extra'">
      <path d="M12 3c3 3.2 5.5 6.7 5.5 10a5.5 5.5 0 1 1-11 0C6.5 9.7 9 6.2 12 3Z" />
    </template>

    <template v-else-if="name === 'edit'">
      <path d="M4 20h4L18.5 9.5a2 2 0 0 0 0-2.8l-1.2-1.2a2 2 0 0 0-2.8 0L4 15.5Z" />
      <path d="M13.5 6.5l4 4" />
    </template>

    <template v-else-if="name === 'trash'">
      <path d="M5 7h14M10 7V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2" />
      <path d="M7 7l1 13h8l1-13" />
      <path d="M10 11v6M14 11v6" />
    </template>

    <template v-else-if="name === 'power'">
      <path d="M12 4v7" />
      <path d="M7 6.5a7 7 0 1 0 10 0" />
    </template>

    <template v-else-if="name === 'check'">
      <path d="M4.5 12.5l5 5 10-11" />
    </template>

    <template v-else-if="name === 'plus'">
      <path d="M12 4.5v15M4.5 12h15" />
    </template>

    <template v-else-if="name === 'search'">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-4.3-4.3" />
    </template>

    <template v-else-if="name === 'close'">
      <path d="M5 5l14 14M19 5 5 19" />
    </template>

    <template v-else-if="name === 'warning'">
      <path d="M12 3.5 21 19.5H3Z" />
      <path d="M12 9.5v5M12 17.5v.01" />
    </template>

    <template v-else-if="name === 'arrow-right'">
      <path d="M4 12h16M14 6l6 6-6 6" />
    </template>

    <template v-else-if="name === 'menu'">
      <path d="M4 6.5h16M4 12h16M4 17.5h16" />
    </template>

    <template v-else-if="name === 'printer'">
      <path d="M7 8.5V4h10v4.5" />
      <rect x="4" y="8.5" width="16" height="8" rx="1.4" />
      <path d="M7 14h10v6H7z" />
      <path d="M8 11h.01" />
    </template>

    <template v-else-if="name === 'register'">
      <rect x="3.5" y="9.5" width="17" height="11" rx="1.4" />
      <path d="M6 9.5V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3.5" />
      <path d="M8 14h3M13 14h3M8 17.5h8" />
    </template>

    <template v-else-if="name === 'users'">
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19.5a5.5 5.5 0 0 1 11 0" />
      <path d="M15.5 5.2A3.2 3.2 0 0 1 16 11.5" />
      <path d="M15 14.2c2.5.4 4.5 2.4 5 5.3" />
    </template>

    <template v-else-if="name === 'upload'">
      <path d="M12 15V4M8 8l4-4 4 4" />
      <path d="M4.5 15v3.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V15" />
    </template>

    <template v-else-if="name === 'refresh'">
      <path d="M4.5 12a7.5 7.5 0 0 1 12.6-5.5L19.5 8" />
      <path d="M19.5 4v4h-4" />
      <path d="M19.5 12a7.5 7.5 0 0 1-12.6 5.5L4.5 16" />
      <path d="M4.5 20v-4h4" />
    </template>
  </svg>
</template>

<style scoped>
.icon {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
}
</style>
