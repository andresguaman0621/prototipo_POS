/* ============================================================================
   DATOS DE EJEMPLO (MOCK) · Negocio de almuerzos
   ----------------------------------------------------------------------------
   Prototipo: sin backend. Estos datos siembran el catálogo y un historial de
   ventas. Cada producto/combo trae una fotografía de stock libre (Unsplash) en
   `imagen`; si se borra (queda null), se usa un ícono SVG genérico + color de
   fondo como respaldo.
   >>> CLIENTE: el administrador puede subir/reemplazar cada foto desde el
   panel de Productos/Combos por una imagen real de su negocio.
   ========================================================================== */

export const CATEGORIAS = ['Sopas', 'Segundos', 'Bebidas', 'Postres', 'Extras']

// Ícono genérico por categoría (respaldo cuando no hay foto, ver Icon.vue)
export const ICONO_CATEGORIA = {
  Sopas: 'soup',
  Segundos: 'plate',
  Bebidas: 'drink',
  Postres: 'dessert',
  Extras: 'extra',
}

// Foto de stock (Unsplash) a tamaño reducido, apta para tarjetas y miniaturas
function stock(id) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=480&q=60`
}

// --- Productos individuales ---------------------------------------------------
export const PRODUCTOS_SEED = [
  { id: 'p1', nombre: 'Sopa de pollo', descripcion: 'Caldo casero con presa, fideo y verduras.', precio: 2.0, categoria: 'Sopas', icon: 'soup', color: '#f6d9b3', imagen: stock('1547592166-23ac45744acd'), activo: true },
  { id: 'p2', nombre: 'Crema de verde', descripcion: 'Crema de plátano verde con queso y aguacate.', precio: 2.0, categoria: 'Sopas', icon: 'soup', color: '#d7ecd0', imagen: stock('1547592180-85f173990554'), activo: true },
  { id: 'p3', nombre: 'Locro de papa', descripcion: 'Tradicional locro con queso y aguacate.', precio: 2.25, categoria: 'Sopas', icon: 'soup', color: '#f4e6c0', imagen: stock('1565299624946-b28f40a0ae38'), activo: true },

  { id: 'p4', nombre: 'Arroz con pollo', descripcion: 'Arroz salteado con pollo, verduras y maduro.', precio: 3.5, categoria: 'Segundos', icon: 'plate', color: '#f7dcc0', imagen: stock('1512058564366-18510be2db19'), activo: true },
  { id: 'p5', nombre: 'Seco de carne', descripcion: 'Carne guisada con arroz, menestra y patacón.', precio: 3.75, categoria: 'Segundos', icon: 'plate', color: '#f2cdb8', imagen: stock('1432139555190-58524dae6a55'), activo: true },
  { id: 'p6', nombre: 'Chuleta de cerdo', descripcion: 'Chuleta apanada con arroz y ensalada.', precio: 3.75, categoria: 'Segundos', icon: 'plate', color: '#f4cfc0', imagen: stock('1546069901-ba9599a7e63c'), activo: true },
  { id: 'p7', nombre: 'Pescado frito', descripcion: 'Filete de pescado con arroz y patacones.', precio: 4.0, categoria: 'Segundos', icon: 'plate', color: '#cfe4ee', imagen: stock('1467003909585-2f8a72700288'), activo: true },
  { id: 'p8', nombre: 'Menú vegetariano', descripcion: 'Arroz integral, granos y ensalada fresca.', precio: 3.25, categoria: 'Segundos', icon: 'plate', color: '#d7ecd0', imagen: stock('1512621776951-a57141f2eefd'), activo: true },

  { id: 'p9', nombre: 'Jugo natural', descripcion: 'Jugo del día (mora, naranjilla o maracuyá).', precio: 1.0, categoria: 'Bebidas', icon: 'drink', color: '#fbe3b0', imagen: stock('1546173159-315724a31696'), activo: true },
  { id: 'p10', nombre: 'Gaseosa personal', descripcion: 'Bebida gaseosa 350 ml.', precio: 1.0, categoria: 'Bebidas', icon: 'drink', color: '#d9d9f0', imagen: stock('1546171753-97d7676e4602'), activo: true },
  { id: 'p11', nombre: 'Agua sin gas', descripcion: 'Botella de agua 500 ml.', precio: 0.75, categoria: 'Bebidas', icon: 'drink', color: '#d6ecf5', imagen: stock('1523371054106-bbf80586c38c'), activo: true },

  { id: 'p12', nombre: 'Gelatina', descripcion: 'Postre de gelatina de frutas.', precio: 0.75, categoria: 'Postres', icon: 'dessert', color: '#f6cdd8', imagen: stock('1568909344668-6f14a07b56a0'), activo: true },
  { id: 'p13', nombre: 'Ensalada de frutas', descripcion: 'Frutas de temporada con yogurt.', precio: 1.5, categoria: 'Postres', icon: 'dessert', color: '#f7cfd6', imagen: stock('1615485500704-8e990f9900f7'), activo: true },

  { id: 'p14', nombre: 'Porción de patacón', descripcion: 'Patacones extra con salsa.', precio: 1.0, categoria: 'Extras', icon: 'extra', color: '#f4e6c0', imagen: stock('1567620905732-2d1ec7ab7445'), activo: true },
  { id: 'p15', nombre: 'Ají de la casa', descripcion: 'Salsa de ají picante artesanal.', precio: 0.5, categoria: 'Extras', icon: 'extra', color: '#f3ccc4', imagen: stock('1476718406336-bb5a9690ee2a'), activo: false },
]

// --- Combos (precio propio, distinto de la suma de sus productos) -------------
export const COMBOS_SEED = [
  {
    id: 'c1',
    nombre: 'Almuerzo Ejecutivo',
    descripcion: 'Sopa + segundo a elección + jugo natural. El clásico completo.',
    precio: 5.5,
    items: ['p1', 'p4', 'p9'],
    icon: 'combo',
    color: '#e6f4ec',
    imagen: stock('1598515214211-89d3c73ae83b'),
    activo: true,
  },
  {
    id: 'c2',
    nombre: 'Almuerzo Económico',
    descripcion: 'Sopa del día + segundo + agua. Rinde y ahorra.',
    precio: 4.5,
    items: ['p2', 'p8', 'p11'],
    icon: 'combo',
    color: '#fdf0e0',
    imagen: stock('1512058564366-18510be2db19'),
    activo: true,
  },
  {
    id: 'c3',
    nombre: 'Combo del Mar',
    descripcion: 'Locro + pescado frito + jugo natural.',
    precio: 6.5,
    items: ['p3', 'p7', 'p9'],
    icon: 'combo',
    color: '#e0eef5',
    imagen: stock('1467003909585-2f8a72700288'),
    activo: true,
  },
  {
    id: 'c4',
    nombre: 'Combo Completo + Postre',
    descripcion: 'Sopa + segundo + jugo + postre. Para el hambre grande.',
    precio: 6.75,
    items: ['p1', 'p5', 'p9', 'p13'],
    icon: 'combo',
    color: '#f3e8f6',
    imagen: stock('1546069901-ba9599a7e63c'),
    activo: true,
  },
]

/* --- Historial de ventas de ejemplo ------------------------------------------
   Genera ~40 ventas repartidas en los últimos 35 días para poblar los reportes
   diario / semanal / mensual. Se calcula en tiempo de ejecución (navegador)
   relativo a la fecha actual, para que la demo siempre tenga datos recientes. */
function pick(arr, n) {
  return arr[n % arr.length]
}

export function generarVentasSeed() {
  const ventas = []
  const vendibles = [
    ...COMBOS_SEED.map((c) => ({ tipo: 'combo', ref: c })),
    ...PRODUCTOS_SEED.filter((p) => p.activo).map((p) => ({ tipo: 'producto', ref: p })),
  ]
  const cajeros = ['María López', 'Juan Pérez']
  let seq = 1

  for (let d = 34; d >= 0; d--) {
    const fecha = new Date()
    fecha.setDate(fecha.getDate() - d)
    // Fines de semana con menos movimiento
    const finde = fecha.getDay() === 0 || fecha.getDay() === 6
    const ventasDia = finde ? 0 : 1 + ((d * 7) % 3) // 1 a 3 ventas por día laboral

    for (let k = 0; k < ventasDia; k++) {
      const nLineas = 1 + ((d + k) % 3) // 1 a 3 líneas
      const items = []
      let total = 0
      for (let l = 0; l < nLineas; l++) {
        const v = pick(vendibles, d * 3 + k * 5 + l * 2)
        const cantidad = 1 + ((k + l) % 2)
        const precio = v.ref.precio
        items.push({
          tipo: v.tipo,
          id: v.ref.id,
          nombre: v.ref.nombre,
          icon: v.ref.icon,
          imagen: v.ref.imagen,
          precio,
          cantidad,
          subtotal: +(precio * cantidad).toFixed(2),
        })
        total += precio * cantidad
      }
      total = +total.toFixed(2)

      const metodo = (d + k) % 3 === 0 ? 'transferencia' : 'efectivo'
      const recibido = metodo === 'efectivo' ? Math.ceil(total / 5) * 5 : total
      const hora = 11 + (k % 3)
      const minuto = (d * 13 + k * 7) % 60
      fecha.setHours(hora, minuto, 0, 0)

      ventas.push({
        id: 'V' + String(1000 + seq++),
        fecha: fecha.toISOString(),
        items,
        total,
        metodo,
        recibido: +recibido.toFixed(2),
        cambio: +(recibido - total).toFixed(2),
        cajero: pick(cajeros, d + k),
      })
    }
  }
  return ventas
}
