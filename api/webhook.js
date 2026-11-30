// Mercado Pago avisa acá cada vez que cambia un pago.
// Si el pago quedó APROBADO, se manda un WhatsApp al dueño con el pedido y el link a la etiqueta.
const crypto = require("crypto");
const labelKey = require("../lib/label-key.js");

// Verifica la firma x-signature de Mercado Pago (solo si cargaste MP_WEBHOOK_SECRET).
function validSignature(req, dataId) {
  const secret = process.env.MP_WEBHOOK_SECRET;
  if (!secret) return true;
  const sig = String(req.headers["x-signature"] || "");
  const reqId = String(req.headers["x-request-id"] || "");
  const parts = Object.fromEntries(sig.split(",").map(s => s.split("=").map(x => (x || "").trim())));
  if (!parts.ts || !parts.v1) return false;
  let manifest = "id:" + String(dataId).toLowerCase() + ";";
  if (reqId) manifest += "request-id:" + reqId + ";";
  manifest += "ts:" + parts.ts + ";";
  const h = crypto.createHmac("sha256", secret).update(manifest).digest("hex");
  try { return crypto.timingSafeEqual(Buffer.from(h), Buffer.from(parts.v1)); } catch (e) { return false; }
}

function fmt(n) { return "$" + Math.round(Number(n) || 0).toLocaleString("es-AR"); }

async function sendWhatsApp(text) {
  const key = process.env.CALLMEBOT_APIKEY, phone = process.env.WA_PHONE;
  if (!key || !phone) { console.error("Falta CALLMEBOT_APIKEY o WA_PHONE; aviso no enviado:\n" + text); return; }
  const url = "https://api.callmebot.com/whatsapp.php?phone=" + encodeURIComponent("+" + phone.replace(/\D/g, "")) +
    "&text=" + encodeURIComponent(text) + "&apikey=" + encodeURIComponent(key);
  const r = await fetch(url);
  if (!r.ok) console.error("CallMeBot error", r.status, await r.text());
}

module.exports = async (req, res) => {
  const q = req.query || {};
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  const type = body.type || q.type || q.topic;
  const dataId = (body.data && body.data.id) || q["data.id"] || q.id;
  if (type !== "payment" || !dataId) return res.status(200).send("ignorado");
  if (!validSignature(req, q["data.id"] || dataId)) return res.status(401).send("firma inválida");

  const token = process.env.MP_ACCESS_TOKEN;
  try {
    // Nunca se confía en lo que llega en el aviso: se consulta el pago real a Mercado Pago.
    const r = await fetch("https://api.mercadopago.com/v1/payments/" + encodeURIComponent(dataId), { headers: { Authorization: "Bearer " + token } });
    if (!r.ok) { console.error("No se pudo leer el pago", dataId, r.status); return res.status(200).send("ok"); }
    const pay = await r.json();
    if (pay.status !== "approved") return res.status(200).send("no aprobado");

    // Mercado Pago puede avisar varias veces del mismo pago: solo se avisa cuando se acaba de aprobar.
    const approvedAt = Date.parse(pay.date_approved || 0), updatedAt = Date.parse(pay.date_last_updated || 0);
    const isCreated = body.action === "payment.created";
    if (!isCreated && Math.abs(updatedAt - approvedAt) > 3 * 60 * 1000) return res.status(200).send("ya avisado");

    const m = pay.metadata || {}, b = m.buyer || {};
    const items = (pay.additional_info && pay.additional_info.items) || [];
    const host = req.headers["x-forwarded-host"] || req.headers.host;
    const label = "https://" + host + "/api/label?p=" + pay.id + "&k=" + labelKey(pay.id);

    const lines = ["✅ PEDIDO PAGO - Masita Market", "Pedido " + (m.order_id || pay.external_reference) + " · Pago MP #" + pay.id, ""];
    items.forEach(it => lines.push(it.quantity + " x " + it.title + " (" + fmt(it.unit_price) + " c/u)"));
    lines.push("Total cobrado: " + fmt(pay.transaction_amount), "",
      "Enviar a: " + (b.nombre || ""), (b.calle || "") + (b.piso ? " " + b.piso : ""),
      (b.loc || "") + ", " + (b.prov || "") + " (CP " + (b.cp || "") + ")", "Tel: " + (b.tel || ""), "Envío por: " + (b.envio || ""));
    if (b.dni) lines.push("DNI: " + b.dni);
    if (b.mail) lines.push("Email: " + b.mail);
    if (b.nota) lines.push("Nota: " + b.nota);
    lines.push("", "🖨️ Etiqueta para imprimir:", label);

    await sendWhatsApp(lines.join("\n"));
    return res.status(200).send("ok");
  } catch (e) {
    console.error("webhook error", e);
    return res.status(200).send("error registrado");
  }
};
