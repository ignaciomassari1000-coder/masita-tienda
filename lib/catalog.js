// Catálogo único: lo usan la página (precios que ve el cliente) y el servidor
// (precios que se cobran en Mercado Pago). Para cambiar un precio, cambialo acá.
// t = [[cantidad mínima, precio por unidad], ...]   w = peso aproximado embalado (kg), para el envío por correo
(function (root) {
  var CATALOG = [
    { id: "hose-azul", n: "Manguera Magic Hose 30 m (azul)", img: "img/hose-azul.png", u: "unidad", cat: "Hogar y jardín", w: 1.2, t: [[1,16500],[10,15500],[30,14500],[50,13500]], d: "Expandible 3X, 30 m / 100 ft, con pistola multifunción." },
    { id: "hose-verde", n: "Manguera Magic Hose 30 m (verde)", img: "img/hose-verde.png", u: "unidad", cat: "Hogar y jardín", w: 1.2, t: [[1,16500],[10,15500],[30,14500],[50,13500]], d: "Expandible 3X, 30 m / 100 ft, con pistola multifunción." },
    { id: "secador", n: "Secador eléctrico de zapatillas", img: "img/secador.png", u: "unidad", cat: "Hogar y jardín", w: 0.8, t: [[1,17000],[10,16000],[30,15000],[50,14000],[60,13000]], d: "Dos tubos que giran 360°, temporizador de 30 a 120 min." },
    { id: "taza", n: "Taza mezcladora automática USB", img: "img/taza.png", u: "unidad", cat: "Cocina", w: 0.6, t: [[1,14000],[10,12500],[30,11500],[50,10500]], d: "Se mezcla sola. Acero inoxidable, tapa y recarga USB.",
      vars: [
        { c: "Marrón", img: "img/taza.png" },
        { c: "Gris", img: "https://http2.mlstatic.com/D_921334-MLA119060457806_112026-O.jpg" }
      ] },
    { id: "wax", n: "Calentador de cera Pro Wax-100", img: "img/wax.png", u: "unidad", cat: "Salud y belleza", w: 1.2, t: [[1,19500],[10,16500],[30,15000]], d: "Calentador de cera con temperatura ajustable, recipiente de aluminio extraíble y tapa transparente.",
      vars: [
        { c: "Blanco", img: "img/wax.png" },
        { c: "Violeta", img: "img/wax-violeta.webp" },
        { c: "Rosa", img: "img/wax-rosa.webp" },
        { c: "Azul", img: "img/wax-azul.webp" }
      ] },
    { id: "antivibracion", n: "Almohadillas antivibración (pack x 4)", img: "img/antivibracion.png", u: "pack", cat: "Hogar y jardín", w: 0.4, t: [[1,5000],[10,3500],[30,3000],[50,2800]], d: "Reducen ruido y vibración del lavarropas." },
    { id: "ventilador", n: "Ventilador de cuello portátil", img: "img/ventilador.png", u: "unidad", cat: "Tecnología", w: 0.4, t: [[1,14500],[10,12500],[30,11500],[50,11000]], d: "Sin aspas, portátil, con las manos libres.",
      vars: [
        { c: "Azul", img: "https://http2.mlstatic.com/D_695225-MLA122898179497_122026-O.jpg" },
        { c: "Blanco", img: "https://http2.mlstatic.com/D_938630-MLA121099951296_122026-O.jpg" },
        { c: "Rosa", img: "https://http2.mlstatic.com/D_623704-MLA122897088315_122026-O.jpg" },
        { c: "Verde oscuro", img: "https://http2.mlstatic.com/D_719314-MLA121099241252_122026-O.jpg" }
      ] },
    { id: "filtro", n: "Filtro rejilla adhesivo (pack x 10)", img: "img/filtro.png", u: "pack", cat: "Hogar y jardín", w: 0.15, t: [[1,4500],[10,3500],[30,3000],[50,2800]], d: "Retiene cabellos y residuos en desagües." },
    // s = unidades reservadas para la web de cada color (el resto de las 46 está en Mercado Libre).
    { id: "pistola-agua", n: "Pistola de agua eléctrica Super", img: "img/pistola-negra.jpg", u: "unidad", cat: "Juguetes", w: 1, t: [[1,19000]], d: "Dispara con el gatillo, sin bombear. Tanque transparente tipo tambor y recarga USB.",
      vars: [
        { c: "Negra", img: "img/pistola-negra.jpg", s: 3 },
        { c: "Azul", img: "img/pistola-azul.jpg", s: 3 }
      ] },
    // pick = en vez de miniaturas de color se muestra un desplegable con ese nombre. s = stock real de cada variante (tope que se puede comprar).
    { id: "libros", n: "Libros para emprendedor", img: "img/libros/todos.jpg", u: "unidad", cat: "Libros", w: 0.4, t: [[1,10000]], d: "Once títulos de negocios, hábitos y desarrollo personal. Elegí el tuyo de la lista.", pick: "Título",
      vars: [
        { c: "El poder de las palabras", img: "img/libros/poder-palabras.jpg", s: 5 },
        { c: "Hábitos atómicos", img: "img/libros/habitos.jpg", s: 4 },
        { c: "Los cuatro acuerdos", img: "img/libros/cuatro-acuerdos.jpg", s: 4 },
        { c: "Piense y hágase rico", img: "img/libros/piense.jpg", s: 3 },
        { c: "Vendes o vendes", img: "img/libros/vendes.jpg", s: 3 },
        { c: "Este dolor no es mío", img: "img/libros/dolor.jpg", s: 3 },
        { c: "La biblioteca de la medianoche", img: "img/libros/biblioteca.jpg", s: 2 },
        { c: "El poder del ahora", img: "img/libros/ahora.jpg", s: 2 },
        { c: "Si lo crees, lo creas", img: "img/libros/crees.jpg", s: 2 },
        { c: "Cómo hacer que te pasen cosas buenas", img: "img/libros/cosas-buenas.jpg", s: 1 },
        { c: "El camino del artista", img: "img/libros/artista.jpg", s: 1 }
      ] },
    // Los combos usan los mismos ejemplares que los libros sueltos: s = el título con menos stock.
    { id: "combo-emprendedor", n: "Combo Emprendedor (3 libros)", img: "img/libros/combo-emprendedor.jpg", u: "combo", cat: "Libros", w: 1.2, s: 3, t: [[1,27000]], d: "Piense y hágase rico + Vendes o vendes + Hábitos atómicos." },
    { id: "combo-bienestar", n: "Combo Bienestar (3 libros)", img: "img/libros/combo-bienestar.jpg", u: "combo", cat: "Libros", w: 1.2, s: 2, t: [[1,27000]], d: "Este dolor no es mío + El poder del ahora + Los cuatro acuerdos." },
    { id: "combo-mentalidad", n: "Combo Mentalidad (2 libros)", img: "img/libros/combo-mentalidad.jpg", u: "combo", cat: "Libros", w: 0.8, s: 2, t: [[1,18500]], d: "El poder de las palabras + Si lo crees, lo creas." }
  ];
  // CLIPS (videos verticales tipo Mercado Libre). Son los mismos clips subidos a ML: se reproducen
  // directo desde su servidor. v = lo que va después de ".../playlists/" y antes de ".m3u8"
  // (se saca del código de la publicación en ML). ids = productos de esta página que muestra el clip.
  var CLIP_BASE = "https://http2.mlstatic.com/storage/shorts-api/videos-middleware/playlists/";
  var CLIPS = [
    // f = video propio guardado en la carpeta clips (en vez de v).
    { ids: ["pistola-agua"], f: "clips/pistola-agua.mp4" },
    { ids: ["antivibracion"], f: "clips/patas-2.mp4" },
    { ids: ["filtro"], f: "clips/mallas-2.mp4" },
    { ids: ["hose-azul", "hose-verde"], v: "5567475f-0858-4e71-8fda-8b4282565b76/qMnf4g" },
    { ids: ["ventilador"], v: "193d3c2e-1828-4305-90a9-05f6bc2545cf/oLXtEw" },
    { ids: ["wax"], v: "5596888d-3be1-4211-aaeb-d1b755e0d5fc/bVK2do" },
    { ids: ["secador"], v: "6f29708b-f797-4ee3-97dd-777f8cc2fa5c/PZkDQc" },
    { ids: ["taza"], v: "f6ab3102-182c-41c4-963d-8b5a9417d682/vpymIL" },
    { ids: ["hose-azul", "hose-verde"], v: "960bfbfd-788e-4bdb-aebb-47cfae90995b/ZZar52" },
    { ids: ["ventilador"], v: "21d111c8-d542-42cd-a70c-8c3b6e46372d/HjzDXg" },
    { ids: ["wax"], v: "57eef534-e7e3-4dcd-884a-14e8b5b6b85a/Slx5vZ" },
    { ids: ["hose-azul", "hose-verde"], v: "0aed2bf7-5721-4e76-9c40-45053bca9416/HTLLzx" },
    { ids: ["ventilador"], v: "4dba3fa6-1202-4341-a2f9-d3700e3bb339/Hi5khK" }
  ];

  // Más de esta cantidad por producto: se cotiza por WhatsApp (no se cobra online).
  var MAX_ONLINE_QTY = 50;

  function byId(id) { for (var i = 0; i < CATALOG.length; i++) if (CATALOG[i].id === id) return CATALOG[i]; return null; }
  function unitPrice(p, q) { var pr = p.t[0][1]; p.t.forEach(function (x) { if (q >= x[0]) pr = x[1]; }); return pr; }

  /* ===== ENVÍOS ===== */
  // AMBA / CABA: mismas zonas y precios que tu configuración de Envíos Flex en Mercado Libre (30/11/2026).
  // Un solo cobro por pedido, sin importar cuántos productos lleve.
  var FLEX = [
    { name: "Zona cercana", price: 4990, zones: ["Almirante Brown", "Lanús", "Lomas de Zamora"] },
    { name: "Zona media", price: 6990, zones: ["Avellaneda", "CABA", "Esteban Echeverría", "Quilmes"] },
    { name: "Zona lejana", price: 8990, zones: ["Berazategui", "Ezeiza", "Florencio Varela", "Hurlingham", "Ituzaingó", "José C. Paz", "La Matanza Norte", "La Matanza Sur", "Malvinas Argentinas", "Merlo", "Moreno", "Morón", "Nordelta", "San Fernando", "San Isidro", "San Martín", "San Miguel", "Tigre", "Tres de Febrero", "Vicente López"] },
    { name: "Zona muy lejana", price: 10490, zones: ["Berisso", "Campana", "Cañuelas", "Del Viso", "Derqui", "Ensenada", "Escobar", "Garín", "General Rodríguez", "Guernica", "Ingeniero Maschwitz", "La Plata Centro", "La Plata Norte", "La Plata Oeste", "Luján", "Marcos Paz", "Pilar", "San Vicente", "Villa Rosa", "Zárate"] }
  ];

  // Interior: tarifas de lista de Correo Argentino (MiCorreo), noviembre 2026, redondeadas para arriba.
  // Correo cobra por provincia de destino (3 zonas) y por escalón de peso.
  var PROVINCIAS = ["Buenos Aires", "CABA", "Catamarca", "Chaco", "Chubut", "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy", "La Pampa", "La Rioja", "Mendoza", "Misiones", "Neuquén", "Río Negro", "Salta", "San Juan", "San Luis", "Santa Cruz", "Santa Fe", "Santiago del Estero", "Tierra del Fuego", "Tucumán"];
  var ZONA_CORREO = { "Buenos Aires": 1, "CABA": 1, "Córdoba": 1, "Entre Ríos": 1, "La Pampa": 1, "Santa Fe": 1,
    "Chubut": 3, "Jujuy": 3, "Salta": 3, "Santa Cruz": 3, "Tierra del Fuego": 3 }; // el resto: zona 2
  // [hasta kg, zona 1, zona 2, zona 3]
  var CORREO = {
    dom: [[1, 10300, 11200, 11300], [3, 11200, 12300, 13500], [5, 17000, 19000, 21000], [10, 22700, 27000, 32500]],
    suc: [[1, 6800, 7500, 7800], [3, 8900, 9800, 11400], [5, 14100, 16900, 19900], [10, 21500, 25600, 30800]]
  };

  var ENVIOS = [
    { id: "flex", label: "Envío en el día (AMBA y CABA)" },
    { id: "correo_dom", label: "Correo Argentino a domicilio (interior, 2 a 5 días hábiles)" },
    { id: "correo_suc", label: "Correo Argentino a sucursal (interior, 2 a 5 días hábiles)" },
    { id: "cargas", label: "Transporte de cargas (mayorista, se paga al recibir)" }
  ];

  function correoPrice(table, kg, zona) {
    for (var i = 0; i < table.length; i++) if (kg <= table[i][0]) return table[i][zona];
    return null;
  }

  // items: [{ p, q }]. Devuelve { cost, label } o { error }.
  function shipping(envioId, zona, prov, items) {
    var env = null; ENVIOS.forEach(function (e) { if (e.id === envioId) env = e; });
    if (!env) return { error: "Elegí cómo querés recibir el pedido." };
    var real = items.filter(function (it) { return !it.p.noShip; });
    if (!real.length) return { cost: 0, label: env.label };
    if (envioId === "cargas") return { cost: 0, label: env.label };
    if (envioId === "flex") {
      for (var i = 0; i < FLEX.length; i++) if (FLEX[i].zones.indexOf(zona) >= 0) return { cost: FLEX[i].price, label: env.label + " · " + zona };
      return { error: "Elegí tu zona de entrega en AMBA / CABA." };
    }
    if (PROVINCIAS.indexOf(prov) < 0) return { error: "Elegí tu provincia." };
    var z = ZONA_CORREO[prov] || 2;
    var kg = real.reduce(function (s, it) { return s + (it.p.w || 0.5) * it.q; }, 0);
    var table = CORREO[envioId === "correo_suc" ? "suc" : "dom"];
    var boxes = Math.max(1, Math.ceil(kg / 10)); // más de 10 kg: se divide en varias cajas
    var each = correoPrice(table, kg / boxes, z);
    return { cost: each * boxes, label: env.label + " · " + prov + (boxes > 1 ? " · " + boxes + " cajas" : ""), kg: Math.round(kg * 10) / 10 };
  }

  var api = { CATALOG: CATALOG, CLIPS: CLIPS, CLIP_BASE: CLIP_BASE, MAX_ONLINE_QTY: MAX_ONLINE_QTY, byId: byId, unitPrice: unitPrice,
    FLEX: FLEX, PROVINCIAS: PROVINCIAS, ENVIOS: ENVIOS, shipping: shipping };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MM = api;
})(this);
