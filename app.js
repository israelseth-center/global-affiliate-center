const K = {
  affiliates:"gac_affiliates_v7", products:"gac_products_v7", orders:"gac_orders_v7",
  transactions:"gac_transactions_v7", withdrawals:"gac_withdrawals_v7", users:"gac_users_v7",
  coupons:"gac_coupons_v7", notifications:"gac_notifications_v7", audit:"gac_audit_v7",
  settings:"gac_settings_v7", sessions:"gac_sessions_v7", referrals:"gac_referrals_v7"
};
const GAC_PAYMENT = {
  mixx: "90 02 45 14",
  flooz: "99 17 95 34",
  owner: "HOUNKPATI ISRAËL SETH",
  whatsapp: "22890024514"
};
const seed = (key, value) => { if(!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); };
const get = key => JSON.parse(localStorage.getItem(key)||"[]");
const put = (key,v) => localStorage.setItem(key,JSON.stringify(v));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const money = n => new Intl.NumberFormat("fr-FR").format(Number(n||0))+" FCFA";
const esc = s => String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"'"}[m]));

seed(K.settings,{siteName:"GAC — Global Affiliate Center",currency:"FCFA",language:"fr",deliveryFee:1500,lowStock:5,mlmRates:[10,3,1]});
seed(K.products,[
 {id:"P001",name:"Pack Digital Starter",price:15000,stock:20,category:"Digital",popular:90,image:"",rate:10},
 {id:"P002",name:"Pack Business Pro",price:45000,stock:12,category:"Business",popular:85,image:"",rate:10},
 {id:"P003",name:"Pack Créateur",price:25000,stock:8,category:"Création",popular:78,image:"",rate:12}
]);
seed(K.affiliates,[
 {id:"A001",name:"Jean Affiliate",phone:"90000001",email:"demo@gac.local",country:"Togo",code:"GAC10001",active:true,level:1,parentCode:"",photo:"",balance:12000},
 {id:"A002",name:"Amina K.",phone:"90000002",email:"amina@gac.local",country:"Togo",code:"GAC10002",active:true,level:2,parentCode:"GAC10001",photo:"",balance:4000},
 {id:"A003",name:"Kossi M.",phone:"90000003",email:"kossi@gac.local",country:"Togo",code:"GAC10003",active:true,level:3,parentCode:"GAC10002",photo:"",balance:1500}
]);
seed(K.orders,[]);
seed(K.transactions,[]);
seed(K.withdrawals,[]);
seed(K.users,[]);
seed(K.coupons,[{id:"CP1",code:"GAC10",type:"percent",value:10,expires:"2030-12-31",active:true}]);
seed(K.notifications,[]);
seed(K.audit,[]);
seed(K.sessions,[]);
seed(K.referrals,[]);

function audit(action,detail=""){
  const a=get(K.audit); a.unshift({id:uid("LOG"),at:new Date().toISOString(),action,detail});
  put(K.audit,a.slice(0,500));
}
function notify(title,message,role="all"){
  const n=get(K.notifications); n.unshift({id:uid("N"),title,message,role,read:false,at:new Date().toISOString()});
  put(K.notifications,n.slice(0,200));
}
function affiliateByCode(code){ return get(K.affiliates).find(a=>a.code===code); }
function productById(id){ return get(K.products).find(p=>p.id===id); }
function calcCoupon(code,subtotal){
  const c=get(K.coupons).find(x=>x.code.toUpperCase()===String(code||"").trim().toUpperCase() && x.active && new Date(x.expires)>=new Date());
  if(!c) return {discount:0,coupon:null};
  return {discount:c.type==="percent"?subtotal*c.value/100:Math.min(c.value,subtotal),coupon:c};
}
function mlmForSale(order, directCommission){
  const rates=(get(K.settings).mlmRates||[10,3,1]);
  const result=[]; let code=order.affiliateCode;
  for(let level=0; level<rates.length && code; level++){
    const a=affiliateByCode(code); if(!a) break;
    const amount = directCommission * (level===0 ? 1 : rates[level]/100);
    result.push({affiliateCode:a.code,affiliateName:a.name,level:level+1,amount});
    code=a.parentCode;
  }
  return result;
}
function createOrder(data){
  const products=get(K.products), p=products.find(x=>x.id===data.productId);
  if(!p) throw Error("Produit introuvable");
  const qty=Math.max(1,Number(data.qty||1));
  if(p.stock<qty) throw Error("Stock insuffisant");
  const subtotal=p.price*qty, cp=calcCoupon(data.coupon,subtotal);
  const total=Math.max(0,subtotal-cp.discount)+Number(data.deliveryFee||0);
  const o={id:uid("ORD"),createdAt:new Date().toISOString(),status:"En attente",paymentStatus:"Non payé",
    customerName:data.customerName,phone:data.phone,address:data.address,productId:p.id,productName:p.name,
    qty,subtotal,discount:cp.discount,total,coupon:cp.coupon?.code||"",affiliateCode:data.affiliateCode||"",
    paymentMethod:data.paymentMethod||"Mixx by Yas",txRef:data.txRef||"",deliveryStatus:"À préparer"};
  const orders=get(K.orders); orders.unshift(o); put(K.orders,orders);
  audit("Commande créée",o.id); notify("Nouvelle commande",p.name + " — " + money(total),"director");
  return o;
}
function sendOrderToWhatsApp(order, txRef = "") {
  const ref = txRef || order.txRef || "";
  const msg = [
    "🛒 *NOUVELLE COMMANDE GAC* (" + order.id + ")",
    "• Client : " + order.customerName + " (" + order.phone + ")",
    "• Produit : " + order.productName + " (x" + order.qty + ")",
    "• Total payé : " + money(order.total),
    "• Réseau : " + order.paymentMethod,
    ref ? "• Réf. SMS : " + ref : "",
    order.affiliateCode ? "• Code Affilié : " + order.affiliateCode : ""
  ].filter(Boolean).join("\n");
  const waUrl = "https://" + "wa.me/" + GAC_PAYMENT.whatsapp + "?text=" + encodeURIComponent(msg);
  window.open(waUrl, "_blank");
}
function payOrder(id,method){
  const orders=get(K.orders), o=orders.find(x=>x.id===id); if(!o) return;
  o.paymentMethod=method; o.paymentStatus="Payé"; o.status="Confirmée";
  const p=productById(o.productId); if(p){p.stock=Math.max(0,p.stock-o.qty);put(K.products,get(K.products).map(x=>x.id===p.id?p:x));}
  if(o.affiliateCode){
    const direct=(o.subtotal-o.discount)*(Number(p?.rate||10)/100);
    const t=get(K.transactions);
    const chain=mlmForSale(o,direct);
    chain.forEach(c=>t.unshift({id:uid("TX"),orderId:o.id,affiliateCode:c.affiliateCode,affiliateName:c.affiliateName,
      level:c.level,amount:c.amount,type:"Commission",date:new Date().toISOString()}));
    put(K.transactions,t);
    chain.forEach(c=>{const aa=affiliateByCode(c.affiliateCode); if(aa){aa.balance=Number(aa.balance||0)+c.amount;put(K.affiliates,get(K.affiliates).map(x=>x.id===aa.id?aa:x));}
      notify("Commission",money(c.amount) + " — niveau " + c.level,c.affiliateCode);});
  }
  audit("Paiement confirmé",o.id + " via " + method); notify("Paiement confirmé",o.id,"director");
  put(K.orders,orders);
}
function requestWithdrawal(code,amount,method,account){
  const a=affiliateByCode(code); if(!a) throw Error("Affilié introuvable");
  amount=Number(amount); if(amount<=0 || amount>a.balance) throw Error("Montant invalide");
  const w=get(K.withdrawals); w.unshift({id:uid("WD"),affiliateCode:code,affiliateName:a.name,amount,method,account,
    status:"En attente",createdAt:new Date().toISOString()}); put(K.withdrawals,w);
  notify("Demande de retrait",a.name + " — " + money(amount),"director"); audit("Retrait demandé",code);
}
function approveWithdrawal(id,ok){
  const ws=get(K.withdrawals), w=ws.find(x=>x.id===id); if(!w)return;
  w.status=ok?"Validé":"Refusé"; w.processedAt=new Date().toISOString();
  if(ok){const a=affiliateByCode(w.affiliateCode);if(a){a.balance-=w.amount;put(K.affiliates,get(K.affiliates).map(x=>x.id===a.id?a:x));}}
  put(K.withdrawals,ws); notify(ok?"Retrait validé":"Retrait refusé",w.affiliateName + " — " + money(w.amount),w.affiliateCode); audit(ok?"Retrait validé":"Retrait refusé",w.id);
}
function addCoupon(data){
  const c=get(K.coupons); c.unshift({id:uid("CP"),code:data.code.toUpperCase(),type:data.type,value:Number(data.value),expires:data.expires,active:true});
  put(K.coupons,c); audit("Code promo créé",data.code);
}
function addProduct(data){
  const p=get(K.products); p.unshift({id:uid("P"),...data,price:Number(data.price),stock:Number(data.stock),rate:Number(data.rate||10),popular:Number(data.popular||0)});
  put(K.products,p); audit("Produit ajouté",data.name);
}
function exportCSV(filename,rows){
  const keys=[...new Set(rows.flatMap(x=>Object.keys(x)))];
  const csv=[keys.join(";"),...rows.map(r=>keys.map(k=>'"' + String(r[k]??"").replaceAll('"','""') + '"').join(";"))].join("\n");
  const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}), a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download=filename;a.click();URL.revokeObjectURL(a.href);
}
function init(){
  document.querySelectorAll("[data-i18n]").forEach(el=>{const s=el.dataset.i18n;if(s==="dashboard")el.textContent="Tableau de bord";});
  const s=get(K.settings)[0]||{}; document.documentElement.lang=s.language==="en"?"en":"fr";
}
document.addEventListener("DOMContentLoaded",init);
// Injection automatique du bouton flottant WhatsApp sur toutes les pages
document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.gac-whatsapp-float')) return;

  const numeroWhatsApp = '22890024514';
  const messageAccueil = encodeURIComponent("Bonjour GAC ! J'ai besoin d'informations concernant la plateforme d'affiliation ou une commande.");

  const btnWa = document.createElement('a');
  btnWa.className = 'gac-whatsapp-float';
  btnWa.href = ['https:', '', 'wa.me', numeroWhatsApp + '?text=' + messageAccueil].join('/');
  btnWa.target = '_blank';
  btnWa.rel = 'noopener noreferrer';
  btnWa.innerHTML = '<span>💬 Support WhatsApp</span>';

  document.body.appendChild(btnWa);
});
// Liaison automatique des boutons "Commander" de products.html vers orders.html
document.addEventListener('DOMContentLoaded', () => {
  if (!window.location.pathname.includes('products.html')) return;

  // Récupère et mémorise le code parrain (?ref=...) s'il est présent dans l'URL
  const urlParams = new URLSearchParams(window.location.search);
  const refUrl = urlParams.get('ref');
  if (refUrl) localStorage.setItem('gac_active_ref', refUrl);
  const refCode = refUrl || localStorage.getItem('gac_active_ref') || '';

  const lierBoutonsProduits = () => {
    document.querySelectorAll('.card').forEach((carte) => {
      const bouton = carte.querySelector('a, button');
      if (!bouton || bouton.dataset.gacLinked) return;

      const texteBtn = bouton.textContent.toLowerCase();
      if (!texteBtn.includes('commander') && !texteBtn.includes('acheter') && !texteBtn.includes('choisir')) return;

      // Extrait le nom du produit (premier titre h2, h3 ou strong)
      const titreEl = carte.querySelector('h2, h3, h4, strong');
      const nomProduit = titreEl ? titreEl.textContent.trim() : 'Produit GAC';

      // Extrait le montant en chiffres (ex: "5 000 FCFA" -> "5000")
      const matchPrix = carte.textContent.match(/(\d[\d\s.,]*)\s*(FCFA|CFA|F)/i);
      const prixProduit = matchPrix ? matchPrix[1].replace(/[\s.,]/g, '') : '';

      const params = new URLSearchParams();
      params.set('product', nomProduit);
      if (prixProduit) params.set('price', prixProduit);
      if (refCode) params.set('ref', refCode);

      const lienCommande = 'orders.html?' + params.toString();

      if (bouton.tagName === 'A') {
        bouton.href = lienCommande;
      } else {
        bouton.onclick = (e) => {
          e.preventDefault();
          window.location.href = lienCommande;
        };
      }
      bouton.dataset.gacLinked = '1';
    });
  };

  lierBoutonsProduits();
  // Relance après 400ms au cas où les produits sont générés dynamiquement par app.js
  setTimeout(lierBoutonsProduits, 400);
});
// Applique automatiquement l'icône du site (favicon + Apple Touch Icon + logo d'en-tête)
document.addEventListener('DOMContentLoaded', () => {
  // 1. Icône d'onglet navigateur (Favicon)
  let favicon = document.querySelector("link[rel~='icon']");
  if (!favicon) {
    favicon = document.createElement('link');
    favicon.rel = 'icon';
    favicon.type = 'image/png';
    document.head.appendChild(favicon);
  }
  favicon.href = 'logo-gac.png';

  // 2. Icône d'écran d'accueil mobile (Apple / Android)
  let appleIcon = document.querySelector("link[rel='apple-touch-icon']");
  if (!appleIcon) {
    appleIcon = document.createElement('link');
    appleIcon.rel = 'apple-touch-icon';
    document.head.appendChild(appleIcon);
  }
  appleIcon.href = 'logo-gac.png';

  // 3. Logo rond dans la barre du haut à côté de "GAC"
  const brand = document.querySelector('.brand');
  if (brand && !brand.querySelector('img')) {
    const img = document.createElement('img');
    img.src = 'logo-gac.png';
    img.alt = 'GAC';
    img.style.cssText = 'width:36px;height:36px;border-radius:50%;object-fit:cover;border:1.5px solid #f59e0b;margin-right:10px;';
    brand.prepend(img);
    brand.style.display = 'inline-flex';
    brand.style.alignItems = 'center';
  }
});
