<script setup>
import { ref, computed } from 'vue'
import { useCatalogStore } from '@/stores/catalog'
import { formatMoney } from '@/composables/useCurrency'
import FoodThumb from '@/components/ui/FoodThumb.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ProductFormModal from '@/components/admin/ProductFormModal.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import Icon from '@/components/icons/Icon.vue'

const catalog = useCatalogStore()

const busqueda = ref('')
const filtroCat = ref('Todas')
const editando = ref(null) // objeto producto | 'nuevo' | null
const aEliminar = ref(null)

const categorias = computed(() => ['Todas', ...catalog.categorias])

const lista = computed(() => {
  let l = catalog.productos
  if (filtroCat.value !== 'Todas') l = l.filter((p) => p.categoria === filtroCat.value)
  if (busqueda.value.trim()) {
    const q = busqueda.value.toLowerCase()
    l = l.filter((p) => p.nombre.toLowerCase().includes(q))
  }
  return l
})

function nuevo() {
  editando.value = 'nuevo'
}
function editar(p) {
  editando.value = p
}
function confirmarEliminar() {
  catalog.eliminarProducto(aEliminar.value.id)
  aEliminar.value = null
}
</script>

<template>
  <div>
    <header class="page-head">
      <div>
        <h1 class="section-title">Productos</h1>
        <p class="section-sub">Gestiona el catálogo: crea, edita, activa/desactiva o elimina.</p>
      </div>
      <BaseButton variant="primary" @click="nuevo"><Icon name="plus" :size="16" /> Nuevo producto</BaseButton>
    </header>

    <div class="toolbar card">
      <input class="input" v-model="busqueda" placeholder="Buscar producto…" style="max-width: 260px" />
      <div class="chips">
        <button
          v-for="c in categorias"
          :key="c"
          class="chip"
          :class="{ 'chip--on': filtroCat === c }"
          @click="filtroCat = c"
        >
          {{ c }}
        </button>
      </div>
    </div>

    <div class="card tablewrap">
      <table class="table">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Categoría</th>
            <th class="num">Precio</th>
            <th>Estado</th>
            <th class="acts">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in lista" :key="p.id" :class="{ 'row--off': !p.activo }">
            <td>
              <div class="prod">
                <FoodThumb :icon="p.icon" :color="p.color" :imagen="p.imagen" size="sm" />
                <div>
                  <strong>{{ p.nombre }}</strong>
                  <span>{{ p.descripcion }}</span>
                </div>
              </div>
            </td>
            <td>{{ p.categoria }}</td>
            <td class="num">{{ formatMoney(p.precio) }}</td>
            <td>
              <span class="badge" :class="p.activo ? 'badge--on' : 'badge--off'">
                {{ p.activo ? '● Activo' : '○ Inactivo' }}
              </span>
            </td>
            <td class="acts">
              <button class="iconbtn" title="Editar" @click="editar(p)">
                <Icon name="edit" :size="16" />
              </button>
              <button class="iconbtn" :title="p.activo ? 'Desactivar' : 'Activar'" @click="catalog.toggleProducto(p.id)">
                <Icon name="power" :size="16" />
              </button>
              <button class="iconbtn iconbtn--danger" title="Eliminar" @click="aEliminar = p">
                <Icon name="trash" :size="16" />
              </button>
            </td>
          </tr>
          <tr v-if="!lista.length">
            <td colspan="5" class="empty">No hay productos que coincidan.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <ProductFormModal
      v-if="editando"
      :producto="editando === 'nuevo' ? null : editando"
      @close="editando = null"
    />
    <ConfirmDialog
      v-if="aEliminar"
      title="Eliminar producto"
      :message="`¿Eliminar «${aEliminar.nombre}»? Se quitará también de los combos que lo incluyan. Esta acción no se puede deshacer.`"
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
.toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.chip {
  padding: 6px 14px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border);
  background: var(--surface);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-muted);
}
.chip--on {
  background: var(--brand-primary-soft);
  border-color: var(--brand-primary);
  color: var(--brand-primary-dark);
}
.table {
  width: 100%;
  border-collapse: collapse;
}
.table th {
  text-align: left;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-soft);
  padding: 14px 16px;
  border-bottom: 1px solid var(--border);
}
.table td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--surface-2);
  vertical-align: middle;
}
.num {
  text-align: right;
  font-weight: 700;
}
.acts {
  text-align: right;
  white-space: nowrap;
}
.row--off {
  opacity: 0.55;
}
.prod {
  display: flex;
  align-items: center;
  gap: 12px;
}
.prod strong {
  display: block;
  font-size: 0.92rem;
}
.prod span {
  font-size: 0.76rem;
  color: var(--text-muted);
}
.iconbtn {
  padding: 6px 8px;
  border-radius: var(--radius-sm);
  font-size: 1rem;
}
.iconbtn:hover {
  background: var(--surface-2);
}
.iconbtn--danger:hover {
  background: var(--danger-soft);
}
.empty {
  text-align: center;
  color: var(--text-soft);
  padding: 40px;
}
.tablewrap {
  overflow-x: auto;
}

@media (max-width: 640px) {
  .page-head {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  .table {
    min-width: 620px;
  }
}
</style>
