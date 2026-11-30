// Catálogo único: lo usan la página (precios que ve el cliente) y el servidor
// (precios que se cobran en Mercado Pago). Para cambiar un precio, cambialo acá.
// t = [[cantidad mínima, precio por unidad], ...]
(function (root) {
  var CATALOG = [
    { id: "hose-azul", n: "Manguera Magic Hose 30 m (azul)", img: "img/hose-azul.png", u: "unidad", cat: "Hogar y jardín", t: [[1,16500],[10,15500],[30,14500],[50,13500]], d: "Expandible 3X, 30 m / 100 ft, con pistola multifunción." },
    { id: "hose-verde", n: "Manguera Magic Hose 30 m (verde)", img: "img/hose-verde.png", u: "unidad", cat: "Hogar y jardín", t: [[1,16500],[10,15500],[30,14500],[50,13500]], d: "Expandible 3X, 30 m / 100 ft, con pistola multifunción." },
    { id: "secador", n: "Secador eléctrico de zapatillas", img: "img/secador.png", u: "unidad", cat: "Hogar y jardín", t: [[1,17000],[10,16000],[30,15000],[50,14000],[60,13000]], d: "Dos tubos que giran 360°, temporizador de 30 a 120 min." },
    { id: "taza", n: "Taza mezcladora automática USB", img: "img/taza.png", u: "unidad", cat: "Cocina", t: [[1,14000],[10,12500],[30,11500],[50,10500]], d: "Se mezcla sola. Acero inoxidable, tapa y recarga USB." },
    { id: "tensiometro", n: "Tensiómetro digital de brazo", img: "img/tensiometro.png", u: "unidad", cat: "Salud y belleza", t: [[1,16000],[5,13000],[10,12000],[50,10000]], d: "Pantalla LCD, función de voz, incluye brazalete." },
    { id: "wax", n: "Calentador de cera Pro Wax 100", img: "img/wax.png", u: "unidad", cat: "Salud y belleza", t: [[1,19500],[10,16500],[30,15000]], d: "Temperatura regulable, recipiente de aluminio y tapa." },
    { id: "antivibracion", n: "Almohadillas antivibración (pack x 4)", img: "img/antivibracion.png", u: "pack", cat: "Hogar y jardín", t: [[1,5000],[10,3500],[30,3000],[50,2800]], d: "Reducen ruido y vibración del lavarropas." },
    { id: "ventilador", n: "Ventilador de cuello portátil", img: "img/ventilador.png", u: "unidad", cat: "Tecnología", t: [[1,13500],[10,12500],[30,11500],[50,11000]], d: "Sin aspas, portátil, con las manos libres." },
    { id: "filtro", n: "Filtro rejilla adhesivo (pack x 10)", img: "img/filtro.png", u: "pack", cat: "Hogar y jardín", t: [[1,4500],[10,3500],[30,3000],[50,2800]], d: "Retiene cabellos y residuos en desagües." },
    // Producto de prueba: oculto. Solo aparece abriendo la página con ?prueba=1
    { id: "prueba", n: "Producto de prueba (no se envía)", img: "img/filtro.png", u: "unidad", cat: "Prueba", hidden: true, t: [[1,100]], d: "Solo para probar el cobro con Mercado Pago." }
  ];
  // Más de esta cantidad por producto: se cotiza por WhatsApp (no se cobra online).
  var MAX_ONLINE_QTY = 50;

  function byId(id) { for (var i = 0; i < CATALOG.length; i++) if (CATALOG[i].id === id) return CATALOG[i]; return null; }
  function unitPrice(p, q) { var pr = p.t[0][1]; p.t.forEach(function (x) { if (q >= x[0]) pr = x[1]; }); return pr; }

  var api = { CATALOG: CATALOG, MAX_ONLINE_QTY: MAX_ONLINE_QTY, byId: byId, unitPrice: unitPrice };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MM = api;
})(this);
