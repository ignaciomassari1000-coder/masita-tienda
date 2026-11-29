// Clave que protege el link de la etiqueta: sin ella nadie puede ver la dirección del cliente.
const crypto = require("crypto");
module.exports = function labelKey(paymentId) {
  return crypto.createHmac("sha256", process.env.LABEL_SECRET || "").update(String(paymentId)).digest("hex").slice(0, 24);
};
