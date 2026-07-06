<script setup>
import { reactive, ref } from 'vue'
import { useUsersStore } from '@/stores/users'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import Icon from '@/components/icons/Icon.vue'

const props = defineProps({
  usuario: { type: Object, default: null }, // null = crear
})
const emit = defineEmits(['close'])
const users = useUsersStore()

const esEdicion = !!props.usuario

const form = reactive({
  nombre: props.usuario?.nombre || '',
  usuario: props.usuario?.usuario || '',
  clave: props.usuario?.clave || '',
  rol: props.usuario?.rol || 'cajero',
  activo: props.usuario?.activo ?? true,
})

const error = ref('')

function guardar() {
  error.value = ''
  if (!form.nombre.trim() || !form.usuario.trim() || !form.clave.trim()) {
    error.value = 'Completa nombre, usuario y contraseña.'
    return
  }
  const data = {
    nombre: form.nombre.trim(),
    usuario: form.usuario.trim(),
    clave: form.clave.trim(),
    rol: form.rol,
    activo: form.activo,
  }
  const res = esEdicion ? users.actualizar(props.usuario.id, data) : users.crear(data)
  if (!res.ok) {
    error.value = res.error
    return
  }
  emit('close')
}
</script>

<template>
  <BaseModal
    :title="esEdicion ? 'Editar usuario' : 'Nuevo usuario'"
    subtitle="La contraseña queda visible en pantalla, como corresponde a este prototipo de demostración."
    @close="emit('close')"
  >
    <div class="fields">
      <div>
        <label class="field-label">Nombre completo *</label>
        <input class="input" v-model="form.nombre" placeholder="Ej. Carlos Ruiz" />
      </div>
      <div class="row">
        <div>
          <label class="field-label">Usuario *</label>
          <input class="input" v-model="form.usuario" placeholder="usuario" autocomplete="off" />
        </div>
        <div>
          <label class="field-label">Contraseña *</label>
          <input class="input" v-model="form.clave" placeholder="clave" autocomplete="off" />
        </div>
      </div>

      <div>
        <label class="field-label">Rol</label>
        <div class="roles">
          <button
            type="button"
            class="role"
            :class="{ 'role--on': form.rol === 'cajero' }"
            @click="form.rol = 'cajero'"
          >
            <Icon name="cart" :size="18" /> Cajero
          </button>
          <button
            type="button"
            class="role"
            :class="{ 'role--on': form.rol === 'admin' }"
            @click="form.rol = 'admin'"
          >
            <Icon name="crown" :size="18" /> Administrador
          </button>
        </div>
      </div>

      <label class="checkline">
        <input type="checkbox" v-model="form.activo" />
        <span>Usuario activo (puede iniciar sesión)</span>
      </label>

      <p v-if="error" class="error"><Icon name="warning" :size="14" /> {{ error }}</p>
    </div>

    <template #footer>
      <BaseButton variant="ghost" @click="emit('close')">Cancelar</BaseButton>
      <BaseButton variant="primary" @click="guardar">
        {{ esEdicion ? 'Guardar cambios' : 'Crear usuario' }}
      </BaseButton>
    </template>
  </BaseModal>
</template>

<style scoped>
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
.roles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.role {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border: 2px solid var(--border);
  border-radius: var(--radius);
  font-weight: 700;
  color: var(--text-muted);
  transition: all 0.15s;
}
.role:hover {
  border-color: var(--brand-primary);
}
.role--on {
  border-color: var(--brand-primary);
  background: var(--brand-primary-soft);
  color: var(--brand-primary-dark);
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
.error {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--danger);
  font-size: 0.85rem;
  font-weight: 600;
}
</style>
