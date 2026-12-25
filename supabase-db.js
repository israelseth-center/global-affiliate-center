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

// Enregistre un nouvel affilié dans Supabase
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

// Enregistre une nouvelle commande dans Supabase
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

// Récupère toutes les commandes et affiliés pour l'espace Directeur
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
