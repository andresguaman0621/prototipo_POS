<script setup>
import { reactive, ref } from 'vue'
import { useCatalogStore } from '@/stores/catalog'
import { ICONO_CATEGORIA } from '@/data/seed'
import { leerImagenComoDataUrl } from '@/composables/useImageUpload'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import FoodThumb from '@/components/ui/FoodThumb.vue'
import Icon from '@/components/icons/Icon.vue'

const props = defineProps({
  producto: { type: Object, default: null }, // null = crear
})
const emit = defineEmits(['close'])
const catalog = useCatalogStore()

const esEdicion = !!props.producto

const form = reactive({
  nombre: props.producto?.nombre || '',
  descripcion: props.producto?.descripcion || '',
  precio: props.producto?.precio ?? null,
  categoria: props.producto?.categoria || catalog.categorias[0],
  icon: props.producto?.icon || ICONO_CATEGORIA[catalog.categorias[0]],
  color: props.producto?.color || '#e6f4ec',
  imagen: props.producto?.imagen || '',
  activo: props.producto?.activo ?? true,
})

// Placeholders genéricos (respaldo cuando no hay foto)
const iconos = ['soup', 'plate', 'drink', 'dessert', 'extra', 'combo']
const colores = ['#e6f4ec', '#fdf0e0', '#f6d9b3', '#d7ecd0', '#cfe4ee', '#f6cdd8', '#f3e8f6', '#f4e6c0']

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

function guardar() {
  if (!form.nombre.trim() || form.precio == null) return
  const data = {
    nombre: form.nombre.trim(),
    descripcion: form.descripcion.trim(),
    precio: +Number(form.precio).toFixed(2),
    categoria: form.categoria,
    icon: form.icon,
    color: form.color,
    imagen: form.imagen,
    activo: form.activo,
  }
  if (esEdicion) catalog.actualizarProducto(props.producto.id, data)
  else catalog.crearProducto(data)
  emit('close')
}
</script>

<template>
  <BaseModal
    :title="esEdicion ? 'Editar producto' : 'Nuevo producto'"
    subtitle="Sube una foto real del producto o usa el ícono de respaldo."
    size="lg"
    @close="emit('close')"
  >
    <div class="form">
      <!-- Vista previa + carga de imagen -->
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
        <span v-else class="preview__hint">JPG o PNG</span>
      </div>

      <div class="fields">
        <div>
          <label class="field-label">Nombre *</label>
          <input class="input" v-model="form.nombre" placeholder="Ej. Arroz con pollo" />
        </div>
        <div>
          <label class="field-label">Descripción</label>
          <input class="input" v-model="form.descripcion" placeholder="Breve descripción del plato" />
        </div>
        <div class="row">
          <div>
            <label class="field-label">Precio (USD) *</label>
            <input class="input" v-model="form.precio" type="number" min="0" step="0.25" placeholder="0.00" />
          </div>
          <div>
            <label class="field-label">Categoría</label>
            <select class="input" v-model="form.categoria">
              <option v-for="c in catalog.categorias" :key="c" :value="c">{{ c }}</option>
            </select>
          </div>
        </div>

        <div>
          <label class="field-label">Ícono de respaldo (si no hay foto)</label>
          <div class="picker">
            <button
              v-for="i in iconos"
              :key="i"
              class="picker__item"
              :class="{ 'picker__item--on': form.icon === i }"
              @click="form.icon = i"
            >
              <Icon :name="i" :size="18" />
            </button>
          </div>
        </div>
        <div>
          <label class="field-label">Color de fondo (respaldo)</label>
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
          <span>Producto activo (visible para el cajero)</span>
        </label>
      </div>
    </div>

    <template #footer>
      <BaseButton variant="ghost" @click="emit('close')">Cancelar</BaseButton>
      <BaseButton variant="primary" @click="guardar">
        {{ esEdicion ? 'Guardar cambios' : 'Crear producto' }}
      </BaseButton>
    </template>
  </BaseModal>
</template>

<style scoped>
.form {
  display: grid;
  grid-template-columns: 180px 1fr;
  gap: 20px;
}
.preview {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}
.hidden-file {
  display: none;
}
.preview__hint {
  font-size: 0.75rem;
  color: var(--text-soft);
  text-align: center;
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
.fields {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.picker {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.picker__item {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text-muted);
  background: var(--surface);
}
.picker__item--on {
  border-color: var(--brand-primary);
  background: var(--brand-primary-soft);
  color: var(--brand-primary-dark);
}
.swatch {
  width: 34px;
  height: 34px;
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
@media (max-width: 620px) {
  .form {
    grid-template-columns: 1fr;
  }
}
</style>
