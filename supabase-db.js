// Charge tous les produits publiés depuis Supabase
window.dbLoadProducts = async function () {
  const sb = await getSupabase();
  const { data, error } = await sb
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) console.error('Erreur lecture produits:', error.message);
  return data || [];
};

// Publie un nouveau produit dans Supabase
window.dbAddProduct = async function (produit) {
  const sb = await getSupabase();
  const { error } = await sb.from('products').insert([{
    name: produit.name,
    category: produit.category || 'Général',
    description: produit.description || '',
    price: Number(produit.price) || 0,
    stock: Number(produit.stock) || 50,
    rate: Number(produit.rate) || 50
  }]);
  if (error) throw new Error(error.message);
};

// Supprime un produit dans Supabase
window.dbDeleteProduct = async function (id) {
  const sb = await getSupabase();
  const { error } = await sb.from('products').delete().eq('id', id);
  if (error) throw new Error(error.message);
};
