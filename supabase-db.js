const CDN_URL = ['https:', '', 'esm.sh', '@supabase', 'supabase-js@2'].join('/');
const SUPABASE_URL = ['https:', '', 'amzxfczapjxqamjdsvlq.supabase.co'].join('/');
const SUPABASE_KEY = 'sb_publishable_9CvIV6ogY-56q-0yfw9Yfg_AKFwuHUz';

let supabaseClient = null;

async function getSupabase() {
  if (!supabaseClient) {
    const { createClient } = await import(CDN_URL);
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY);
  }
  return supabaseClient;
}

// =========================================================================
// 1. CATALOGUE & PRODUITS (AVEC IMAGES)
// =========================================================================
window.dbLoadProducts = async function () {
  try {
    const sb = await getSupabase();
    const { data, error } = await sb
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) console.error('Erreur lecture produits:', error.message);
    return data || [];
  } catch (e) {
    return [];
  }
};

window.dbAddProduct = async function (produit) {
  const sb = await getSupabase();
  const { error } = await sb.from('products').insert([{
    name: produit.name,
    category: produit.category || 'Offre GAC',
    description: produit.description || '',
    price: Number(produit.price) || 0,
    stock: Number(produit.stock) || 50,
    rate: Number(produit.rate) || 50,
    image: produit.image || ''
  }]);
  if (error) throw new Error(error.message);
};

window.dbDeleteProduct = async function (id) {
  const sb = await getSupabase();
  const { error } = await sb.from('products').delete().eq('id', id);
  if (error) throw new Error(error.message);
};

// =========================================================================
// 2. AFFILIÉS (INSCRIPTION, PHOTO, PIN, VIP, SUSPENSION & SOLDE)
// =========================================================================
window.dbSaveAffiliate = async function (affilie) {
  const sb = await getSupabase();
  const { error } = await sb.from('affiliates').insert([{
    name: affilie.name,
    phone: affilie.phone,
    country: affilie.country || 'Togo',
    email: affilie.email,
    code: affilie.code,
    avatar: affilie.avatar || '',
    pin_hash: affilie.pin_hash || '',
    tier: affilie.tier || 'simple',
    status: 'active'
  }]);
  if (error) throw new Error(error.message);
};

window.dbUpdateAffiliateAvatar = async function (codeAffilie, avatarDataUrl) {
  const sb = await getSupabase();
  const { error } = await sb
    .from('affiliates')
    .update({ avatar: avatarDataUrl })
    .ilike('code', String(codeAffilie || '').trim());
  if (error) throw new Error(error.message);
};

window.dbToggleAffiliateStatus = async function (affiliateId, newStatus) {
  const sb = await getSupabase();
  const { error } = await sb
    .from('affiliates')
    .update({ status: newStatus })
    .eq('id', affiliateId);
  if (error) throw new Error(error.message);
};

window.dbToggleAffiliateTier = async function (affiliateId, newTier) {
  const sb = await getSupabase();
  const { error } = await sb
    .from('affiliates')
    .update({ tier: newTier })
    .eq('id', affiliateId);
  if (error) throw new Error(error.message);
};

window.dbResetAffiliateBalance = async function (affiliateId) {
  const sb = await getSupabase();
  const { error } = await sb
    .from('affiliates')
    .update({ balance: 0 })
    .eq('id', affiliateId);
  if (error) throw new Error(error.message);
};

window.dbDeleteAffiliate = async function (affiliateId) {
  const sb = await getSupabase();
  const { error } = await sb
    .from('affiliates')
    .delete()
    .eq('id', affiliateId);
  if (error) throw new Error(error.message);
};

// =========================================================================
// 3. COMMANDES & DEMANDES DE RETRAIT
// =========================================================================
window.dbSaveOrder = async function (commande) {
  try {
    const sb = await getSupabase();
    const { error } = await sb.from('orders').insert([{
      client_name: commande.nom,
      client_phone: commande.tel,
      product_name: commande.produit,
      amount: Number(commande.montant) || 0,
      payment_method: commande.methode,
      tx_ref: commande.refTx,
      affiliate_code: commande.affilie || 'Direct',
      status: 'En attente'
    }]);
    if (error) console.error('Erreur Supabase Commande:', error.message);
  } catch (e) {
    console.error(e);
  }
};

window.dbRequestWithdrawal = async function (demande) {
  const sb = await getSupabase();
  const { error } = await sb.from('withdrawals').insert([{
    affiliate_code: demande.code,
    affiliate_name: demande.name,
    phone: demande.phone,
    payment_method: demande.method,
    amount: Number(demande.amount) || 0,
    status: 'En attente'
  }]);
  if (error) throw new Error(error.message);
};

// =========================================================================
// 4. ESPACE DIRECTEUR & ESPACE AFFILIÉ EN TEMPS RÉEL
// =========================================================================
window.dbLoadDirectorData = async function () {
  const sb = await getSupabase();
  const [resOrders, resAffiliates, resWithdrawals] = await Promise.all([
    sb.from('orders').select('*').order('created_at', { ascending: false }),
    sb.from('affiliates').select('*').order('created_at', { ascending: false }),
    sb.from('withdrawals').select('*').order('created_at', { ascending: false })
  ]);
  return {
    orders: resOrders.data || [],
    affiliates: resAffiliates.data || [],
    withdrawals: resWithdrawals.data || []
  };
};

window.dbApproveOrder = async function (orderId, affiliateCode, amount, ratePercent = 50) {
  const sb = await getSupabase();
  const { error: orderErr } = await sb.from('orders').update({ status: 'Validée' }).eq('id', orderId);
  if (orderErr) throw new Error(orderErr.message);

  let msgCommission = 'Commande validée (vente directe sans parrain).';
  if (affiliateCode && affiliateCode !== 'Direct' && affiliateCode !== 'Direct (aucun)') {
    const { data: aff } = await sb
      .from('affiliates')
      .select('id, name, balance, commission')
      .ilike('code', affiliateCode.trim())
      .maybeSingle();
    if (aff) {
      const gain = Math.round((Number(amount) || 0) * (Number(ratePercent) / 100));
      const { error: affErr } = await sb.from('affiliates').update({
        balance: Number(aff.balance || 0) + gain,
        commission: Number(aff.commission || 0) + gain
      }).eq('id', aff.id);
      if (affErr) throw new Error(affErr.message);
      msgCommission = `Commande validée ! +${gain.toLocaleString('fr-FR')} FCFA crédités à ${aff.name} (${affiliateCode}).`;
    }
  }
  return msgCommission;
};

window.dbApproveWithdrawal = async function (withdrawalId, affiliateCode, amount) {
  const sb = await getSupabase();
  const { data: aff } = await sb
    .from('affiliates')
    .select('id, name, balance')
    .ilike('code', String(affiliateCode || '').trim())
    .maybeSingle();
  if (aff) {
    const soldeActuel = Number(aff.balance || 0);
    const montantRetrait = Number(amount || 0);
    if (soldeActuel < montantRetrait) throw new Error(`Solde insuffisant (${soldeActuel} FCFA).`);
    const { error: affErr } = await sb.from('affiliates').update({ balance: soldeActuel - montantRetrait }).eq('id', aff.id);
    if (affErr) throw new Error(affErr.message);
  }
  const { error: wdErr } = await sb.from('withdrawals').update({ status: 'Payé' }).eq('id', withdrawalId);
  if (wdErr) throw new Error(wdErr.message);
  return `Retrait de ${Number(amount).toLocaleString('fr-FR')} FCFA validé.`;
};

window.dbLoadAffiliateData = async function (codeAffilie) {
  const sb = await getSupabase();
  const cleanCode = String(codeAffilie || '').trim();
  if (!cleanCode) return { affiliate: null, orders: [], withdrawals: [] };
  const [resAff, resOrders, resWithdrawals] = await Promise.all([
    sb.from('affiliates').select('*').ilike('code', cleanCode).maybeSingle(),
    sb.from('orders').select('*').ilike('affiliate_code', cleanCode).order('created_at', { ascending: false }),
    sb.from('withdrawals').select('*').ilike('affiliate_code', cleanCode).order('created_at', { ascending: false })
  ]);
  return {
    affiliate: resAff.data || null,
    orders: resOrders.data || [],
    withdrawals: resWithdrawals.data || []
  };
};
