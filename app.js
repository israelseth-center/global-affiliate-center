function sendOrderToWhatsApp(order, txRef = "") {
  const ref = txRef || order.txRef || "";
  const msg = [
    `🛒 *NOUVELLE COMMANDE GAC* (${order.id})`,
    `• Client : ${order.customerName} (${order.phone})`,
    `• Produit : ${order.productName} (x${order.qty})`,
    `• Total payé : ${money(order.total)}`,
    `• Réseau : ${order.paymentMethod}`,
    ref ? `• Réf. SMS : ${ref}` : "",
    order.affiliateCode ? `• Code Affilié : ${order.affiliateCode}` : ""
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me{GAC_PAYMENT.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
}
