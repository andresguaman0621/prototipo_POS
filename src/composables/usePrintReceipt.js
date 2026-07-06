import { formatMoney } from './useCurrency'

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]))
}

function fechaHora(iso) {
  return new Date(iso).toLocaleString('es-EC', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/* Abre el diálogo de impresión del navegador con un comprobante de venta
   de tipo "recibo" (SIN validez tributaria, este POS no factura). */
export function imprimirComprobante(venta) {
  const filas = venta.items
    .map(
      (it) => `
        <tr>
          <td>${it.cantidad}</td>
          <td>${escapeHtml(it.nombre)}${it.tipo === 'combo' ? ' <small>(combo)</small>' : ''}</td>
          <td class="num">${formatMoney(it.subtotal)}</td>
        </tr>`,
    )
    .join('')

  const metodoLabel = venta.metodo === 'efectivo' ? 'Efectivo' : 'Transferencia'
  const pagoExtra =
    venta.metodo === 'efectivo'
      ? `
        <div class="row"><span>Recibido</span><span>${formatMoney(venta.recibido)}</span></div>
        <div class="row"><span>Cambio</span><span>${formatMoney(venta.cambio)}</span></div>`
      : ''

  const html = `
    <!doctype html>
    <html lang="es">
    <head>
      <meta charset="utf-8" />
      <title>Comprobante ${escapeHtml(venta.id)}</title>
      <style>
        * { box-sizing: border-box; }
        body {
          font-family: 'Courier New', Courier, monospace;
          width: 300px;
          margin: 0 auto;
          padding: 16px 10px;
          color: #111;
          font-size: 12.5px;
          line-height: 1.5;
        }
        .center { text-align: center; }
        h1 { font-size: 15px; margin: 0 0 2px; }
        .tag {
          display: inline-block;
          margin: 6px 0 10px;
          padding: 3px 8px;
          border: 1px dashed #111;
          font-size: 10px;
          font-weight: bold;
          letter-spacing: 0.3px;
        }
        .sep { border-top: 1px dashed #111; margin: 8px 0; }
        table { width: 100%; border-collapse: collapse; margin: 6px 0; }
        th, td { text-align: left; padding: 2px 0; vertical-align: top; }
        th { border-bottom: 1px solid #111; font-size: 11px; }
        td.num, th.num { text-align: right; }
        .row { display: flex; justify-content: space-between; }
        .total { font-size: 14px; font-weight: bold; margin-top: 4px; }
        .foot { margin-top: 14px; font-size: 10px; text-align: center; color: #333; }
        @media print {
          body { width: auto; }
        }
      </style>
    </head>
    <body>
      <div class="center">
        <h1>Sabor Express</h1>
        <div>Punto de Venta</div>
        <div class="tag">COMPROBANTE DE VENTA · SIN VALIDEZ TRIBUTARIA</div>
      </div>

      <div class="row"><span>N.º</span><span>${escapeHtml(venta.id)}</span></div>
      <div class="row"><span>Fecha</span><span>${fechaHora(venta.fecha)}</span></div>
      <div class="row"><span>Atendido por</span><span>${escapeHtml(venta.cajero)}</span></div>

      <div class="sep"></div>
      <table>
        <thead>
          <tr><th>Cant.</th><th>Detalle</th><th class="num">Subtotal</th></tr>
        </thead>
        <tbody>${filas}</tbody>
      </table>
      <div class="sep"></div>

      <div class="row total"><span>TOTAL</span><span>${formatMoney(venta.total)}</span></div>
      <div class="row" style="margin-top:6px"><span>Método de pago</span><span>${metodoLabel}</span></div>
      ${pagoExtra}

      <div class="foot">
        Documento informativo, no constituye factura ni comprobante tributario.<br />
        ¡Gracias por su compra!
      </div>
    </body>
    </html>
  `

  const ventana = window.open('', '_blank', 'width=380,height=640')
  if (!ventana) return
  ventana.document.open()
  ventana.document.write(html)
  ventana.document.close()
  ventana.focus()
  ventana.onload = () => ventana.print()
  // Respaldo por si onload no se dispara (algunos navegadores con document.write)
  setTimeout(() => ventana.print(), 300)
}
