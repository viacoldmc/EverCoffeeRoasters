/*
 * PUNTO DE INTEGRACIÓN DE PAGOS
 *
 * La tienda llama a `construirDestino` justo antes de redirigir al pago.
 * Recibe el enlace configurado en data/pagos.js y el pedido armado por la
 * tienda, y devuelve la URL final.
 *
 * Forma del pedido:
 *   {
 *     tipo: "individual" | "carrito",
 *     moneda: "MXN",
 *     subtotal: 0,                     // suma de precios confirmados
 *     lineas: [
 *       { productoId, presentacionId, nombre, presentacion, cantidad, precioUnitario }
 *     ]
 *   }
 *
 * Hoy devuelve el enlace tal cual. Cuando se defina el proveedor, aquí se
 * transmiten productos y cantidades: parámetros en la URL, una llamada a su
 * API para crear la sesión de pago, etc. Si la integración necesita una
 * llamada asíncrona, `construirDestino` puede devolver una Promise.
 */
window.ECR_INTEGRACION_PAGOS = {
  construirDestino: function (destino, pedido, metodo) {
    // Ejemplo (desactivado) de cómo adjuntar los artículos como parámetros:
    //
    // var url = new URL(destino, window.location.href);
    // url.searchParams.set("articulos", pedido.lineas.map(function (l) {
    //   return l.productoId + ":" + l.presentacionId + ":" + l.cantidad;
    // }).join(","));
    // return url.toString();
    return destino;
  }
};
