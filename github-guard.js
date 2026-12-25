const CDN_URL = ['https:', '', 'esm.sh', '@supabase', 'supabase-js@2'].join('/');
const SUPABASE_URL = ['https:', '', 'amzxfczapjxqamjdsvlq.supabase.co'].join('/');
const SUPABASE_KEY = 'sb_publishable_9CvIV6ogY-56q-0yfw9Yfg_AKFwuHUz';
const ADMIN_GITHUB_EMAIL = 'sethvandervelde@gmail.com';

document.documentElement.style.display = 'none';

window.deconnexionAdmin = async function () {
  localStorage.clear();
  sessionStorage.clear();
  window.location.replace('index.html');
};

async function verifierAccesAdmin() {
  const { createClient } = await import(CDN_URL);
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

  window.deconnexionAdmin = async function () {
    await supabase.auth.signOut();
    localStorage.clear();
    sessionStorage.clear();
    window.location.replace('index.html');
  };

  // Attend que Supabase termine l'échange du code OAuth dans l'URL
  const { data: { session } } = await supabase.auth.getSession();

  if (session && session.user && session.user.email === ADMIN_GITHUB_EMAIL) {
    sessionStorage.setItem('gac_admin_mode', '1');
    document.documentElement.style.display = '';
    return;
  }

  // Écoute le moment exact où GitHub valide la connexion
  supabase.auth.onAuthStateChange(async (event, newSession) => {
    if (newSession && newSession.user && newSession.user.email === ADMIN_GITHUB_EMAIL) {
      sessionStorage.setItem('gac_admin_mode', '1');
      document.documentElement.style.display = '';
    }
  });

  if (session) {
    await supabase.auth.signOut();
  }

  document.body.innerHTML = `
    <div style="display:flex;flex-direction:column;justify-content:center;align-items:center;height:100vh;font-family:sans-serif;background:#f8fafc;text-align:center;padding:20px;">
      <h2 style="margin-bottom:10px;color:#0f172a;">Accès Administrateur Restreint</h2>
      <p style="margin-bottom:24px;color:#475569;">Veuillez vous authentifier avec le compte GitHub autorisé.</p>
      <button id="btn-github-login" style="padding:12px 24px;font-size:16px;font-weight:bold;background:#24292e;color:#ffffff;border:none;border-radius:8px;cursor:pointer;">
        Se connecter avec GitHub
      </button>
    </div>
  `;
  document.documentElement.style.display = '';

  document.getElementById('btn-github-login').onclick = async () => {
    localStorage.setItem('gac_retour_admin', window.location.pathname);
    await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: window.location.origin + window.location.pathname }
    });
  };
}

verifierAccesAdmin();
