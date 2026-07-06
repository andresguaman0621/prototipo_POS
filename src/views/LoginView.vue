<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUsersStore } from '@/stores/users'
import BrandLogo from '@/components/layout/BrandLogo.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import Icon from '@/components/icons/Icon.vue'

const auth = useAuthStore()
const users = useUsersStore()
const router = useRouter()

const usuario = ref('')
const clave = ref('')
const error = ref('')

const DESCRIPCION_ROL = {
  // admin: 'Gestiona catálogo, combos, usuarios, caja y reportes.',
  // cajero: 'Registra ventas de productos y combos, y cobra.',
}
const cuentasDemo = computed(() => users.activos)

function usar(cred) {
  usuario.value = cred.usuario
  clave.value = cred.clave
  error.value = ''
}

function entrar() {
  error.value = ''
  const res = auth.login(usuario.value, clave.value)
  if (!res.ok) {
    error.value = res.error
    return
  }
  router.push(res.homeRoute)
}
</script>

<template>
  <div class="login">
    <!-- Panel de marca (personalizable) -->
    <section class="login__brandside">
      <div class="brandside__top">
        <BrandLogo size="lg" mono />
      </div>
      <div class="brandside__hero">
        <h1>Tu almuerzo, servido en segundos.</h1>
        <p>
          Sistema de punto de venta ágil para tu negocio de comida. Vende platos individuales o
          combos, cobra en efectivo o transferencia y controla tu caja al instante.
        </p>
        <ul class="brandside__feats">
          <!-- <li><Icon name="combo" :size="18" /> Combos y platos individuales</li>
          <li><Icon name="cash" :size="18" /> Cálculo de cambio en tiempo real</li>
          <li><Icon name="chart" :size="18" /> Reportes y cuadre de caja</li> -->
        </ul>
      </div>
      <p class="brandside__note">

      </p>
    </section>

    <!-- Panel de acceso -->
    <section class="login__formside">
      <div class="formcard">
        <h2 class="formcard__title">Iniciar sesión</h2>
        <p class="formcard__sub">Ingresa con las credenciales de tu usuario.</p>

        <form @submit.prevent="entrar">
          <label class="field-label" for="u">Usuario</label>
          <input id="u" class="input" v-model="usuario" placeholder="usuario" autocomplete="off" />

          <label class="field-label" for="p" style="margin-top: 14px">Contraseña</label>
          <input id="p" class="input" v-model="clave" type="password" placeholder="••••••••" />

          <p v-if="error" class="formcard__error">
            <Icon name="warning" :size="15" /> {{ error }}
          </p>

          <BaseButton type="submit" size="lg" block style="margin-top: 18px">
            Entrar
          </BaseButton>
        </form>

        <div class="demo">
          <span class="demo__label">Credenciales de demostración</span>
          <button
            v-for="c in cuentasDemo"
            :key="c.usuario"
            type="button"
            class="democard"
            @click="usar(c)"
          >
            <span class="democard__role" :class="`democard__role--${c.rol}`">
              <Icon :name="c.rol === 'admin' ? 'crown' : 'cart'" :size="15" />
              {{ c.rol === 'admin' ? 'Administrador' : 'Cajero' }}
            </span>
            <span class="democard__creds">
              <code>{{ c.usuario }}</code> / <code>{{ c.clave }}</code>
            </span>
            <span class="democard__desc">{{ DESCRIPCION_ROL[c.rol] }}</span>
            <span class="democard__use">
              Usar <Icon name="arrow-right" :size="14" />
            </span>
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.login {
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  min-height: 100vh;
}

/* Lado de marca */
.login__brandside {
  background: linear-gradient(150deg, var(--brand-primary), var(--brand-primary-dark));
  color: #fff;
  padding: 40px 48px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
}
.login__brandside::after {
  content: '';
  position: absolute;
  right: -80px;
  bottom: -80px;
  width: 320px;
  height: 320px;
  background: var(--brand-accent);
  opacity: 0.18;
  border-radius: 50%;
}
.brandside__hero {
  max-width: 420px;
  z-index: 1;
}
.brandside__hero h1 {
  font-size: 2.3rem;
  line-height: 1.1;
  margin-bottom: 14px;
}
.brandside__hero p {
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.6;
}
.brandside__feats {
  margin-top: 22px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-weight: 600;
}
.brandside__feats li {
  display: flex;
  align-items: center;
  gap: 10px;
}
.formcard__error {
  display: flex;
  align-items: center;
  gap: 6px;
}
.brandside__note {
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.7);
  z-index: 1;
  max-width: 420px;
}

/* Lado del formulario */
.login__formside {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: var(--bg);
}
.formcard {
  width: 100%;
  max-width: 400px;
}
.formcard__title {
  font-size: 1.7rem;
}
.formcard__sub {
  color: var(--text-muted);
  margin: 6px 0 24px;
}
.formcard__error {
  color: var(--danger);
  font-size: 0.85rem;
  font-weight: 600;
  margin-top: 12px;
}

.demo {
  margin-top: 28px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.demo__label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--text-soft);
  font-weight: 700;
}
.democard {
  text-align: left;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 12px 14px;
  background: var(--surface);
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 4px 12px;
  transition: border-color 0.15s, box-shadow 0.15s, transform 0.05s;
}
.democard:hover {
  border-color: var(--brand-primary);
  box-shadow: var(--shadow-sm);
}
.democard:active {
  transform: translateY(1px);
}
.democard__role {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
  font-size: 0.9rem;
}
.democard__role--admin {
  color: var(--brand-accent-dark);
}
.democard__role--cajero {
  color: var(--brand-primary-dark);
}
.democard__creds {
  grid-column: 1;
  font-size: 0.82rem;
  color: var(--text-muted);
}
.democard__creds code {
  background: var(--surface-2);
  padding: 1px 6px;
  border-radius: 5px;
  font-weight: 700;
  color: var(--text);
}
.democard__desc {
  grid-column: 1;
  font-size: 0.76rem;
  color: var(--text-soft);
}
.democard__use {
  grid-column: 2;
  grid-row: 1 / span 3;
  align-self: center;
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--brand-primary);
  font-weight: 700;
  font-size: 0.85rem;
}

@media (max-width: 860px) {
  .login {
    grid-template-columns: 1fr;
  }
  .login__brandside {
    display: none;
  }
}

@media (max-width: 480px) {
  .login__formside {
    padding: 24px 18px;
  }
  .formcard__title {
    font-size: 1.4rem;
  }
  .democard {
    grid-template-columns: 1fr;
  }
  .democard__use {
    grid-column: 1;
    grid-row: auto;
    justify-content: flex-start;
    margin-top: 4px;
  }
}
</style>
