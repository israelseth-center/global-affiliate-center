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

window.dbSaveAffiliate = async function (affilie) {
  try {
    const sb = await getSupabase();
    const { error } = await sb.from('affiliates').insert([{
      name: affilie.name,
      phone: affilie.phone,
      country: affilie.country || 'Togo',
      email: affilie.email,
      code: affilie.code,
      status: 'active'
    }]);
    if (error) console.error('Erreur Supabase Affilié:', error.message);
  } catch (e) {
    console.error(e);
  }
};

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

window.dbLoadDirectorData = async function () {
  const sb = await getSupabase();
  const [resOrders, resAffiliates] = await Promise.all([
    sb.from('orders').select('*').order('created_at', { ascending: false }),
    sb.from('affiliates').select('*').order('created_at', { ascending: false })
  ]);
  return {
    orders: resOrders.data || [],
    affiliates: resAffiliates.data || []
  };
};

// Valide une commande et crédite automatiquement la commission de l'affilié
window.dbApproveOrder = async function (orderId, affiliateCode, amount, ratePercent = 50) {
  const sb = await getSupabase();

  const { error: orderErr } = await sb
    .from('orders')
    .update({ status: 'Validée' })
    .eq('id', orderId);

  if (orderErr) throw new Error(orderErr.message);

  let msgCommission = 'Commande validée (vente directe sans parrain).';

  if (affiliateCode && affiliateCode !== 'Direct' && affiliateCode !== 'Direct (aucun)') {
    const { data: aff } = await sb
      .from('affiliates')
      .select('id, name, balance, commission')
      .eq('code', affiliateCode)
      .maybeSingle();

    if (aff) {
      const gain = Math.round((Number(amount) || 0) * (Number(ratePercent) / 100));
      const nouveauSolde = Number(aff.balance || 0) + gain;
      const nouvelleComm = Number(aff.commission || 0) + gain;

      const { error: affErr } = await sb
        .from('affiliates')
        .update({ balance: nouveauSolde, commission: nouvelleComm })
        .eq('id', aff.id);

      if (affErr) throw new Error(affErr.message);
      msgCommission = `Commande validée ! +${gain.toLocaleString('fr-FR')} FCFA crédités à ${aff.name} (${affiliateCode}).`;
    } else {
      msgCommission = `Commande validée, mais le code parrain "${affiliateCode}" est introuvable dans Supabase.`;
    }
  }

  return msgCommission;
};
// Charge le profil en direct et les commandes parrainées d'un affilié
window.dbLoadAffiliateData = async function (codeAffilie) {
  const sb = await getSupabase();
  const cleanCode = String(codeAffilie || '').trim();
  if (!cleanCode) return { affiliate: null, orders: [] };

  const [resAff, resOrders] = await Promise.all([
    sb.from('affiliates').select('*').ilike('code', cleanCode).maybeSingle(),
    sb.from('orders').select('*').ilike('affiliate_code', cleanCode).order('created_at', { ascending: false })
  ]);

  return {
    affiliate: resAff.data || null,
    orders: resOrders.data || []
  };
};
