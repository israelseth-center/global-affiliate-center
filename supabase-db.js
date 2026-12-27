// Remet le solde disponible d'un affilié à 0 FCFA (paiement direct / espèces)
window.dbResetAffiliateBalance = async function (affiliateId) {
  const sb = await getSupabase();
  const { error } = await sb
    .from('affiliates')
    .update({ balance: 0 })
    .eq('id', affiliateId);
  if (error) throw new Error(error.message);
};
