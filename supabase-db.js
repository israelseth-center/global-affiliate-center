// Active ou suspend (déconnecte) un affilié dans Supabase
window.dbToggleAffiliateStatus = async function (affiliateId, newStatus) {
  const sb = await getSupabase();
  const { error } = await sb
    .from('affiliates')
    .update({ status: newStatus })
    .eq('id', affiliateId);
  if (error) throw new Error(error.message);
};

// Supprime définitivement un affilié
window.dbDeleteAffiliate = async function (affiliateId) {
  const sb = await getSupabase();
  const { error } = await sb
    .from('affiliates')
    .delete()
    .eq('id', affiliateId);
  if (error) throw new Error(error.message);
};
