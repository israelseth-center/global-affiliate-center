import { createClient } from 'https://esm.sh';

const SUPABASE_URL = 'https://supabase.co';
const SUPABASE_KEY = 'sb_publishable_9CvIV6ogY-56q-0yfw9Yfg_AKFwuHUz';
const ADMIN_GITHUB_EMAIL = 'sethvandervelde@gmail.com';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Déclare immédiatement la fonction de déconnexion
window.deconnexionAdmin = async function () {
  try {
    await supabase.auth.signOut();
  } catch (e) {
    console.error(e);
  }
  localStorage.clear();
  sessionStorage.clear();
  window.location.replace('index.html');
};

// Masque immédiatement la page tant que l'identité n'est pas vérifiée
document.documentElement.style.display = 'none';

async function verifierAccesAdmin() {
  const { data: { session } } = await supabase.auth.getSession();

  if (session && session.user && session.user.email === ADMIN_GITHUB_EMAIL) {
    document.documentElement.style.display = '';
  } else {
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
      await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: { redirectTo: window.location.href }
      });
    };
  }
}

verifierAccesAdmin();
