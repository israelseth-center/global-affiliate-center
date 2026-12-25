# GAC — Global Affiliate Center (Version Production V13)

**Fondateur :** HOUNKPATI ISRAËL SETH  
**Slogan :** *L’avenir de l’affiliation commence ici.*  
**Site en ligne :** https://github.io

---

## ✅ Ce qui est connecté et opérationnel en production

* **Identité visuelle VIP :** Interface responsive Sombre & Doré (`styles.css`, `index.html`) + application mobile installable PWA (`manifest.json`, `sw.js`).
* **Base de données distante en temps réel (Supabase) :**
  * `products` : Catalogue produits publié par l'administrateur et visible partout.
  * `affiliates` : Inscription des partenaires, génération de liens uniques (`?ref=CODE`) et suivi des soldes FCFA en direct.
  * `orders` : Enregistrement des commandes clients et validation en 1 clic par le Directeur avec crédit automatique des commissions.
  * `withdrawals` : Demandes de retrait Mobile Money et validation avec déduction automatique du solde.
* **Paiements & Support WhatsApp (`+228 90 02 45 14`) :** Parcours de paiement **Mixx by Yas** et **Flooz** avec envoi structuré des références SMS sur WhatsApp.
* **Sécurité Administrateur (GitHub OAuth) :** Toutes les pages sensibles (`admin.html`, `director.html`, `dashboard_v7.html`, `settings_v7.html`, `management.html`, `maintenance.html`, `exports.html`, `reports.html`, `production.html`, `production-v12.html`) sont protégées par `github-guard.js` et réservées exclusivement au compte GitHub du fondateur.

---

## 🚀 Évolutions optionnelles futures (si besoin d'automatisation bancaire)

* **Paiement mobile automatisé (API Agrégateur) :** Connexion à un agrégateur agréé au Togo (ex. PayGateGlobal, Fedapay ou CinetPay) via Supabase Edge Functions pour valider automatiquement les dépôts Mixx by Yas / Flooz sans vérification manuelle des SMS.
* **OTP SMS / E-mail :** Ajout d'une vérification par code SMS lors de l'inscription si le volume d'affiliés devient très élevé.
