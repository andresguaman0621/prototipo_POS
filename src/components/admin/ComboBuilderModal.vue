<script setup>
import { reactive, computed, ref } from 'vue'
import { useCatalogStore } from '@/stores/catalog'
import { formatMoney } from '@/composables/useCurrency'
import { leerImagenComoDataUrl } from '@/composables/useImageUpload'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import FoodThumb from '@/components/ui/FoodThumb.vue'
import Icon from '@/components/icons/Icon.vue'

const props = defineProps({
  combo: { type: Object, default: null },
})
const emit = defineEmits(['close'])
const catalog = useCatalogStore()

const esEdicion = !!props.combo

const form = reactive({
  nombre: props.combo?.nombre || '',
  descripcion: props.combo?.descripcion || '',
  precio: props.combo?.precio ?? null,
  items: props.combo ? [...props.combo.items] : [],
  icon: 'combo',
  color: props.combo?.color || '#e6f4ec',
  imagen: props.combo?.imagen || '',
  activo: props.combo?.activo ?? true,
})

const colores = ['#e6f4ec', '#fdf0e0', '#e0eef5', '#f3e8f6', '#f4e6c0']

const fileInput = ref(null)
const subiendo = ref(false)
const errorImagen = ref('')

function elegirArchivo() {
  fileInput.value?.click()
}
async function onArchivo(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  errorImagen.value = ''
  subiendo.value = true
  try {
    form.imagen = await leerImagenComoDataUrl(file)
  } catch (err) {
    errorImagen.value = err.message
  } finally {
    subiendo.value = false
  }
}
function quitarImagen() {
  form.imagen = ''
}

// Productos agrupados por categoría para selección
const porCategoria = computed(() =>
  catalog.categorias.map((cat) => ({
    cat,
    productos: catalog.productos.filter((p) => p.categoria === cat),
  })),
)

function toggleItem(id) {
  const i = form.items.indexOf(id)
  if (i >= 0) form.items.splice(i, 1)
  else form.items.push(id)
}

const sumaIndividual = computed(() =>
  form.items.reduce((s, id) => s + (catalog.productoById(id)?.precio || 0), 0),
)
const ahorro = computed(() =>
  form.precio != null ? +(sumaIndividual.value - Number(form.precio)).toFixed(2) : 0,
)

function guardar() {
  if (!form.nombre.trim() || form.precio == null || form.items.length === 0) return
  const data = {
    nombre: form.nombre.trim(),
    descripcion: form.descripcion.trim(),
    precio: +Number(form.precio).toFixed(2),
    items: [...form.items],
    icon: form.icon,
    color: form.color,
    imagen: form.imagen,
    activo: form.activo,
  }
  if (esEdicion) catalog.actualizarCombo(props.combo.id, data)
  else catalog.crearCombo(data)
  emit('close')
}
</script>

<template>
  <BaseModal
    :title="esEdicion ? 'Editar combo' : 'Nuevo combo'"
    subtitle="Selecciona los productos que forman el combo y fija un precio propio."
    size="lg"
    @close="emit('close')"
  >
    <div class="builder">
      <!-- Config del combo -->
      <div class="builder__config">
        <div class="preview">
          <FoodThumb :icon="form.icon" :color="form.color" :imagen="form.imagen" />
          <input ref="fileInput" type="file" accept="image/*" class="hidden-file" @change="onArchivo" />
          <BaseButton variant="soft" size="sm" block :disabled="subiendo" @click="elegirArchivo">
            <Icon name="upload" :size="14" />
            {{ subiendo ? 'Procesando…' : form.imagen ? 'Cambiar foto' : 'Subir foto' }}
          </BaseButton>
          <button v-if="form.imagen" type="button" class="preview__remove" @click="quitarImagen">
            Quitar foto
          </button>
          <p v-if="errorImagen" class="preview__error">{{ errorImagen }}</p>
        </div>
        <div>
          <label class="field-label">Nombre del combo *</label>
          <input class="input" v-model="form.nombre" placeholder="Ej. Almuerzo Ejecutivo" />
        </div>
        <div>
          <label class="field-label">Descripción</label>
          <input class="input" v-model="form.descripcion" placeholder="Qué incluye el combo" />
        </div>
        <div>
          <label class="field-label">Color (respaldo si no hay foto)</label>
          <div class="picker">
            <button
              v-for="c in colores"
              :key="c"
              class="swatch"
              :class="{ 'swatch--on': form.color === c }"
              :style="{ background: c }"
              @click="form.color = c"
            />
          </div>
        </div>
        <label class="checkline">
          <input type="checkbox" v-model="form.activo" />
          <span>Combo activo</span>
        </label>
      </div>

      <!-- Selección de productos -->
      <div class="builder__products">
        <label class="field-label">Productos del combo ({{ form.items.length }} seleccionados)</label>
        <div class="prodlist">
          <div v-for="grupo in porCategoria" :key="grupo.cat">
            <span class="prodlist__cat">{{ grupo.cat }}</span>
            <button
              v-for="p in grupo.productos"
              :key="p.id"
              class="prow"
              :class="{ 'prow--on': form.items.includes(p.id) }"
              @click="toggleItem(p.id)"
            >
              <span class="prow__check">
                <Icon v-if="form.items.includes(p.id)" name="check" :size="12" />
              </span>
              <FoodThumb :icon="p.icon" :color="p.color" :imagen="p.imagen" size="sm" />
              <span class="prow__name">{{ p.nombre }}</span>
              <span class="prow__price">{{ formatMoney(p.precio) }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Precio y ahorro -->
    <div class="pricing">
      <div>
        <label class="field-label">Precio del combo (USD) *</label>
        <input class="input input--price" v-model="form.precio" type="number" min="0" step="0.25" placeholder="0.00" />
      </div>
      <div class="pricing__calc">
        <div class="pricing__row">
          <span>Suma individual</span><strong>{{ formatMoney(sumaIndividual) }}</strong>
        </div>
        <div class="pricing__row pricing__row--save" :class="{ 'is-neg': ahorro < 0 }">
          <span>{{ ahorro >= 0 ? 'Ahorro para el cliente' : 'Sobreprecio' }}</span>
          <strong>{{ formatMoney(Math.abs(ahorro)) }}</strong>
        </div>
      </div>
    </div>

    <template #footer>
      <BaseButton variant="ghost" @click="emit('close')">Cancelar</BaseButton>
      <BaseButton variant="primary" :disabled="form.items.length === 0" @click="guardar">
        {{ esEdicion ? 'Guardar cambios' : 'Crear combo' }}
      </BaseButton>
    </template>
  </BaseModal>
</template>

<style scoped>
.builder {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 22px;
}
.builder__config {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.preview {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.hidden-file {
  display: none;
}
.preview__remove {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--danger);
  text-align: center;
  padding: 4px;
}
.preview__remove:hover {
  text-decoration: underline;
}
.preview__error {
  font-size: 0.75rem;
  color: var(--danger);
  text-align: center;
}
.picker {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.picker__item {
  width: 38px;
  height: 38px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 1.1rem;
  background: var(--surface);
}
.picker__item--on {
  border-color: var(--brand-primary);
  background: var(--brand-primary-soft);
}
.swatch {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid var(--border);
}
.swatch--on {
  border-color: var(--brand-primary-dark);
  box-shadow: 0 0 0 2px var(--brand-primary-soft);
}
.checkline {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  color: var(--text-muted);
  cursor: pointer;
}
.checkline input {
  width: 16px;
  height: 16px;
  accent-color: var(--brand-primary);
}
.prodlist {
  max-height: 340px;
  overflow-y: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.prodlist__cat {
  display: block;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 700;
  color: var(--text-soft);
  padding: 8px 6px 4px;
}
.prow {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  border-radius: var(--radius-sm);
  transition: background 0.15s;
}
.prow:hover {
  background: var(--surface-2);
}
.prow--on {
  background: var(--brand-primary-soft);
}
.prow__check {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid var(--border);
  display: grid;
  place-items: center;
  font-size: 0.75rem;
  font-weight: 800;
  color: #fff;
}
.prow--on .prow__check {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
}
.prow__name {
  flex: 1;
  text-align: left;
  font-size: 0.88rem;
  font-weight: 600;
}
.prow__price {
  font-size: 0.82rem;
  color: var(--text-muted);
  font-weight: 700;
}
.pricing {
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  align-items: center;
}
.input--price {
  font-size: 1.4rem;
  font-weight: 800;
  text-align: center;
}
.pricing__calc {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.pricing__row {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  color: var(--text-muted);
}
.pricing__row--save {
  color: var(--brand-primary-dark);
  font-weight: 700;
}
.pricing__row--save.is-neg {
  color: var(--danger);
}
@media (max-width: 640px) {
  .builder,
  .pricing {
    grid-template-columns: 1fr;
  }
}
</style>
