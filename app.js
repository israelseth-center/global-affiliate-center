// =========================================================================
// 1. GESTION LOCALE & UTILITAIRES DE COMPATIBILITÉ GAC
// =========================================================================
const K = {
  products: 'gac_products_v6',
  orders: 'gac_orders_v6',
  affiliates: 'gac_affiliates_v5',
  transactions: 'gac_transactions_v6',
  withdrawals: 'gac_withdrawals_v6',
  settings: 'gac_settings_v7',
  coupons: 'gac_coupons_v7',
  audit: 'gac_audit_v6',
  reviews: 'gac_reviews_v6',
  tickets: 'gac_tickets_v6',
  chats: 'gac_chats_v6',
  roles: 'gac_roles_v6'
};

function get(key) {
  try { return JSON.parse(localStorage.getItem(key) || '[]'); }
  catch (e) { return []; }
}

function put(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function money(n) {
  return new Intl.NumberFormat('fr-FR').format(Number(n) || 0) + ' FCFA';
}

function uid(prefix = 'ID') {
  return prefix + '-' + Math.floor(100000 + Math.random() * 900000);
}

function uniqueCode() {
  return 'GAC-' + Math.floor(1000 + Math.random() * 9000);
}

function audit(action, detail = '') {
  const list = get(K.audit);
  list.unshift({ action, detail, at: new Date().toISOString(), date: new Date().toISOString() });
  put(K.audit, list.slice(0, 100));
}

// Fonctions raccourcies utilisées par vos différentes pages
const getProducts = () => get(K.products);
const addProduct = (p) => { const l = get(K.products); l.unshift({ id: uid('PRD'), ...p }); put(K.products, l); };
const getOrders = () => get(K.orders);
const saveOrder = (o) => { const l = get(K.orders); l.unshift({ id: uid('CMD'), createdAt: new Date().toISOString(), status: 'En attente', ...o }); put(K.orders, l); };
const getAffiliates = () => get(K.affiliates);
const saveAffiliates = (l) => put(K.affiliates, l);
const getTransactions = () => get(K.transactions);
const getWithdrawals = () => get(K.withdrawals);
const getAudit = () => get(K.audit);
const getReviews = () => get(K.reviews);
const saveReviews = (l) => put(K.reviews, l);
const getTickets = () => get(K.tickets);
const saveTickets = (l) => put(K.tickets, l);
const getChats = () => get(K.chats);
const saveChats = (l) => put(K.chats, l);
const getRoles = () => get(K.roles);
const addCoupon = (c) => { const l = get(K.coupons); l.push(c); put(K.coupons, l); };

function exportCSV(filename, rows) {
  if (!rows || !rows.length) return alert('Aucune donnée à exporter.');
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(';'),
    ...rows.map(r => headers.map(h => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(';'))
  ].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

// =========================================================================
// 2. ICÔNE OFFICIELLE DU SITE, LOGO D'EN-TÊTE & SUIVI PARRAIN (?ref=...)
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  let favicon = document.querySelector("link[rel~='icon']");
  if (!favicon) {
    favicon = document.createElement('link');
    favicon.rel = 'icon';
    favicon.type = 'image/png';
    document.head.appendChild(favicon);
  }
  favicon.href = 'logo-gac.png';

  let appleIcon = document.querySelector("link[rel='apple-touch-icon']");
  if (!appleIcon) {
    appleIcon = document.createElement('link');
    appleIcon.rel = 'apple-touch-icon';
    document.head.appendChild(appleIcon);
  }
  appleIcon.href = 'logo-gac.png';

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

  const refParam = new URLSearchParams(window.location.search).get('ref');
  if (refParam) localStorage.setItem('gac_active_ref', refParam.trim());
});

// =========================================================================
// 3. ASSISTANT IA GAC STYLE WHATSAPP (ACTIF SUR TOUTES LES PAGES)
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.gac-wa-widget-btn')) return;

  const waUrlDirect = ['https:', '', 'wa.me', '22890024514'].join('/');

  const btnOpen = document.createElement('button');
  btnOpen.className = 'gac-wa-widget-btn';
  btnOpen.innerHTML = '💬 Assistant GAC';

  const box = document.createElement('div');
  box.className = 'gac-wa-box';
  box.innerHTML = `
    <div class="gac-wa-header">
      <div>
        <strong style="display:block;font-size:0.98rem;">🤖 Assistant IA — GAC</strong>
        <small style="color:#a7f3d0;">● En ligne · Réponse instantanée</small>
      </div>
      <button id="gacWaClose" style="background:transparent;color:#fff;font-size:1.2rem;padding:4px 8px;">✕</button>
    </div>
    <div class="gac-wa-messages" id="gacWaMsgs">
      <div class="gac-msg-bot">Bonjour ! 👋 Je suis l'assistant virtuel de <b>Global Affiliate Center (GAC)</b>. Posez-moi votre question ou choisissez un sujet ci-dessous :</div>
    </div>
    <div class="gac-wa-chips">
      <button class="gac-wa-chip" data-q="Comment devenir affilié ?">🚀 Devenir affilié</button>
      <button class="gac-wa-chip" data-q="Quels sont les paliers 500 et 1000 affiliés ?">🏆 Paliers 10% / 20%</button>
      <button class="gac-wa-chip" data-q="Comment payer ?">💳 Mixx / Flooz</button>
      <button class="gac-wa-chip" data-q="Délais de livraison au Togo ?">🚚 Livraison Togo</button>
      <button class="gac-wa-chip" data-q="Comment retirer mes gains ?">🏦 Retraits</button>
    </div>
    <form class="gac-wa-input-row" id="gacWaForm">
      <input id="gacWaInput" placeholder="Écrivez votre message..." autocomplete="off">
      <button type="submit">➤</button>
    </form>
  `;

  document.body.appendChild(btnOpen);
  document.body.appendChild(box);

  btnOpen.onclick = () => {
    box.style.display = box.style.display === 'flex' ? 'none' : 'flex';
  };
  document.getElementById('gacWaClose').onclick = () => {
    box.style.display = 'none';
  };

  function repondreIA(question) {
    const q = question.toLowerCase();

    if (q.includes('bonjour') || q.includes('salut') || q.includes('bonsoir') || q.includes('allo')) {
      return "Bonjour et bienvenue chez <b>Global Affiliate Center</b> ! 🙌 Comment puis-je vous aider aujourd'hui (achat d'un produit, inscription affilié ou suivi d'un retrait) ?";
    }
    if (q.includes('affili') || q.includes('inscri') || q.includes('gagner') || q.includes('lien') || q.includes('partenaire') || q.includes('gratuit') || q.includes('place')) {
      const slots = localStorage.getItem('gac_free_slots') ?? '5';
      return `Bonne nouvelle : <b>${slots} place(s) d'inscription gratuite</b> sont actuellement ouvertes ! Rendez-vous sur <a href='register.html'>Devenir affilié</a> pour créer votre compte, ajouter votre photo et recevoir votre code secret.`;
    }
    if (q.includes('palier') || q.includes('500') || q.includes('1000') || q.includes('vip') || q.includes('bonus')) {
      return "🏆 <b>Paliers de performance GAC :</b><br>• Dès <b>500 affiliés inscrits</b> : vous débloquez <b>10 % de commission</b> sur votre réseau.<br>• Dès <b>1 000 affiliés inscrits</b> : vous passez à <b>20 % de commission</b> !";
    }
    if (q.includes('pay') || q.includes('mixx') || q.includes('flooz') || q.includes('tmoney') || q.includes('command') || q.includes('acheter')) {
      return "Les paiements se font simplement par <b>Mixx by Yas</b> ou <b>Flooz</b> au <b>+228 90 02 45 14</b>. Choisissez votre article sur <a href='products.html'>Catalogue</a> puis renseignez votre référence SMS sur <a href='orders.html'>Commander</a>.";
    }
    if (q.includes('livraison') || q.includes('lome') || q.includes('lomé') || q.includes('zanguera') || q.includes('togo') || q.includes('delai') || q.includes('délai')) {
      return "📦 <b>Produits numériques & formations :</b> accès envoyé immédiatement après validation du paiement.<br>🚚 <b>Produits physiques au Togo :</b> livraison rapide sous <b>24h à 48h</b> à Lomé et expédition vers les villes de l'intérieur.";
    }
    if (q.includes('retrait') || q.includes('argent') || q.includes('solde') || q.includes('commission') || q.includes('minimum')) {
      return "Dès que votre solde atteint <b>2 000 FCFA</b>, demandez votre retrait depuis votre <a href='affiliate.html'>Espace Affilié</a>. Le transfert est effectué sous <b>24h à 48h</b> sur votre numéro Mixx by Yas ou Flooz.";
    }
    if (q.includes('mlm') || q.includes('parrain') || q.includes('filleul') || q.includes('niveau') || q.includes('equipe')) {
      return "Notre réseau <a href='mlm.html'>MLM</a> vous rémunère sur 3 niveaux : <b>100 %</b> de la commission sur vos ventes directes, <b>3 %</b> sur le niveau 2 et <b>1 %</b> sur le niveau 3.";
    }
    if (q.includes('produit') || q.includes('prix') || q.includes('tarif') || q.includes('catalogue') || q.includes('offre')) {
      return "Consultez toutes nos offres disponibles avec leurs tarifs en FCFA et photos directement sur notre <a href='products.html'>Catalogue officiel</a>.";
    }
    if (q.includes('fondateur') || q.includes('qui') || q.includes('contact') || q.includes('numero') || q.includes('directeur')) {
      return "<b>GAC — Global Affiliate Center</b> a été fondé par <b>HOUNKPATI ISRAËL SETH</b>. Vous pouvez joindre la direction directement sur WhatsApp au <b>+228 90 02 45 14</b>.";
// =========================================================================
// 4. APPLICATION MOBILE PWA : BOUTON TÉLÉCHARGER EN BAS DE PAGE
// =========================================================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

document.addEventListener('DOMContentLoaded', () => {
  const footer = document.querySelector('.gac-footer');
  if (!footer || document.getElementById('gacAppInstallBanner')) return;

  const banner = document.createElement('div');
  banner.id = 'gacAppInstallBanner';
  banner.style.cssText = 'max-width:680px;margin:0 auto 24px;padding:18px 20px;background:#111827;color:#ffffff;border-radius:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;text-align:left;';
  banner.innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;">
      <img src="logo-gac.png" alt="App GAC" style="width:46px;height:46px;border-radius:12px;border:1.5px solid #f59e0b;object-fit:cover;">
      <div>
        <strong style="display:block;font-size:1rem;color:#ffffff;">📱 Application Mobile GAC</strong>
        <small style="color:#cbd5e1;">Installez l'application officielle sur votre téléphone (Android & iOS)</small>
      </div>
    </div>
    <button id="btnInstallGacApp" style="background:linear-gradient(135deg,#fbbf24,#d97706);color:#111827;font-weight:800;padding:11px 20px;border-radius:999px;border:none;cursor:pointer;">⬇️ Télécharger l'App GAC</button>
  `;

  footer.prepend(banner);

  document.getElementById('btnInstallGacApp').addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
    } else {
      alert(
        "📲 Pour installer l'application GAC sur votre téléphone :\n\n" +
        "• Sur Android (Chrome) : appuyez sur les 3 points (⋮) en haut à droite puis sur « Installer l'application » ou « Ajouter à l'écran d'accueil ».\n" +
        "• Sur iPhone (Safari) : appuyez sur le bouton Partager (⬆️) puis sur « Sur l'écran d'accueil »."
      );
    }
  });
});
