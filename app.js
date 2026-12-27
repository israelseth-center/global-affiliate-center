// Assistant IA GAC style WhatsApp (actif sur toutes les pages)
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
      <div class="gac-msg-bot">Bonjour ! 👋 Je suis l'assistant virtuel de <b>Global Affiliate Center</b>. Comment puis-je vous aider aujourd'hui ?</div>
    </div>
    <div class="gac-wa-chips">
      <button class="gac-wa-chip" data-q="Comment devenir affilié ?">🚀 Devenir affilié</button>
      <button class="gac-wa-chip" data-q="Comment payer ?">💳 Paiement Mixx / Flooz</button>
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
    if (q.includes('affili') || q.includes('inscri') || q.includes('gagner') || q.includes('lien')) {
      return "Pour devenir affilié gratuitement : inscrivez-vous sur <a href='register.html'>Devenir affilié</a>. Vous recevez aussitôt votre lien unique et gagnez jusqu'à <b>50 % de commission</b> par vente !";
    }
    if (q.includes('pay') || q.includes('mixx') || q.includes('flooz') || q.includes('command') || q.includes('acheter')) {
      return "Les paiements se font par <b>Mixx by Yas</b> ou <b>Flooz</b> au <b>+228 90 02 45 14</b>. Choisissez votre article sur <a href='products.html'>Catalogue</a> puis validez votre référence SMS sur <a href='orders.html'>Commander</a>.";
    }
    if (q.includes('retrait') || q.includes('argent') || q.includes('solde') || q.includes('commission')) {
      return "Dès que votre solde atteint le minimum requis, demandez votre retrait depuis votre <a href='affiliate.html'>Espace Affilié</a>. Le paiement est envoyé sous <b>24h à 48h</b> via Mixx by Yas ou Flooz.";
    }
    if (q.includes('mlm') || q.includes('parrain') || q.includes('filleul') || q.includes('niveau')) {
      return "Notre programme <a href='mlm.html'>MLM</a> rémunère sur 3 niveaux : <b>100 %</b> de la commission sur vos ventes directes, <b>3 %</b> sur le niveau 2 et <b>1 %</b> sur le niveau 3.";
    }
    return `Je transmets votre demande à notre équipe humaine ! Cliquez ici pour discuter directement avec le Directeur sur WhatsApp : <br><a href="${waUrlDirect}?text=${encodeURIComponent('Bonjour GAC, ' + question)}" target="_blank" style="display:inline-block;margin-top:6px;background:#25d366;color:#fff;padding:6px 12px;border-radius:8px;text-decoration:none;">📲 Ouvrir WhatsApp (+228 90 02 45 14)</a>`;
  }

  function ajouterMessage(texte, type) {
    const msgs = document.getElementById('gacWaMsgs');
    const div = document.createElement('div');
    div.className = type === 'user' ? 'gac-msg-user' : 'gac-msg-bot';
    div.innerHTML = texte;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function traiterQuestion(texte) {
    if (!texte.trim()) return;
    ajouterMessage(texte.replace(/</g, '&lt;'), 'user');
    setTimeout(() => {
      ajouterMessage(repondreIA(texte), 'bot');
    }, 350);
  }

  document.getElementById('gacWaForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = document.getElementById('gacWaInput');
    traiterQuestion(inp.value);
    inp.value = '';
  });

  box.querySelectorAll('.gac-wa-chip').forEach(chip => {
    chip.onclick = () => traiterQuestion(chip.dataset.q);
  });
});
