<script setup>
import { ref } from 'vue'
import { useCatalogStore } from '@/stores/catalog'
import { formatMoney } from '@/composables/useCurrency'
import FoodThumb from '@/components/ui/FoodThumb.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ComboBuilderModal from '@/components/admin/ComboBuilderModal.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import Icon from '@/components/icons/Icon.vue'

const catalog = useCatalogStore()

const editando = ref(null) // combo | 'nuevo' | null
const aEliminar = ref(null)

function nombresItems(combo) {
  return combo.items
    .map((id) => catalog.productoById(id)?.nombre)
    .filter(Boolean)
    .join(' · ')
}
function confirmarEliminar() {
  catalog.eliminarCombo(aEliminar.value.id)
  aEliminar.value = null
}
</script>

<template>
  <div>
    <header class="page-head">
      <div>
        <h1 class="section-title">Combos</h1>
        <p class="section-sub">Arma combos con varios productos y un precio propio.</p>
      </div>
      <BaseButton variant="primary" @click="editando = 'nuevo'"><Icon name="plus" :size="16" /> Nuevo combo</BaseButton>
    </header>

    <div class="combos">
      <article v-for="c in catalog.combos" :key="c.id" class="combo card" :class="{ 'combo--off': !c.activo }">
        <div class="combo__top">
          <FoodThumb :icon="c.icon" :color="c.color" :imagen="c.imagen" size="lg" />
          <span class="badge" :class="c.activo ? 'badge--on' : 'badge--off'">
            {{ c.activo ? '● Activo' : '○ Inactivo' }}
          </span>
        </div>
        <h3 class="combo__name">{{ c.nombre }}</h3>
        <p class="combo__desc">{{ c.descripcion }}</p>
        <div class="combo__items">
          <span class="combo__items-label">Incluye:</span>
          {{ nombresItems(c) }}
        </div>
        <div class="combo__pricing">
          <div>
            <span class="combo__price">{{ formatMoney(c.precio) }}</span>
            <span class="combo__save">
              ahorra {{ formatMoney(Math.max(0, catalog.precioIndividualCombo(c) - c.precio)) }}
            </span>
          </div>
        </div>
        <div class="combo__actions">
          <BaseButton variant="ghost" size="sm" @click="editando = c">
            <Icon name="edit" :size="14" /> Editar
          </BaseButton>
          <BaseButton variant="soft" size="sm" @click="catalog.toggleCombo(c.id)">
            {{ c.activo ? 'Desactivar' : 'Activar' }}
          </BaseButton>
          <button class="iconbtn iconbtn--danger" title="Eliminar" @click="aEliminar = c">
            <Icon name="trash" :size="16" />
          </button>
        </div>
      </article>

      <div v-if="!catalog.combos.length" class="empty card">Aún no hay combos. Crea el primero.</div>
    </div>

    <ComboBuilderModal
      v-if="editando"
      :combo="editando === 'nuevo' ? null : editando"
      @close="editando = null"
    />
    <ConfirmDialog
      v-if="aEliminar"
      title="Eliminar combo"
      :message="`¿Eliminar el combo «${aEliminar.nombre}»? Esta acción no se puede deshacer.`"
      confirm-text="Eliminar"
      @confirm="confirmarEliminar"
      @cancel="aEliminar = null"
    />
  </div>
</template>

<style scoped>
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
.combos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 18px;
}
.combo {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.combo--off {
  opacity: 0.6;
}
.combo__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}
.combo__name {
  font-size: 1.1rem;
}
.combo__desc {
  font-size: 0.82rem;
  color: var(--text-muted);
  line-height: 1.4;
}
.combo__items {
  font-size: 0.8rem;
  color: var(--text);
  background: var(--surface-2);
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  line-height: 1.4;
}
.combo__items-label {
  font-weight: 700;
  color: var(--text-muted);
}
.combo__pricing {
  margin-top: auto;
  padding-top: 6px;
}
.combo__price {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--brand-primary-dark);
}
.combo__save {
  font-size: 0.78rem;
  color: var(--brand-accent-dark);
  font-weight: 700;
  margin-left: 8px;
}
.combo__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--surface-2);
}
.combo__actions > :first-child {
  flex: 1;
}
.iconbtn {
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  font-size: 1rem;
}
.iconbtn--danger:hover {
  background: var(--danger-soft);
}
.empty {
  padding: 40px;
  text-align: center;
  color: var(--text-soft);
  grid-column: 1 / -1;
}

@media (max-width: 640px) {
  .page-head {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
}
</style>
