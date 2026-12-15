// Crea el pago en Mercado Pago (Checkout Pro) y devuelve el link al que se manda al cliente.
// La tarjeta se carga en la página de Mercado Pago: este servidor nunca ve datos de tarjeta.
// Los precios se recalculan acá con el catálogo, nunca se confía en lo que manda el navegador.
const MM = require("../lib/catalog.js");

function clean(v, max) { return String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max || 120); }

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Método no permitido" }); }
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) return res.status(500).json({ error: "Falta configurar MP_ACCESS_TOKEN en Vercel." });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || !Array.isArray(body.items) || !body.buyer) return res.status(400).json({ error: "Pedido inválido." });

  const items = [];
  // Los colores de un mismo producto se suman para el descuento por cantidad.
  const tot = {}, porVar = {};
  for (const it of body.items.slice(0, 30)) { const q = parseInt(it.q, 10); if (MM.byId(String(it.id)) && q > 0) tot[String(it.id)] = (tot[String(it.id)] || 0) + q; }
  for (const it of body.items.slice(0, 30)) {
    const p = MM.byId(String(it.id));
    const q = parseInt(it.q, 10);
    if (!p || !q || q < 1) continue;
    if (tot[p.id] > MM.MAX_ONLINE_QTY) return res.status(400).json({ error: "Más de " + MM.MAX_ONLINE_QTY + " unidades de un producto se cotiza por WhatsApp." });
    const v = p.vars ? (p.vars.filter(x => x.c === String(it.c || ""))[0] || p.vars[0]) : null;
    const tope = (v && v.s) || p.s;
    if (tope) {
      const k = p.id + "|" + (v ? v.c : "");
      porVar[k] = (porVar[k] || 0) + q;
      if (porVar[k] > tope) return res.status(400).json({ error: "De \"" + (v ? v.c : p.n) + "\" quedan " + tope + ". Ajustá la cantidad." });
    }
    items.push({ id: p.id, title: p.n + (v ? " - " + v.c : ""), quantity: q, unit_price: MM.unitPrice(p, tot[p.id]), currency_id: "ARS" });
  }
  if (!items.length) return res.status(400).json({ error: "El pedido está vacío." });

  const b = body.buyer;
  const buyer = {
    nombre: clean(b.nombre, 80), tel: clean(b.tel, 30), mail: clean(b.mail, 100), dni: clean(b.dni, 11).replace(/\D/g, ""),
    calle: clean(b.calle, 120), piso: clean(b.piso, 40), loc: clean(b.loc, 80),
    prov: clean(b.prov, 60), cp: clean(b.cp, 12), zona: clean(b.zona, 60), nota: clean(b.nota, 300)
  };
  const envioId = clean(b.envio, 20);
  const need = ["nombre", "tel", "calle", "loc", "prov", "cp"];
  if (envioId !== "flex") need.push("dni", "mail");
  const faltan = need.filter(k => !buyer[k]);
  if (faltan.length) return res.status(400).json({ error: "Faltan datos de envío: " + faltan.join(", ") });

  // El envío también se calcula acá (zonas Flex / tarifas de Correo), nunca se toma lo que manda el navegador.
  const ship = MM.shipping(envioId, buyer.zona, buyer.prov, items.map(it => ({ p: MM.byId(it.id), q: it.quantity })));
  if (ship.error) return res.status(400).json({ error: ship.error });
  buyer.envio = ship.label;
  buyer.envio_costo = ship.cost;
  if (ship.cost > 0) items.push({ id: "envio", title: "Envío: " + ship.label, quantity: 1, unit_price: ship.cost, currency_id: "ARS" });

  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const base = "https://" + host;
  const orderId = "MM-" + Date.now().toString(36).toUpperCase();

  const pref = {
    items,
    payer: buyer.mail ? { name: buyer.nombre, email: buyer.mail } : { name: buyer.nombre },
    external_reference: orderId,
    // Los datos de envío viajan con el pago y vuelven en el aviso de pago aprobado.
    metadata: { order_id: orderId, buyer },
    statement_descriptor: "MASITA MARKET",
    back_urls: { success: base + "/gracias.html", pending: base + "/gracias.html?estado=pendiente", failure: base + "/?pago=rechazado" },
    auto_return: "approved",
    notification_url: base + "/api/webhook?source_news=webhooks"
  };

  try {
    const r = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json", "X-Idempotency-Key": orderId },
      body: JSON.stringify(pref)
    });
    const data = await r.json();
    if (!r.ok) { console.error("MP preference error", r.status, JSON.stringify(data)); return res.status(502).json({ error: "Mercado Pago no pudo crear el pago. Probá de nuevo o escribinos por WhatsApp." }); }
    return res.status(200).json({ url: data.init_point, order: orderId });
  } catch (e) {
    console.error("MP fetch failed", e);
    return res.status(502).json({ error: "No pudimos conectar con Mercado Pago." });
  }
};
