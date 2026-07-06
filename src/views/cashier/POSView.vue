<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCatalogStore } from '@/stores/catalog'
import { useSalesStore } from '@/stores/sales'
import { useCajaStore } from '@/stores/caja'
import { formatMoney } from '@/composables/useCurrency'
import { imprimirComprobante } from '@/composables/usePrintReceipt'

import BrandLogo from '@/components/layout/BrandLogo.vue'
import ProductCard from '@/components/pos/ProductCard.vue'
import CartPanel from '@/components/pos/CartPanel.vue'
import PaymentModal from '@/components/pos/PaymentModal.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import FoodThumb from '@/components/ui/FoodThumb.vue'
import Icon from '@/components/icons/Icon.vue'
import AperturaCajaModal from '@/components/caja/AperturaCajaModal.vue'
import CierreCajaModal from '@/components/caja/CierreCajaModal.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'

const auth = useAuthStore()
const catalog = useCatalogStore()
const sales = useSalesStore()
const caja = useCajaStore()
const router = useRouter()

const showCierreCaja = ref(false)
const showAvisoSalir = ref(false)
const cierreHecho = ref(null)

const modo = ref('combos') // 'combos' | 'productos' (por defecto combos)
const categoria = ref('Todas')
const busqueda = ref('')

const showPayment = ref(false)
const recibo = ref(null)
const showCartMobile = ref(false)

function checkoutDesdeMovil() {
  showCartMobile.value = false
  showPayment.value = true
}

const categorias = computed(() => ['Todas', ...catalog.categorias])

const items = computed(() => {
  let list =
    modo.value === 'combos'
      ? catalog.combosActivos.map((c) => ({ tipo: 'combo', data: c }))
      : catalog.productosActivos.map((p) => ({ tipo: 'producto', data: p }))

  if (modo.value === 'productos' && categoria.value !== 'Todas') {
    list = list.filter((x) => x.data.categoria === categoria.value)
  }
  if (busqueda.value.trim()) {
    const q = busqueda.value.toLowerCase()
    list = list.filter((x) => x.data.nombre.toLowerCase().includes(q))
  }
  return list
})

function qtyOf(tipo, id) {
  const l = sales.cart.find((x) => x.key === tipo + ':' + id)
  return l ? l.cantidad : 0
}

function onConfirm(payload) {
  const venta = sales.confirmarVenta(payload)
  showPayment.value = false
  recibo.value = venta
}

function irAdmin() {
  router.push('/admin/dashboard')
}
function salir() {
  if (caja.abierta) {
    showAvisoSalir.value = true
    return
  }
  auth.logout()
  router.push('/login')
}
function salirDeTodasFormas() {
  showAvisoSalir.value = false
  auth.logout()
  router.push('/login')
}
function irACerrarCaja() {
  showAvisoSalir.value = false
  showCierreCaja.value = true
}
function onCajaCerrada(cierre) {
  showCierreCaja.value = false
  cierreHecho.value = cierre
}
function abrirNuevoTurno() {
  cierreHecho.value = null
}
</script>

<template>
  <div class="pos">
    <!-- Encabezado -->
    <header class="pos__header">
      <BrandLogo size="sm" />
      <div class="pos__header-right">
        <div class="cashier">
          <span class="cashier__ic"><Icon name="cart" :size="18" /></span>
          <div>
            <strong>{{ auth.nombre }}</strong>
            <span>{{ auth.puesto }}</span>
          </div>
        </div>
        <span v-if="caja.abierta" class="cajabadge">
          <Icon name="register" :size="14" /> Caja abierta
        </span>
        <BaseButton v-if="caja.abierta" variant="ghost" size="sm" @click="showCierreCaja = true">
          <Icon name="register" :size="16" /> Cerrar caja
        </BaseButton>
        <BaseButton v-if="auth.role === 'admin'" variant="ghost" size="sm" @click="irAdmin">
          <Icon name="dashboard" :size="16" /> Panel admin
        </BaseButton>
        <BaseButton variant="ghost" size="sm" @click="salir">Salir</BaseButton>
      </div>
    </header>

    <div class="pos__body">
      <!-- Catálogo -->
      <section class="catalog">
        <div class="catalog__bar">
          <div class="toggle">
            <button :class="{ 'toggle--on': modo === 'combos' }" @click="modo = 'combos'">
              <Icon name="combo" :size="16" /> Combos
            </button>
            <button :class="{ 'toggle--on': modo === 'productos' }" @click="modo = 'productos'">
              <Icon name="plate" :size="16" /> Productos
            </button>
          </div>
          <input class="input catalog__search" v-model="busqueda" placeholder="Buscar…" />
        </div>

        <!-- Filtro de categorías (solo productos) -->
        <div v-if="modo === 'productos'" class="chips">
          <button
            v-for="c in categorias"
            :key="c"
            class="chip"
            :class="{ 'chip--on': categoria === c }"
            @click="categoria = c"
          >
            {{ c }}
          </button>
        </div>

        <div v-if="items.length" class="grid">
          <ProductCard
            v-for="x in items"
            :key="x.tipo + x.data.id"
            :item="x.data"
            :tipo="x.tipo"
            :qty="qtyOf(x.tipo, x.data.id)"
            @add="sales.addToCart(x.tipo, x.data)"
          />
        </div>
        <div v-else class="empty">No hay ítems que coincidan con el filtro.</div>
      </section>

      <!-- Carrito -->
      <aside class="pos__cart">
        <CartPanel @checkout="showPayment = true" />
      </aside>
    </div>

    <!-- Barra flotante del pedido (solo tablet/móvil, cuando el carrito lateral está oculto) -->
    <button
      v-if="!sales.cartEmpty"
      class="mobilebar"
      @click="showCartMobile = true"
    >
      <span class="mobilebar__count">{{ sales.cartCount }}</span>
      <span class="mobilebar__label">Ver pedido</span>
      <strong class="mobilebar__total">{{ formatMoney(sales.cartTotal) }}</strong>
    </button>

    <!-- Carrito en modal (tablet/móvil): el título lo aporta el propio CartPanel -->
    <BaseModal v-if="showCartMobile" size="md" @close="showCartMobile = false">
      <CartPanel class="mobilecart" @checkout="checkoutDesdeMovil" />
    </BaseModal>

    <!-- Modal de cobro -->
    <PaymentModal
      v-if="showPayment"
      :total="sales.cartTotal"
      @close="showPayment = false"
      @confirm="onConfirm"
    />

    <!-- Recibo / confirmación -->
    <BaseModal v-if="recibo" title="Venta registrada" size="sm" @close="recibo = null">
      <div class="receipt">
        <div class="receipt__head">
          <BrandLogo size="sm" />
          <span class="receipt__id">{{ recibo.id }}</span>
        </div>
        <ul class="receipt__items">
          <li v-for="(it, i) in recibo.items" :key="i">
            <FoodThumb :icon="it.icon" :imagen="it.imagen" color="#f2f4f3" size="sm" />
            <span class="receipt__name">{{ it.cantidad }}× {{ it.nombre }}</span>
            <span>{{ formatMoney(it.subtotal) }}</span>
          </li>
        </ul>
        <div class="receipt__totals">
          <div class="receipt__row receipt__row--big">
            <span>Total</span><strong>{{ formatMoney(recibo.total) }}</strong>
          </div>
          <div class="receipt__row">
            <span>Método</span>
            <span class="badge" :class="recibo.metodo === 'efectivo' ? 'badge--cash' : 'badge--transfer'">
              <Icon :name="recibo.metodo === 'efectivo' ? 'cash' : 'bank'" :size="13" />
              {{ recibo.metodo === 'efectivo' ? 'Efectivo' : 'Transferencia' }}
            </span>
          </div>
          <template v-if="recibo.metodo === 'efectivo'">
            <div class="receipt__row"><span>Recibido</span><span>{{ formatMoney(recibo.recibido) }}</span></div>
            <div class="receipt__row receipt__row--change">
              <span>Cambio</span><strong>{{ formatMoney(recibo.cambio) }}</strong>
            </div>
          </template>
        </div>
        <p class="receipt__note">Prototipo · Documento no válido como factura.</p>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="imprimirComprobante(recibo)">
          <Icon name="printer" :size="16" /> Imprimir
        </BaseButton>
        <BaseButton variant="primary" block @click="recibo = null">Nueva venta</BaseButton>
      </template>
    </BaseModal>

    <!-- Apertura de caja (bloqueante, no se puede vender sin turno abierto).
         Se oculta mientras se muestra la confirmación de cierre, para no encadenar
         un modal bloqueante justo después de otro. -->
    <AperturaCajaModal v-if="!caja.abierta && !cierreHecho" @salir="salirDeTodasFormas" />

    <!-- Cierre de caja -->
    <CierreCajaModal
      v-if="showCierreCaja"
      @close="showCierreCaja = false"
      @cerrada="onCajaCerrada"
    />

    <!-- Turno cerrado: hay que elegir explícitamente qué sigue, para no caer en el
         bucle de que la apertura de caja bloquee la salida. -->
    <BaseModal v-if="cierreHecho" title="Caja cerrada" size="sm" :closable="false">
      <p class="cierre-msg">
        El turno se cerró correctamente. Puedes abrir un nuevo turno (por ejemplo, si sigue
        atendiendo otro cajero) o cerrar la sesión.
      </p>
      <div class="cierre-resumen">
        <div class="cierre-resumen__row">
          <span>Diferencia en efectivo</span>
          <strong>{{ formatMoney(cierreHecho.diferenciaEfectivo) }}</strong>
        </div>
        <div class="cierre-resumen__row">
          <span>Diferencia en transferencias</span>
          <strong>{{ formatMoney(cierreHecho.diferenciaTransferencia) }}</strong>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="salirDeTodasFormas">Cerrar sesión</BaseButton>
        <BaseButton variant="primary" @click="abrirNuevoTurno">Abrir nuevo turno</BaseButton>
      </template>
    </BaseModal>

    <!-- Recordatorio al salir con la caja abierta -->
    <ConfirmDialog
      v-if="showAvisoSalir"
      title="La caja sigue abierta"
      message="Antes de salir se recomienda cerrar la caja y hacer el cuadre del turno. ¿Qué deseas hacer?"
      confirm-text="Cerrar caja"
      cancel-text="Salir de todas formas"
      variant="primary"
      @confirm="irACerrarCaja"
      @cancel="salirDeTodasFormas"
    />
  </div>
</template>

<style scoped>
.pos {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--bg);
}
.pos__header {
  height: var(--header-h);
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 22px;
  flex-shrink: 0;
}
.pos__header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.cajabadge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--brand-primary-dark);
  background: var(--brand-primary-soft);
  padding: 6px 12px;
  border-radius: var(--radius-pill);
}
.cashier {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-right: 6px;
}
.cashier__ic {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  background: var(--brand-primary-soft);
  border-radius: 50%;
  font-size: 1.1rem;
}
.cashier div {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}
.cashier strong {
  font-size: 0.88rem;
}
.cashier span {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.pos__body {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 380px;
  min-height: 0;
}
.catalog {
  padding: 20px 24px;
  overflow-y: auto;
}
.catalog__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 16px;
}
.toggle {
  display: inline-flex;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  padding: 4px;
  gap: 4px;
}
.toggle button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 20px;
  border-radius: var(--radius-pill);
  font-weight: 700;
  color: var(--text-muted);
  transition: all 0.15s;
}
.toggle button.toggle--on {
  background: var(--brand-primary);
  color: #fff;
  box-shadow: var(--shadow-sm);
}
.catalog__search {
  max-width: 240px;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}
.chip {
  padding: 6px 14px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border);
  background: var(--surface);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-muted);
  transition: all 0.15s;
}
.chip--on {
  background: var(--brand-accent-soft);
  border-color: var(--brand-accent);
  color: var(--brand-accent-dark);
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 16px;
}
.empty {
  padding: 60px;
  text-align: center;
  color: var(--text-soft);
}
.pos__cart {
  min-height: 0;
}

/* Recibo */
.receipt__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px dashed var(--border);
}
.receipt__id {
  font-family: monospace;
  font-weight: 700;
  color: var(--text-muted);
}
.receipt__items {
  padding: 14px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.receipt__items li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.9rem;
}
.receipt__name {
  flex: 1;
}
.receipt__totals {
  border-top: 1px dashed var(--border);
  padding-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.receipt__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.9rem;
  color: var(--text-muted);
}
.receipt__row--big {
  font-size: 1.1rem;
  color: var(--text);
}
.receipt__row--big strong {
  font-size: 1.4rem;
}
.receipt__row--change strong {
  color: var(--brand-accent-dark);
  font-size: 1.2rem;
}
.receipt__note {
  margin-top: 14px;
  text-align: center;
  font-size: 0.72rem;
  color: var(--text-soft);
}

/* Turno cerrado */
.cierre-msg {
  color: var(--text-muted);
  line-height: 1.55;
  margin-bottom: 16px;
}
.cierre-resumen {
  background: var(--surface-2);
  border-radius: var(--radius);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.cierre-resumen__row {
  display: flex;
  justify-content: space-between;
  font-size: 0.88rem;
  color: var(--text-muted);
}

/* Barra flotante del pedido + carrito en modal (tablet/móvil) */
.mobilebar {
  display: none;
}
:deep(.mobilecart) {
  border-left: none;
  height: auto;
}

@media (max-width: 900px) {
  .pos__body {
    grid-template-columns: 1fr;
  }
  .pos__cart {
    display: none;
  }
  .catalog {
    padding-bottom: 90px; /* deja espacio para la barra flotante */
  }
  .mobilebar {
    display: flex;
    align-items: center;
    gap: 12px;
    position: fixed;
    left: 16px;
    right: 16px;
    bottom: 16px;
    z-index: 60;
    background: var(--brand-accent);
    color: #fff;
    padding: 14px 18px;
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
  }
  .mobilebar__count {
    width: 26px;
    height: 26px;
    display: grid;
    place-items: center;
    background: rgba(255, 255, 255, 0.25);
    border-radius: 50%;
    font-weight: 800;
    font-size: 0.85rem;
    flex-shrink: 0;
  }
  .mobilebar__label {
    flex: 1;
    text-align: left;
    font-weight: 700;
  }
  .mobilebar__total {
    font-size: 1.1rem;
  }
}

@media (max-width: 700px) {
  .pos__header {
    height: auto;
    flex-wrap: wrap;
    gap: 10px;
    padding: 12px 16px;
  }
  .pos__header-right {
    flex-wrap: wrap;
    gap: 8px;
    width: 100%;
    justify-content: flex-start;
  }
  .cashier span {
    display: none;
  }
}

@media (max-width: 480px) {
  .catalog {
    padding: 14px 14px 90px;
  }
  .grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 12px;
  }
  .catalog__bar {
    flex-wrap: wrap;
  }
  .catalog__search {
    max-width: none;
    width: 100%;
  }
}
</style>
