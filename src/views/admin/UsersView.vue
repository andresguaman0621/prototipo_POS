<script setup>
import { ref } from 'vue'
import { useUsersStore } from '@/stores/users'
import { useAuthStore } from '@/stores/auth'
import BaseButton from '@/components/ui/BaseButton.vue'
import Icon from '@/components/icons/Icon.vue'
import UserFormModal from '@/components/admin/UserFormModal.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'

const users = useUsersStore()
const auth = useAuthStore()

const editando = ref(null) // usuario | 'nuevo' | null
const aEliminar = ref(null)
const avisoError = ref('')

function nuevo() {
  editando.value = 'nuevo'
}
function editar(u) {
  editando.value = u
}
function toggle(u) {
  avisoError.value = ''
  const res = users.toggleActivo(u.id)
  if (!res.ok) avisoError.value = res.error
}
function confirmarEliminar() {
  avisoError.value = ''
  const res = users.eliminar(aEliminar.value.id)
  if (!res.ok) avisoError.value = res.error
  aEliminar.value = null
}
</script>

<template>
  <div>
    <header class="page-head">
      <div>
        <h1 class="section-title">Usuarios</h1>
        <p class="section-sub">Gestiona quién puede acceder al sistema y con qué rol.</p>
      </div>
      <BaseButton variant="primary" @click="nuevo"><Icon name="plus" :size="16" /> Nuevo usuario</BaseButton>
    </header>

    <p v-if="avisoError" class="aviso"><Icon name="warning" :size="15" /> {{ avisoError }}</p>

    <div class="card tablewrap">
      <table class="table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Usuario / Contraseña</th>
            <th>Rol</th>
            <th>Estado</th>
            <th class="acts">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in users.usuarios" :key="u.id" :class="{ 'row--off': !u.activo }">
            <td>
              <div class="userrow">
                <div class="userrow__avatar">{{ u.nombre.charAt(0) }}</div>
                <div>
                  <strong>{{ u.nombre }}</strong>
                  <span v-if="u.id === auth.userId" class="tag-you">tú</span>
                </div>
              </div>
            </td>
            <td class="mono">{{ u.usuario }} / {{ u.clave }}</td>
            <td>
              <span class="badge" :class="u.rol === 'admin' ? 'badge--transfer' : 'badge--on'">
                <Icon :name="u.rol === 'admin' ? 'crown' : 'cart'" :size="12" />
                {{ u.rol === 'admin' ? 'Administrador' : 'Cajero' }}
              </span>
            </td>
            <td>
              <span class="badge" :class="u.activo ? 'badge--on' : 'badge--off'">
                {{ u.activo ? '● Activo' : '○ Inactivo' }}
              </span>
            </td>
            <td class="acts">
              <button class="iconbtn" title="Editar" @click="editar(u)">
                <Icon name="edit" :size="16" />
              </button>
              <button class="iconbtn" :title="u.activo ? 'Desactivar' : 'Activar'" @click="toggle(u)">
                <Icon name="power" :size="16" />
              </button>
              <button class="iconbtn iconbtn--danger" title="Eliminar" @click="aEliminar = u">
                <Icon name="trash" :size="16" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <UserFormModal
      v-if="editando"
      :usuario="editando === 'nuevo' ? null : editando"
      @close="editando = null"
    />
    <ConfirmDialog
      v-if="aEliminar"
      title="Eliminar usuario"
      :message="`¿Eliminar a «${aEliminar.nombre}»? Esta acción no se puede deshacer.`"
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
.aviso {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--danger);
  background: var(--danger-soft);
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 16px;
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
.row--off {
  opacity: 0.55;
}
.mono {
  font-family: monospace;
  font-size: 0.85rem;
}
.acts {
  text-align: right;
  white-space: nowrap;
}
.userrow {
  display: flex;
  align-items: center;
  gap: 12px;
}
.userrow__avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--brand-accent);
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 800;
  flex-shrink: 0;
}
.userrow strong {
  font-size: 0.92rem;
}
.tag-you {
  margin-left: 6px;
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--brand-primary-dark);
  background: var(--brand-primary-soft);
  padding: 1px 6px;
  border-radius: var(--radius-pill);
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
    min-width: 600px;
  }
}
</style>
