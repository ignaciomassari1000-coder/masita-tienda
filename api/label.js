// Etiqueta de envío lista para imprimir (10 x 15 cm) de un pedido pagado.
// Solo se abre con el link que llega por WhatsApp (lleva una clave secreta).
const crypto = require("crypto");
const labelKey = require("../lib/label-key.js");

function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

module.exports = async (req, res) => {
  const { p, k } = req.query || {};
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  if (!process.env.LABEL_SECRET) return res.status(500).send("Falta configurar LABEL_SECRET en Vercel.");
  const good = labelKey(p || "");
  if (!p || !/^\d+$/.test(p) || !k || k.length !== good.length || !crypto.timingSafeEqual(Buffer.from(k), Buffer.from(good))) {
    return res.status(403).send("Link inválido.");
  }

  const r = await fetch("https://api.mercadopago.com/v1/payments/" + p, { headers: { Authorization: "Bearer " + process.env.MP_ACCESS_TOKEN } });
  if (!r.ok) return res.status(404).send("No se encontró el pago.");
  const pay = await r.json();
  if (pay.status !== "approved") return res.status(409).send("Este pago no está aprobado (estado: " + esc(pay.status) + "). No despachar.");

  const m = pay.metadata || {}, b = m.buyer || {};
  const items = (pay.additional_info && pay.additional_info.items) || [];
  const order = m.order_id || pay.external_reference || "";
  const sender = process.env.SENDER_TEXT || "Masita Market · Lomas de Zamora, Buenos Aires · Tel 11 7888-0281";
  const fecha = new Date(pay.date_approved || Date.now()).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" });

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Etiqueta ${esc(order)}</title>
<style>
@page{size:100mm 150mm;margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:Arial,Helvetica,sans-serif;background:#eee;color:#000}
.label{width:100mm;height:150mm;margin:12px auto;background:#fff;border:2px solid #000;padding:5mm;display:flex;flex-direction:column;gap:3mm}
.top{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #000;padding-bottom:2mm}
.top b{font-size:18px}
.box{border:1px solid #000;padding:2.5mm}
.k{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.05em}
.to{font-size:17px;line-height:1.35;font-weight:700}
.cp{font-size:30px;font-weight:900;letter-spacing:.04em}
.small{font-size:11px;line-height:1.4}
ul{margin:1mm 0 0;padding-left:4mm}
.bar{display:flex;justify-content:center;padding:6px}
button{font:inherit;font-weight:700;padding:10px 18px;border:0;border-radius:8px;background:#1E6FE0;color:#fff;cursor:pointer}
@media print{body{background:#fff}.label{margin:0;border:none}.bar{display:none}}
</style></head><body>
<div class="bar"><button onclick="window.print()">Imprimir etiqueta</button></div>
<div class="label">
  <div class="top"><b>PEDIDO ${esc(order)}</b><span class="small">PAGADO · ${esc(fecha)}</span></div>
  <div class="box"><div class="k">Destinatario</div>
    <div class="to">${esc(b.nombre)}<br>${esc(b.calle)}${b.piso ? " · " + esc(b.piso) : ""}<br>${esc(b.loc)}, ${esc(b.prov)}</div>
    <div class="cp">CP ${esc(b.cp)}</div>
    <div class="small">Tel: ${esc(b.tel)}${b.dni ? " · DNI " + esc(b.dni) : ""}${b.mail ? " · " + esc(b.mail) : ""}</div>
  </div>
  <div class="box small"><div class="k">Remitente</div>${esc(sender)}</div>
  <div class="box small"><div class="k">Envío por</div>${esc(b.envio || "-")}</div>
  <div class="box small"><div class="k">Contenido</div><ul>${items.filter(it => it.id !== "envio").map(it => `<li>${esc(it.quantity)} x ${esc(it.title)}</li>`).join("")}</ul>
    ${b.nota ? `<div style="margin-top:2mm"><b>Nota:</b> ${esc(b.nota)}</div>` : ""}</div>
  <div class="small" style="margin-top:auto">Pago Mercado Pago #${esc(pay.id)}</div>
</div>
</body></html>`);
};
