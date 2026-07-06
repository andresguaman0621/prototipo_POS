# Sabor Express · Prototipo de POS para almuerzos

Prototipo de alto nivel de un **Punto de Venta (POS)** pensado para un negocio de almuerzos.
Construido con **Vue 3 + Vite + Pinia**, sin backend: todos los datos son mock y se persisten en
`localStorage` del navegador para que la demo se sienta real entre recargas.

> ⚠️ Este es un **prototipo de demostración**. No emite comprobantes con validez tributaria, no
> tiene backend ni base de datos real, y las credenciales están hardcodeadas a propósito para
> facilitar la prueba del sistema.

## Características principales

- **Autenticación** con dos roles (Administrador / Cajero) y credenciales visibles en el login.
- **Punto de venta**: venta de productos individuales y combos, cálculo de total en tiempo real,
  pago en efectivo (con cambio) o transferencia, e impresión de comprobante (diálogo de impresión
  del navegador).
- **Catálogo**: CRUD de productos y combos, con carga de imagen propia (o ícono de respaldo),
  activar/desactivar, categorías.
- **Caja**: apertura de turno con monto inicial, cierre con conteo de efectivo/transferencias y
  detección de diferencias, historial de cierres.
- **Usuarios**: gestión de cuentas (crear, editar, activar/desactivar, eliminar) y su rol.
- **Reportes**: ventas por periodo (diario/semanal/mensual/personalizado), cuadre de caja estimado,
  productos más vendidos, cierres de caja del periodo.
- **Diseño responsive**: adaptado a escritorio, tablet y celular (menú lateral colapsable, carrito
  accesible en móvil, tablas con scroll horizontal, modales tipo hoja inferior en pantallas chicas).
- **Marca personalizable**: colores, logo e imágenes están pensados para reemplazarse fácilmente
  por los del cliente final (ver `src/assets/styles/tokens.css` y `src/components/layout/BrandLogo.vue`).

## Stack técnico

- [Vue 3](https://vuejs.org/) (Composition API, `<script setup>`)
- [Vite](https://vitejs.dev/)
- [Pinia](https://pinia.vuejs.org/) para el estado global
- [Vue Router](https://router.vuejs.org/) (hash history)
- CSS propio con variables de diseño (sin frameworks de UI)

## Requisitos

- [Node.js](https://nodejs.org/) 18 o superior
- npm 9 o superior

## Instalación y ejecución

```bash
npm install
npm run dev
```

La app queda disponible en `http://localhost:5173`.

Otros comandos:

```bash
npm run build     # genera la versión de producción en dist/
npm run preview   # sirve el build de producción localmente
```

## Credenciales de demostración

Visibles también en la pantalla de inicio de sesión:

| Rol            | Usuario  | Contraseña |
| -------------- | -------- | ---------- |
| Administrador  | `admin`  | `admin123` |
| Cajero         | `cajero` | `cajero123`|

## Estructura del proyecto

```
src/
  assets/styles/     tokens.css (marca) + base.css (reset y utilidades)
  components/
    admin/            formularios/modales de administración (productos, combos, usuarios)
    caja/             modales de apertura/cierre de caja
    icons/            set de íconos SVG propio (sin emojis)
    layout/           AppShell, AppSidebar, BrandLogo
    pos/              tarjetas de producto, carrito, modal de pago
    ui/                componentes base reutilizables (botón, modal, stat card, etc.)
  composables/         formato de moneda, subida/compresión de imágenes, impresión de comprobante
  data/                datos semilla (productos, combos, ventas de ejemplo)
  router/              rutas y guard de autenticación/roles
  stores/               Pinia: auth, users, catalog, sales, caja
  views/
    admin/             Dashboard, Productos, Combos, Historial, Reportes, Caja, Usuarios
    cashier/            POSView (pantalla de venta del cajero)
    LoginView.vue
```

## Notas para personalización por el cliente

- **Colores de marca**: editar variables en `src/assets/styles/tokens.css`.
- **Logo**: reemplazar el marcador en `src/components/layout/BrandLogo.vue`.
- **Imágenes de productos/combos**: el administrador puede subir una foto propia desde el
  formulario de cada producto/combo; si no hay foto, se usa un ícono genérico por categoría.

## Licencia

Uso privado / prototipo de demostración. Ajustar según acuerdo con el cliente.
