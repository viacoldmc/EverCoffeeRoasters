/*
 * ECR Ever Coffee Roasters — configuración de pagos.
 *
 * Los enlaces están vacíos a propósito. Mientras un enlace esté vacío, su
 * método aparece como "aún no disponible" y la selección del cliente se
 * conserva. Para activar un método basta con pegar su enlace aquí.
 *
 *   destinos.compraIndividual  Destino de "Comprar ahora" (un solo café).
 *                              Un café puede tener su propio enlace por
 *                              presentación en data/tienda.js (enlacesPago),
 *                              que tiene prioridad sobre este.
 *   destinos.carrito           Destino de "Pagar" desde el carrito.
 *
 * Para enviar al proveedor los productos y cantidades, edita
 * js/integracion-pagos.js (punto de integración).
 */
window.ECR_PAGOS = {
  // Moneda: pesos mexicanos. Los precios se muestran como "$280.00 MXN".
  moneda: "MXN",
  formato: "es-MX",

  // true: abre el pago en la misma pestaña. false: en una pestaña nueva.
  mismaPestana: true,

  metodos: [
    {
      id: "tarjeta",
      nombre: "Tarjeta de crédito o débito",
      en: { nombre: "Credit or debit card" },
      destinos: { compraIndividual: "", carrito: "" }
    },
    {
      id: "mercado-pago",
      nombre: "Mercado Pago",
      destinos: { compraIndividual: "", carrito: "" }
    },
    {
      id: "paypal",
      nombre: "PayPal",
      destinos: { compraIndividual: "", carrito: "" }
    }
  ]
};
