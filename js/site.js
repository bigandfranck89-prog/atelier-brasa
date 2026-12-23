/* Site de l'Atelier Brasa.
   Une seule page : la vue affichée dépend de l'ancre de l'adresse (#boutique, #p-patere, #panier, #commande…).
   Les commandes partent pour de vrai : paiement par carte (page de paiement Stripe) ou par virement. */

const $ = (s, r = document) => r.querySelector(s);
const vue = $('#vue');
const eur = c => (c / 100).toFixed(2).replace('.', ',') + ' €';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const produit = id => PRODUITS.find(p => p.id === id);
const photo = (p, i = 0) => 'img/' + p.img[i];
const borne = n => Math.min(20, Math.max(1, n));

let etat = { panier: [], zone: 'fr', paiement: 'carte', saisie: {}, choix: {}, filtre: 'tout', vu: {}, origine: '', derniere: null, attente: null };
let courant = null; // le produit affiché, s'il y en a un

function garder() {
  try { localStorage.setItem('brasa-etat', JSON.stringify(etat)); } catch (e) { /* pas de stockage : le site marche sans */ }
}

/* ---------- Liaison avec l'atelier (commandes, demandes, compteur de visites) ---------- */

async function appeler(fonction, corps) {
  const r = await fetch(`${SITE.base}/rest/v1/rpc/${fonction}`, {
    method: 'POST',
    headers: { apikey: SITE.cle, Authorization: 'Bearer ' + SITE.cle, 'Content-Type': 'application/json' },
    body: JSON.stringify(corps)
  });
  if (!r.ok) throw new Error('refus ' + r.status);
  return r.status === 204 ? null : r.json();
}

async function appelerFonction(nom, corps) {
  const r = await fetch(`${SITE.base}/functions/v1/${nom}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  return r.json();
}

const REFUS = {
  prix: 'Un prix a changé depuis l’ouverture de la page. Rechargez la page, puis validez de nouveau.',
  trop: 'Trop de demandes en peu de temps. Réessayez dans un quart d’heure.',
  ferme: 'Les commandes en ligne sont fermées pour le moment. Écrivez-nous à contact@atelierbrasa.fr.',
  reseau: 'La connexion a échoué. Vérifiez votre réseau et réessayez. Rien n’a été enregistré.',
  erreur: 'La demande n’a pas pu être enregistrée. Écrivez-nous à contact@atelierbrasa.fr, nous nous en occupons.'
};
/* Les moyens de paiement annoncés suivent le réglage du site : on n'annonce pas la carte tant qu'elle n'est pas branchée. */
const CARTE = SITE.mode !== 'virement';
const PAIEMENT_COURT = CARTE ? 'Carte ou virement' : 'Paiement par virement';
const PAIEMENT_PHRASE = CARTE ? 'Paiement par carte bancaire ou par virement.' : 'Paiement par virement bancaire.';
const saisi = id => ($('#' + id)?.value || '').trim();
const piege = id => `<div class="masque" aria-hidden="true"><label for="${id}">Ne pas remplir</label><input id="${id}" type="text" tabindex="-1" autocomplete="off"></div>`;

/* ---------- Choix du client sur une fiche ---------- */

const format = (p, c) => p.formats ? (p.formats.find(f => f.id === c.fmt) || p.formats[0]) : null;
const pieces = (p, c) => format(p, c)?.pieces || 1;

function choixDe(p) {
  const c = etat.choix[p.id] ??= { fmt: p.formats ? p.formats[0].id : null, q: 1, v: {} };
  for (let i = 1; i <= pieces(p, c); i++) for (const f of p.champs || []) {
    const k = f.id + '-' + i;
    if (c.v[k] === undefined) c.v[k] = f.t === 'texte' ? (f.def || '') : f.c[(i - 1) % f.c.length];
  }
  return c;
}

function prixUnite(p, c) {
  let prix = format(p, c)?.prix ?? p.prix;
  for (let i = 1; i <= pieces(p, c); i++) for (const f of p.champs || []) if (f.plus && (c.v[f.id + '-' + i] || '').trim()) prix += f.plus;
  return prix;
}

function libelle(f, v) {
  if (f.t === 'couleur') return COULEURS[v]?.n || v;
  if (f.t === 'duo') { const [a, b] = v.split('+').map(x => COULEURS[x]?.n || x); return a + ' et ' + b.charAt(0).toLowerCase() + b.slice(1); }
  return v;
}

function resume(p, l) {
  const n = pieces(p, l), lignes = [];
  for (let i = 1; i <= n; i++) {
    const morceaux = [];
    for (const f of p.champs || []) { const v = (l.v[f.id + '-' + i] || '').trim(); if (v) morceaux.push(`${f.l} : ${libelle(f, v)}`); }
    if (morceaux.length) lignes.push((n > 1 ? `${p.piece || 'Pièce'} ${i}. ` : '') + morceaux.join(' · '));
  }
  return lignes;
}

const estPerso = l => { const p = produit(l.pid); return p.perso || (p.champs || []).some(f => f.plus && Object.keys(l.v).some(k => k.startsWith(f.id + '-') && l.v[k].trim())); };

/* ---------- Morceaux de page ---------- */

function ficheHTML(p) {
  const note = p.perso ? 'À votre prénom' : (p.champs || []).some(f => f.t !== 'texte') ? 'Couleurs au choix' : '';
  return `<a class="fiche" href="#p-${p.id}"><div class="vue" style="background:${p.fond}"><img src="${photo(p)}" alt="${esc(p.nom)}" loading="lazy"></div>
    <div class="ligne"><h3>${esc(p.nom)}</h3><span class="prix">${eur(p.prix)}</span></div>${note ? `<p class="note-fiche">${note}</p>` : ''}</a>`;
}

const mesureHTML = () => `<section class="large bloc" style="padding-top:0"><div class="mesure"><div><h2>Une autre idée ?</h2>
  <p>Décrivez-la. Nous vous envoyons un projet en image et un prix. Rien n’est fabriqué sans votre accord.</p></div>
  <a class="btn" href="#sur-mesure">Décrire mon idée</a></div></section>`;

function champsHTML(p, c) {
  const n = pieces(p, c); let h = '';
  for (let i = 1; i <= n; i++) {
    if (n > 1) h += `<p class="piece">${esc(p.piece || 'Pièce')} ${i}</p>`;
    for (const f of p.champs || []) {
      const k = f.id + '-' + i, id = `o-${k}`, v = c.v[k];
      if (f.t === 'texte') {
        const plus = f.plus ? ` <small>(facultatif, + ${eur(f.plus)})</small>` : f.req ? '' : ' <small>(facultatif)</small>';
        h += `<div class="champ"><label for="${id}">${esc(f.l)}${plus}</label>
          <input id="${id}" data-k="${k}" type="${f.tel ? 'tel' : 'text'}" maxlength="${f.max}" value="${esc(v)}" placeholder="${esc(f.ex || '')}" autocomplete="off">
          <small class="compte">${v.length} / ${f.max}</small></div>`;
      } else {
        h += `<fieldset class="champ"><legend>${esc(f.l)}</legend><div class="pastilles">${f.c.map(o => {
          const teintes = f.t === 'choix' ? [] : o.split('+').map(x => COULEURS[x]?.h);
          const rond = teintes.length === 2 ? `<i style="background:linear-gradient(135deg,${teintes[0]} 50%,${teintes[1]} 50%)"></i>` : teintes.length ? `<i style="background:${teintes[0]}"></i>` : '';
          return `<label class="pastille${rond ? '' : ' sans'}${v === o ? ' on' : ''}"><input type="radio" name="${id}" data-k="${k}" value="${esc(o)}"${v === o ? ' checked' : ''}>${rond}<span>${esc(libelle(f, o))}</span></label>`;
        }).join('')}</div></fieldset>`;
      }
    }
  }
  return h;
}

function essaiHTML(p, c) {
  if (!p.essai) return '';
  let h = '';
  for (let i = 1; i <= pieces(p, c); i++) {
    let fond, texte;
    if (p.essai.duo) [fond, texte] = (c.v[p.essai.duo + '-' + i] || '').split('+');
    else { fond = c.v[p.essai.fond + '-' + i]; texte = p.essai.contre ? p.essai.contre[fond] : c.v[p.essai.texte + '-' + i]; }
    const nom = (c.v['prenom-' + i] || '').trim() || 'Prénom';
    h += `<span style="background:${COULEURS[fond]?.h || '#fff'};color:${COULEURS[texte]?.h || '#222'}">${esc(nom)}</span>`;
  }
  return `<div class="essai" aria-hidden="true">${h}<small>Aperçu des couleurs. Sur l’objet, le prénom est en relief.</small></div>`;
}

/* ---------- Les vues ---------- */

function vueAccueil() {
  document.title = 'Atelier Brasa · Créations 3D personnalisées';
  const m = ['boule', 'plaque-ici-vit', 'medaille-ronde'].map(produit);
  vue.innerHTML = `
  <section class="large hero">
    <div><p class="sur">Créations 3D personnalisées et sur mesure · Verlin, Bourgogne</p>
      <h1 tabindex="-1">Votre prénom, vos couleurs, votre idée.</h1>
      <p class="chapo">Des objets fabriqués un par un, à la demande, dans notre atelier. Vous choisissez, nous imprimons, vous recevez.</p>
      <div class="actions"><a class="btn" href="#boutique">Voir la boutique</a><a class="btn clair" href="#sur-mesure">Demander du sur-mesure</a></div></div>
    <div class="mosaique">${m.map(p => `<a href="#p-${p.id}" style="background:${p.fond}"><img src="${photo(p)}" alt="${esc(p.nom)}"></a>`).join('')}</div>
  </section>
  <section class="bande"><div class="large"><h2>Comment ça marche</h2>
    <ol class="etapes">
      <li><b><i>1</i>Vous choisissez</b><span>L’objet, le prénom ou le texte, les couleurs.</span></li>
      <li><b><i>2</i>Nous imprimons</b><span>Rien en stock : votre objet est fabriqué pour vous, puis vérifié à la main.</span></li>
      <li><b><i>3</i>Vous recevez</b><span>Envoi suivi sous 3 à 5 jours ouvrés, ou retrait à Verlin sur rendez-vous.</span></li>
    </ol>
    <p class="couches">Chaque objet se construit couche après couche, par fines couches d’environ 0,16 mm.</p></div></section>
  <section class="large bloc"><div class="tete"><h2>Trois familles</h2><a href="#boutique">Toute la boutique</a></div>
    <div class="familles">${FAMILLES.map(f => `<a class="famille" href="#boutique-${f.id}"><img src="img/${f.img}" alt="" loading="lazy"><span>${esc(f.n)}<small>${esc(f.s)}</small></span></a>`).join('')}</div></section>
  <section class="large bloc" style="padding-top:0"><div class="tete"><h2>À la une</h2></div>
    <div class="grille">${A_LA_UNE.map(produit).map(ficheHTML).join('')}</div></section>
  ${mesureHTML()}
  <section class="large bloc" style="padding-top:0"><ul class="atouts">
    <li><b>Fabriqué à Verlin</b>Dans l’Yonne, en Bourgogne.</li>
    <li><b>3 à 5 jours ouvrés</b>Le temps de l’imprimer pour vous.</li>
    <li><b>${PAIEMENT_COURT}</b>${CARTE ? 'À vous de choisir.' : 'Nos coordonnées vous sont envoyées par mail.'}</li>
    <li><b>Envoi suivi</b>Ou retrait sur rendez-vous.</li></ul></section>`;
}

function vueBoutique() {
  document.title = 'Boutique · Atelier Brasa';
  const f = etat.filtre, liste = PRODUITS.filter(p => f === 'tout' || p.famille === f);
  vue.innerHTML = `<div class="large bloc"><div class="tete"><h1 tabindex="-1">La boutique</h1>
    <div class="filtres">${[{ id: 'tout', n: 'Tout' }, ...FAMILLES].map(x => `<button type="button" data-a="filtre" data-f="${x.id}" aria-pressed="${x.id === f}">${esc(x.n)}</button>`).join('')}</div></div>
    <div class="grille">${liste.map(ficheHTML).join('')}</div></div>${mesureHTML()}`;
}

function vueProduit(p) {
  const c = choixDe(p), i = etat.vu[p.id] || 0;
  document.title = p.nom + ' · Atelier Brasa';
  const formats = p.formats ? `<fieldset class="champ"><legend>Format</legend><div class="pastilles">${p.formats.map(f =>
    `<label class="pastille sans${f.id === c.fmt ? ' on' : ''}"><input type="radio" name="fmt" data-a="fmt" value="${f.id}"${f.id === c.fmt ? ' checked' : ''}><span>${esc(f.n)} · ${eur(f.prix)}${f.note ? ` (${esc(f.note)})` : ''}</span></label>`).join('')}</div></fieldset>` : '';
  const delai = p.delai === null ? '' : `<li>Fabriqué à la demande : expédié sous ${p.delai || '3 à 5'} jours ouvrés.</li>`;
  const avecNom = (p.champs || []).some(f => f.plus);
  const retour = p.perso ? 'Objet fabriqué à votre prénom : il n’est ni repris ni échangé (Code de la consommation, art. L221-28, 3°).'
    : 'Vous avez 14 jours après la réception pour changer d’avis.' + (avecNom ? ' Avec un nom sur le socle, l’objet devient personnalisé : il n’est alors ni repris ni échangé.' : '');
  vue.innerHTML = `<div class="large">
    <a class="retour" href="#boutique">← Toute la boutique</a>
    <div class="produit">
      <div class="galerie">
        <div class="grande" style="background:${p.fond}"><img id="grande" src="${photo(p, i)}" alt="${esc(p.nom)}"></div>
        ${p.img.length > 1 ? `<div class="vignettes">${p.img.map((g, j) => `<button type="button" data-a="photo" data-i="${j}" aria-pressed="${j === i}" aria-label="Photo ${j + 1}"><img src="img/${g}" alt=""></button>`).join('')}</div>` : ''}
      </div>
      <div class="infos">
        <p class="sur">${esc(FAMILLES.find(f => f.id === p.famille).n)}</p>
        <h1 tabindex="-1">${esc(p.nom)}</h1>
        <p class="prix" id="prix">${eur(prixUnite(p, c))}</p>
        <p class="court">${esc(p.court)}</p>
        <form id="options" novalidate>
          ${formats}
          <div id="champs">${champsHTML(p, c)}</div>
          <div id="zone-essai">${essaiHTML(p, c)}</div>
          <div class="achat">
            <div class="quantite"><button type="button" data-a="moins" aria-label="Un de moins">−</button><output id="q">${c.q}</output><button type="button" data-a="plus" aria-label="Un de plus">+</button></div>
            <button class="btn grand" type="submit">Ajouter au panier</button>
          </div>
          <div id="retour-achat" role="status"></div>
        </form>
        <ul class="details">${p.details.map(d => `<li>${esc(d)}</li>`).join('')}${delai}<li>PLA, un plastique d’origine végétale. Objet de décoration, pas un jouet.</li></ul>
        <p class="petit">${retour}</p>
      </div>
    </div></div>`;
}

const lignePrix = l => prixUnite(produit(l.pid), l) * l.q;
const nbArticles = () => etat.panier.reduce((s, l) => s + l.q, 0);

function totaux() {
  const sous = etat.panier.reduce((s, l) => s + lignePrix(l), 0);
  let env = null;
  for (const l of etat.panier) { const e = ENVOIS[produit(l.pid).envoi]; if (!env || e.rang > env.rang) env = e; }
  const port = !env || etat.zone === 'retrait' ? 0 : env[etat.zone];
  return { sous, port, total: sous + port, env };
}

function sommesHTML(t) {
  return `<div id="sommes"><div class="somme"><span>Articles</span><span>${eur(t.sous)}</span></div>
    <div class="somme"><span>${etat.zone === 'retrait' ? 'Retrait à Verlin' : 'Envoi'}</span><span>${t.port ? eur(t.port) : 'Gratuit'}</span></div>
    <div class="somme total"><span>Total</span><span>${eur(t.total)}</span></div>
    <small>TVA non applicable, art. 293 B du CGI.</small></div>`;
}

function vuePanier() {
  document.title = 'Panier · Atelier Brasa';
  if (!etat.panier.length) {
    vue.innerHTML = `<div class="large vide"><h1 tabindex="-1">Votre panier est vide</h1><p>Choisissez un objet, on s’occupe du reste.</p><a class="btn" href="#boutique">Voir la boutique</a></div>`;
    return;
  }
  const t = totaux();
  const zones = [['fr', 'Envoi en France', `${t.env.n} · ${eur(t.env.fr)}`], ['ue', 'Envoi dans l’Union européenne', `${t.env.n} · ${eur(t.env.ue)}`], ['retrait', 'Retrait à Verlin (Yonne)', 'Gratuit, sur rendez-vous uniquement']];
  vue.innerHTML = `<div class="large"><div class="titre-page"><h1 tabindex="-1">Votre panier</h1></div>
    <div class="deux">
      <ul class="lignes">${etat.panier.map((l, i) => {
        const p = produit(l.pid), f = format(p, l);
        return `<li><a class="vue" href="#p-${p.id}" style="background:${p.fond}"><img src="${photo(p)}" alt=""></a>
          <div><h3>${esc(p.nom)}${f ? ` · ${esc(f.n)}` : ''}</h3>${resume(p, l).map(r => `<p class="choisi">${esc(r)}</p>`).join('')}
            <button class="lien" type="button" data-a="retirer" data-i="${i}" style="font-size:.88rem;margin-top:6px">Retirer</button></div>
          <div class="droite"><span>${eur(lignePrix(l))}</span>
            <div class="quantite"><button type="button" data-a="l-moins" data-i="${i}" aria-label="Un de moins">−</button><output>${l.q}</output><button type="button" data-a="l-plus" data-i="${i}" aria-label="Un de plus">+</button></div></div></li>`;
      }).join('')}</ul>
      <aside class="carte">
        <h2>Livraison</h2>
        <div class="options">${zones.map(([id, n, s]) => `<label class="option"><input type="radio" name="zone" data-a="zone" value="${id}"${etat.zone === id ? ' checked' : ''}><span><b>${n}</b>${s}</span></label>`).join('')}</div>
        ${sommesHTML(t)}
        <a class="btn grand" href="#commande" style="margin-top:14px">Commander</a>
        <p class="petit">${PAIEMENT_PHRASE} Livraison en France et dans l’Union européenne.</p>
      </aside>
    </div></div>`;
}

const boutonPayer = t => etat.paiement === 'carte' ? `Payer par carte · ${eur(t.total)}` : `Commander avec obligation de paiement · ${eur(t.total)}`;

function vueCommande() {
  if (!etat.panier.length) return vuePanier();
  document.title = 'Commande · Atelier Brasa';
  const carte = CARTE;
  if (!carte) etat.paiement = 'virement';
  const t = totaux(), s = etat.saisie, retrait = etat.zone === 'retrait';
  const champ = (id, l, o = {}) => `<div class="champ"><label for="${id}">${l}${o.fac ? ' <small>(facultatif)</small>' : ''}</label><input id="${id}" type="${o.type || 'text'}" value="${esc(s[id] || '')}" autocomplete="${o.ac || 'off'}"${o.fac ? '' : ' required'}></div>`;
  vue.innerHTML = `<div class="large"><div class="titre-page"><h1 tabindex="-1">Votre commande</h1></div>
  <form class="deux" id="commande" data-saisie novalidate>
    <div>
      <h2>Vos coordonnées</h2>
      <div class="rang" style="margin-top:14px">${champ('c-prenom', 'Prénom', { ac: 'given-name' })}${champ('c-nom', 'Nom', { ac: 'family-name' })}</div>
      <div class="rang">${champ('c-mail', 'Adresse mail', { type: 'email', ac: 'email' })}${champ('c-tel', 'Téléphone', { type: 'tel', ac: 'tel', fac: true })}</div>
      ${retrait ? `<p class="message ok" style="margin:0 0 16px">Retrait à Verlin (Yonne), au salon Détente Canine. Le salon reçoit uniquement sur rendez-vous : nous vous écrivons pour convenir du moment.</p>` : `
      <h2 style="margin:10px 0 14px">Adresse de livraison</h2>
      ${champ('c-adresse', 'Adresse', { ac: 'street-address' })}
      <div class="rang">${champ('c-cp', 'Code postal', { ac: 'postal-code' })}${champ('c-ville', 'Ville', { ac: 'address-level2' })}</div>
      ${etat.zone === 'ue' ? champ('c-pays', 'Pays', { ac: 'country-name' }) : ''}`}
      <div class="champ"><label for="c-mot">Un mot pour l’atelier <small>(facultatif)</small></label><textarea id="c-mot">${esc(s['c-mot'] || '')}</textarea></div>
      <h2 style="margin:10px 0 6px">Paiement</h2>
      <div class="options">
        ${carte ? `<label class="option"><input type="radio" name="paiement" data-a="paiement" value="carte"${etat.paiement === 'carte' ? ' checked' : ''}><span><b>Carte bancaire</b>Page de paiement sécurisée. La fabrication démarre aussitôt.</span></label>` : ''}
        <label class="option"><input type="radio" name="paiement" data-a="paiement" value="virement"${etat.paiement === 'virement' ? ' checked' : ''}><span><b>Virement bancaire</b>Vous recevez nos coordonnées bancaires par mail. La fabrication démarre à la réception du virement.</span></label>
      </div>
      ${etat.panier.some(estPerso) ? `<p class="petit">Votre panier contient un objet personnalisé : fabriqué pour vous, il n’est ni repris ni échangé (Code de la consommation, art. L221-28, 3°).</p>` : ''}
      <label class="coche"><input type="checkbox" id="c-cgv"${s['c-cgv'] ? ' checked' : ''}><span>J’ai lu et j’accepte les <a href="#cgv">conditions générales de vente</a>.</span></label>
      ${piege('c-site')}
      <button class="btn grand" type="submit" id="payer">${boutonPayer(t)}</button>
      <div id="retour-commande" role="alert"></div>
    </div>
    <aside class="carte">
      <h2>Récapitulatif</h2>
      ${etat.panier.map(l => `<div class="somme"><span>${l.q} × ${esc(produit(l.pid).nom)}</span><span>${eur(lignePrix(l))}</span></div>`).join('')}
      ${sommesHTML(t)}
      <p class="petit"><a href="#panier">Modifier le panier ou la livraison</a></p>
    </aside>
  </form></div>`;
}

function vueMerci() {
  const d = etat.derniere;
  if (SITE.mode !== 'apercu') {
    if (!d) return vueAccueil();
    document.title = 'Merci · Atelier Brasa';
    if (d.paiement === 'carte') {
      vue.innerHTML = `<div class="large page"><div class="titre-page"><p class="sur">Commande ${esc(d.reference)}</p><h1 tabindex="-1">Merci pour votre commande</h1></div>
        <p id="etat-paiement">Votre paiement par carte est en cours de confirmation.</p>
        <p id="suite-paiement">Dès qu’il est confirmé, vous recevez un mail avec le détail de votre commande, sous quelques minutes. S’il n’arrive pas, regardez dans les courriers indésirables. La fabrication démarre aussitôt.</p>
        <p style="margin-top:20px"><a class="btn" href="#boutique">Revenir à la boutique</a></p></div>`;
      suivrePaiement(d, 0);
      return;
    }
    const suite = d.paiement === 'carte' ? 'La fabrication démarre dès que le paiement est confirmé.'
      : d.rib ? `Nos coordonnées bancaires sont dans ce mail. Montant du virement : <b>${eur(d.total)}</b>, avec la référence <b>${esc(d.reference)}</b>. La fabrication démarre à la réception du virement.`
      : `Nous vous envoyons nos coordonnées bancaires par mail sous 24 heures, pour un virement de <b>${eur(d.total)}</b>. La fabrication démarre à la réception du virement.`;
    vue.innerHTML = `<div class="large page"><div class="titre-page"><p class="sur">Commande ${esc(d.reference)}</p><h1 tabindex="-1">Merci, votre commande est enregistrée</h1></div>
      <p>Un mail de confirmation vient de partir, avec le détail de votre commande. S’il n’arrive pas, regardez dans les courriers indésirables.</p>
      <p>${suite}</p>
      <p style="margin-top:20px"><a class="btn" href="#boutique">Revenir à la boutique</a></p></div>`;
    return;
  }
  document.title = 'Aperçu de la commande · Atelier Brasa';
  const t = totaux(), carte = etat.paiement === 'carte';
  vue.innerHTML = `<div class="large page"><div class="titre-page"><p class="sur">Aperçu du site</p><h1 tabindex="-1">Rien n’a été envoyé</h1></div>
    <p>Le paiement n’est pas encore branché. Sur le vrai site, voici la suite :</p>
    <ul>${carte ? `<li>Le client arrive sur la page de paiement sécurisée et règle <b>${eur(t.total)}</b> par carte.</li>
      <li>Il reçoit un mail de confirmation avec le détail de sa commande.</li>
      <li>L’atelier reçoit la commande, avec les prénoms et les couleurs à imprimer.</li>`
      : `<li>Le client reçoit par mail les coordonnées bancaires et la référence de sa commande, pour un virement de <b>${eur(t.total)}</b>.</li>
      <li>L’atelier reçoit la commande, notée « en attente du virement ».</li>
      <li>À la réception du virement, la fabrication démarre.</li>`}</ul>
    <p style="margin-top:20px"><a class="btn" href="#boutique">Revenir à la boutique</a></p></div>`;
}

function suivrePaiement(d, n) {
  if (!d.jeton || n > 8) return;
  appeler('brasa_etat_commande', { p: { reference: d.reference, jeton: d.jeton } }).then(r => {
    const e = $('#etat-paiement');
    if (!e) return;
    if (r && r.paye) {
      e.innerHTML = '<b>Votre paiement par carte est confirmé.</b>';
      const suite = $('#suite-paiement');
      if (suite) suite.textContent = 'Vous recevez un mail avec le détail de votre commande, sous quelques minutes. S’il n’arrive pas, regardez dans les courriers indésirables. La fabrication démarre aussitôt.';
    }
    else setTimeout(() => suivrePaiement(d, n + 1), 2500);
  }).catch(() => {});
}

function vueSurMesure() {
  document.title = 'Sur mesure · Atelier Brasa';
  const s = etat.saisie;
  vue.innerHTML = `<div class="large page"><div class="titre-page"><p class="sur">Sur mesure</p><h1 tabindex="-1">Décrivez votre idée</h1></div>
    <p>Un cadeau, un objet à un prénom qui n’est pas en boutique, une petite enseigne, un objet au logo de votre commerce : dites-nous ce que vous imaginez.</p>
    <ul><li>Nous vous répondons avec un projet en image et un prix.</li><li>Vous validez, ou vous demandez un changement.</li><li>Rien n’est fabriqué sans votre accord.</li></ul>
    <form id="mesure" data-saisie novalidate style="margin-top:22px">
      <div class="champ"><label for="sm-idee">Votre idée</label><textarea id="sm-idee" required>${esc(s['sm-idee'] || '')}</textarea></div>
      <div class="rang"><div class="champ"><label for="sm-taille">Taille souhaitée <small>(facultatif)</small></label><input id="sm-taille" type="text" value="${esc(s['sm-taille'] || '')}"></div>
      <div class="champ"><label for="sm-couleurs">Couleurs <small>(facultatif)</small></label><input id="sm-couleurs" type="text" value="${esc(s['sm-couleurs'] || '')}"></div></div>
      <div class="champ"><label for="sm-mail">Votre adresse mail</label><input id="sm-mail" type="email" autocomplete="email" required value="${esc(s['sm-mail'] || '')}"></div>
      ${piege('sm-site')}
      <button class="btn" type="submit">Envoyer ma demande</button>
      <div class="retour-form" role="status"></div>
    </form>
    <p class="petit">Vous pouvez aussi nous écrire à contact@atelierbrasa.fr. Commerces et associations : petites séries à votre logo, sur devis.</p></div>`;
}

function vueRetractation() {
  document.title = 'Se rétracter · Atelier Brasa';
  const s = etat.saisie;
  vue.innerHTML = `<div class="large page"><div class="titre-page"><h1 tabindex="-1">Se rétracter d’une commande</h1></div>
    <p>Vous avez 14 jours après la réception pour vous rétracter d’un achat sans personnalisation. Remplissez ce formulaire, puis confirmez : vous recevez aussitôt un accusé de réception par mail. C’est gratuit.</p>
    <form id="retract" data-saisie novalidate style="margin-top:22px">
      <div class="rang"><div class="champ"><label for="r-nom">Votre nom et votre prénom</label><input id="r-nom" type="text" autocomplete="name" required value="${esc(s['r-nom'] || '')}"></div>
      <div class="champ"><label for="r-mail">Votre adresse mail</label><input id="r-mail" type="email" autocomplete="email" required value="${esc(s['r-mail'] || '')}"></div></div>
      <div class="champ"><label for="r-commande">Numéro de la commande</label><input id="r-commande" type="text" required value="${esc(s['r-commande'] || '')}"></div>
      <div class="champ"><label for="r-objets">Objets concernés <small>(facultatif, si ce n’est pas toute la commande)</small></label><input id="r-objets" type="text" value="${esc(s['r-objets'] || '')}"></div>
      ${piege('r-site')}
      <button class="btn" type="submit">Confirmer la rétractation</button>
      <div class="retour-form" role="status"></div>
    </form></div>`;
}

/* Page réservée à l'atelier : Franck y tape lui-même son RIB, avec un lien à usage unique. Rien n'est gardé dans le navigateur. */
function vueRib(code) {
  document.title = 'Réglage · Atelier Brasa';
  vue.innerHTML = `<div class="large page"><div class="titre-page"><h1 tabindex="-1">Le RIB de l’atelier</h1></div>
    <p>Page réservée à l’atelier. Le RIB n’est jamais affiché sur le site : il est donné seulement aux clients qui commandent par virement, dans leur mail de confirmation.</p>
    <form id="rib" data-code="${esc(code)}" novalidate autocomplete="off" style="margin-top:22px">
      <div class="champ"><label for="b-titulaire">Titulaire du compte <small>(exactement comme sur le RIB)</small></label><input id="b-titulaire" type="text" required autocomplete="off"></div>
      <div class="champ"><label for="b-iban">IBAN</label><input id="b-iban" type="text" required placeholder="FR76 …" autocomplete="off" spellcheck="false"></div>
      <div class="rang"><div class="champ"><label for="b-bic">BIC</label><input id="b-bic" type="text" required autocomplete="off" spellcheck="false"></div>
      <div class="champ"><label for="b-banque">Banque <small>(facultatif)</small></label><input id="b-banque" type="text" autocomplete="off"></div></div>
      <button class="btn" type="submit">Enregistrer le RIB</button>
      <div class="retour-form" role="status"></div>
    </form></div>`;
}

/* Page réservée à l'atelier : Franck y colle lui-même les deux clés du compte de paiement. Elles ne sont ni affichées ni renvoyées. */
function vueCles(code) {
  document.title = 'Réglage · Atelier Brasa';
  vue.innerHTML = `<div class="large page"><div class="titre-page"><h1 tabindex="-1">Les clés du paiement par carte</h1></div>
    <p>Page réservée à l’atelier. Colle ici les deux clés copiées dans le compte de paiement. Elles ne s’affichent pas et ne sont jamais renvoyées.</p>
    <form id="cles" data-code="${esc(code)}" novalidate autocomplete="off" style="margin-top:22px">
      <div class="champ"><label for="k-cle">1. Clé de paiement <small>(commence par rk_ ou sk_)</small></label><input id="k-cle" class="masquee" type="text" autocomplete="off" spellcheck="false"></div>
      <div class="champ"><label for="k-sig">2. Clé de confirmation <small>(commence par whsec_)</small></label><input id="k-sig" class="masquee" type="text" autocomplete="off" spellcheck="false"></div>
      <button class="btn" type="submit">Enregistrer</button>
      <div class="retour-form" role="status"></div>
    </form></div>`;
}

function vueTexte(id) {
  document.title = PAGES[id].titre + ' · Atelier Brasa';
  const texte = PAGES[id].html.replace('{paiement}', CARTE ? 'Par carte bancaire, sur une page de paiement sécurisée, ou par virement.' : 'Par virement bancaire. Nos coordonnées bancaires vous sont envoyées par mail après la commande.');
  vue.innerHTML = `<div class="large page"><div class="titre-page"><h1 tabindex="-1">${esc(PAGES[id].titre)}</h1></div>${texte}</div>`;
}

/* ---------- Aiguillage ---------- */

function majEntete(h = location.hash.slice(1) || 'accueil') {
  $('#nb').textContent = nbArticles();
  document.querySelectorAll('.menu a').forEach(a => {
    const c = a.getAttribute('href').slice(1);
    const ici = h === c || (c === 'boutique' && (h.startsWith('boutique') || h.startsWith('p-')));
    ici ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
}

function rendre(premier) {
  const h = decodeURIComponent(location.hash.slice(1)) || 'accueil';
  courant = null;
  if (h.startsWith('p-') && produit(h.slice(2))) { courant = produit(h.slice(2)); vueProduit(courant); }
  else if (h.startsWith('boutique')) { const f = h.slice(9); etat.filtre = FAMILLES.some(x => x.id === f) ? f : 'tout'; vueBoutique(); }
  else if (h === 'panier') vuePanier();
  else if (h === 'commande') vueCommande();
  else if (h === 'merci') vueMerci();
  else if (h === 'sur-mesure') vueSurMesure();
  else if (h === 'retractation') vueRetractation();
  else if (h.startsWith('rib-')) vueRib(h.slice(4));
  else if (h.startsWith('cles-')) vueCles(h.slice(5));
  else if (PAGES[h]) vueTexte(h);
  else vueAccueil();
  majEntete(h);
  if (SITE.mode !== 'apercu' && !h.startsWith('rib-') && !h.startsWith('cles-')) appeler('brasa_visite', { p_page: h }).catch(() => {});
  if (!premier) { window.scrollTo(0, 0); $('h1', vue)?.focus({ preventScroll: true }); }
}

/* ---------- Gestes ---------- */

function majProduit(p, c, t) {
  $('#prix').textContent = eur(prixUnite(p, c));
  const groupe = t?.closest('.pastilles');
  if (groupe) groupe.querySelectorAll('.pastille').forEach(l => l.classList.toggle('on', l.querySelector('input').checked));
  const compte = t?.parentElement.querySelector('.compte');
  if (compte) compte.textContent = `${t.value.length} / ${t.maxLength}`;
  $('#zone-essai').innerHTML = essaiHTML(p, c);
}

function ajouter() {
  const p = courant, c = choixDe(p), n = pieces(p, c), manque = [], v = {};
  for (let i = 1; i <= n; i++) for (const f of p.champs || []) {
    const k = f.id + '-' + i; v[k] = (c.v[k] || '').trim();
    if (f.req && !v[k]) manque.push(f.l + (n > 1 ? ` (${(p.piece || 'pièce').toLowerCase()} ${i})` : ''));
  }
  const retour = $('#retour-achat');
  if (manque.length) { retour.innerHTML = `<p class="message non">Il manque : ${esc(manque.join(', '))}.</p>`; return; }
  const pareil = etat.panier.find(l => l.pid === p.id && l.fmt === c.fmt && JSON.stringify(l.v) === JSON.stringify(v));
  if (pareil) pareil.q = borne(pareil.q + c.q); else etat.panier.push({ pid: p.id, fmt: c.fmt, q: c.q, v });
  retour.innerHTML = `<p class="message ok">Ajouté au panier. <a href="#panier">Voir le panier</a></p>`;
  majEntete(); garder();
}

function manquants(f) {
  return [...f.querySelectorAll('[required]')].filter(x => !x.value.trim()).map(x => f.querySelector(`label[for="${x.id}"]`).firstChild.textContent.trim());
}
const mailFaux = id => { const m = $('#' + id).value.trim(); return m && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m); };

async function commander(f) {
  const manque = manquants(f), retour = $('#retour-commande');
  if (mailFaux('c-mail')) manque.push('une adresse mail valide');
  if (!$('#c-cgv').checked) manque.push('votre accord sur les conditions de vente');
  if (manque.length) { retour.innerHTML = `<p class="message non">Il manque : ${esc(manque.join(', '))}.</p>`; return; }
  if (SITE.mode === 'apercu') { location.hash = 'merci'; return; }
  const bouton = $('#payer');
  bouton.disabled = true; bouton.textContent = 'Envoi de la commande…';
  try {
    const r = await appeler('brasa_commander', { p: {
      zone: etat.zone, paiement: etat.paiement, total: totaux().total, origine: etat.origine, site: saisi('c-site'),
      client: { prenom: saisi('c-prenom'), nom: saisi('c-nom'), mail: saisi('c-mail'), tel: saisi('c-tel'), adresse: saisi('c-adresse'), cp: saisi('c-cp'), ville: saisi('c-ville'), pays: saisi('c-pays'), mot: saisi('c-mot') },
      lignes: etat.panier.map(l => ({ pid: l.pid, fmt: l.fmt, q: l.q, v: l.v }))
    } });
    if (r && r.ok && r.paiement === 'carte') {
      etat.attente = { reference: r.reference, jeton: r.jeton, total: r.total }; garder();
      bouton.textContent = 'Ouverture de la page de paiement…';
      let s = null;
      try { s = await appelerFonction('brasa-paiement', { reference: r.reference, jeton: r.jeton }); } catch (e) { s = null; }
      if (s && s.ok && s.url) { location.href = s.url; return; }
      retour.innerHTML = '<p class="message non">La page de paiement par carte ne s’ouvre pas pour le moment. Rien n’a été débité et la commande n’est pas validée. Réessayez dans un instant, ou choisissez le virement.</p>';
      bouton.disabled = false; bouton.textContent = boutonPayer(totaux()); return;
    }
    if (r && r.ok) { etat.derniere = r; etat.panier = []; garder(); majEntete(); location.hash = 'merci'; return; }
    retour.innerHTML = `<p class="message non">${REFUS[r && r.motif] || REFUS.erreur}</p>`;
  } catch (e) { retour.innerHTML = `<p class="message non">${REFUS.reseau}</p>`; }
  bouton.disabled = false; bouton.textContent = boutonPayer(totaux());
}

async function reglerRib(f) {
  const retour = f.querySelector('.retour-form'), bouton = f.querySelector('button[type=submit]');
  const lire = id => $('#' + id).value.trim();
  if (!lire('b-titulaire') || !lire('b-iban') || !lire('b-bic')) { retour.innerHTML = '<p class="message non">Il manque le titulaire, l’IBAN ou le BIC.</p>'; return; }
  bouton.disabled = true;
  try {
    const r = await appeler('brasa_regler_rib', { p: { code: f.dataset.code, titulaire: lire('b-titulaire'), iban: lire('b-iban'), bic: lire('b-bic'), banque: lire('b-banque') } });
    if (r && r.ok) { f.innerHTML = `<p class="message ok"><b>C’est enregistré.</b> Voici ce que les clients liront dans leur mail de confirmation :</p><pre class="rib-apercu">${esc(r.texte)}</pre>`; return; }
    const motifs = { code: 'Ce lien n’est plus valable. Demande un nouveau lien à Claude.', iban: 'L’IBAN ne semble pas juste : vérifie les chiffres.', bic: 'Le BIC ne semble pas juste.', titulaire: 'Il manque le titulaire du compte.' };
    retour.innerHTML = `<p class="message non">${motifs[r && r.motif] || 'Un problème est survenu. Réessaie dans un instant.'}</p>`;
  } catch (e) { retour.innerHTML = '<p class="message non">La liaison n’a pas répondu. Réessaie dans un instant.</p>'; }
  bouton.disabled = false;
}

async function reglerCles(f) {
  const retour = f.querySelector('.retour-form'), bouton = f.querySelector('button[type=submit]');
  const cle = $('#k-cle').value.trim(), sig = $('#k-sig').value.trim();
  if (!cle && !sig) { retour.innerHTML = '<p class="message non">Colle au moins une des deux clés.</p>'; return; }
  bouton.disabled = true;
  try {
    const r = await appeler('brasa_regler_cles', { p: { code: f.dataset.code, cle_paiement: cle, cle_signature: sig } });
    if (r && r.ok) {
      const noms = { paiement: 'la clé de paiement', signature: 'la clé de confirmation' };
      if (cle) $('#k-cle').value = '';
      if (sig) $('#k-sig').value = '';
      retour.innerHTML = `<p class="message ok"><b>Bien reçu :</b> ${r.recu.map(x => noms[x]).join(' et ')}.${r.essai ? ' (clé d’essai)' : ''}</p>`;
    } else {
      const motifs = { code: 'Ce lien n’est plus valable. Demande un nouveau lien à Claude.', cle: 'La clé de paiement doit commencer par rk_ ou sk_.', signature: 'La clé de confirmation doit commencer par whsec_.', vide: 'Colle au moins une des deux clés.' };
      retour.innerHTML = `<p class="message non">${motifs[r && r.motif] || 'Un problème est survenu. Réessaie dans un instant.'}</p>`;
    }
  } catch (e) { retour.innerHTML = '<p class="message non">La liaison n’a pas répondu. Réessaie dans un instant.</p>'; }
  bouton.disabled = false;
}

async function demander(f) {
  const mesure = f.id === 'mesure', manque = manquants(f), retour = f.querySelector('.retour-form');
  if (mailFaux(mesure ? 'sm-mail' : 'r-mail')) manque.push('une adresse mail valide');
  if (manque.length) { retour.innerHTML = `<p class="message non">Il manque : ${esc(manque.join(', '))}.</p>`; return; }
  if (SITE.mode === 'apercu') {
    retour.innerHTML = `<p class="message ok"><b>Aperçu du site : rien n’a été envoyé.</b> Sur le vrai site, ${mesure ? 'la demande arrive à l’atelier et le client reçoit un accusé de réception.' : 'la rétractation est enregistrée et le client reçoit aussitôt un accusé de réception par mail.'}</p>`;
    return;
  }
  const p = mesure
    ? { type: 'sur_mesure', mail: saisi('sm-mail'), texte: saisi('sm-idee'), details: { Taille: saisi('sm-taille'), Couleurs: saisi('sm-couleurs') }, site: saisi('sm-site') }
    : { type: 'retractation', nom: saisi('r-nom'), mail: saisi('r-mail'), commande: saisi('r-commande'), texte: saisi('r-objets'), site: saisi('r-site') };
  const bouton = f.querySelector('button[type=submit]');
  bouton.disabled = true;
  try {
    const r = await appeler('brasa_demander', { p });
    if (r && r.ok) {
      retour.innerHTML = `<p class="message ok">${mesure ? 'Bien reçu. Un accusé de réception vient de partir par mail. Nous revenons vers vous avec un projet en image et un prix.' : 'Votre rétractation est enregistrée. Un accusé de réception vient de partir par mail.'}</p>`;
      f.reset();
      for (const k of Object.keys(etat.saisie)) if (k.startsWith(mesure ? 'sm-' : 'r-')) delete etat.saisie[k];
      garder();
    } else retour.innerHTML = `<p class="message non">${REFUS[r && r.motif] || REFUS.erreur}</p>`;
  } catch (e) { retour.innerHTML = `<p class="message non">${REFUS.reseau}</p>`; }
  bouton.disabled = false;
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b || b.tagName === 'INPUT') return;
  const a = b.dataset.a, i = +b.dataset.i;
  if (a === 'filtre') { etat.filtre = b.dataset.f; vueBoutique(); $(`[data-f="${etat.filtre}"]`)?.focus(); }
  else if (a === 'photo') { etat.vu[courant.id] = i; $('#grande').src = photo(courant, i); document.querySelectorAll('.vignettes button').forEach((x, j) => x.setAttribute('aria-pressed', j === i)); }
  else if (a === 'plus' || a === 'moins') { const c = choixDe(courant); c.q = borne(c.q + (a === 'plus' ? 1 : -1)); $('#q').textContent = c.q; }
  else if (a === 'l-plus' || a === 'l-moins') { const l = etat.panier[i]; l.q = borne(l.q + (a === 'l-plus' ? 1 : -1)); vuePanier(); majEntete(); $(`[data-a="${a}"][data-i="${i}"]`)?.focus(); }
  else if (a === 'retirer') { etat.panier.splice(i, 1); vuePanier(); majEntete(); $('h1', vue)?.focus({ preventScroll: true }); }
  garder();
});

document.addEventListener('input', e => {
  const t = e.target, a = t.dataset.a;
  if (a === 'fmt') { const c = choixDe(courant); c.fmt = t.value; choixDe(courant); $('#champs').innerHTML = champsHTML(courant, c); majProduit(courant, c, t); }
  else if (a === 'zone') { etat.zone = t.value; $('#sommes').outerHTML = sommesHTML(totaux()); }
  else if (a === 'paiement') { etat.paiement = t.value; $('#payer').textContent = boutonPayer(totaux()); }
  else if (t.dataset.k && courant) { const c = choixDe(courant); c.v[t.dataset.k] = t.value; majProduit(courant, c, t); }
  else if (t.id && t.closest('form[data-saisie]')) etat.saisie[t.id] = t.type === 'checkbox' ? t.checked : t.value;
  garder();
});

document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'options') ajouter();
  else if (f.id === 'commande') commander(f);
  else if (f.id === 'rib') reglerRib(f);
  else if (f.id === 'cles') reglerCles(f);
  else demander(f);
});

/* ---------- Démarrage ---------- */

function demarrer(repris) {
  let lu = repris && Array.isArray(repris.panier) ? repris : null;
  if (!lu) { try { lu = JSON.parse(localStorage.getItem('brasa-etat')); } catch (e) { lu = null; } }
  if (lu && Array.isArray(lu.panier)) etat = { ...etat, ...lu };
  etat.panier = etat.panier.filter(l => produit(l.pid));
  const de = new URLSearchParams(location.search).get('de'); // ex. atelierbrasa.fr/?de=salon : sert à savoir d'où viennent les commandes
  if (de && /^[a-z0-9-]{1,30}$/.test(de)) etat.origine = de;
  const q = new URLSearchParams(location.search), paye = q.get('paye'), annule = q.get('annule');
  const refOk = r => /^BR-\d{4}-\d{4,}$/.test(r || '');
  if (refOk(paye)) {
    const a = etat.attente && etat.attente.reference === paye ? etat.attente : null;
    etat.derniere = { reference: paye, paiement: 'carte', total: a ? a.total : null, jeton: a ? a.jeton : null };
    if (a) { etat.panier = []; etat.attente = null; }
    garder();
  }
  if (paye || annule) history.replaceState(null, '', location.pathname + location.hash);
  const ruban = $('.apercu-site');
  if (ruban) {
    ruban.hidden = SITE.mode !== 'apercu';
    if (SITE.mode === 'apercu') ruban.innerHTML = '<b>Aperçu du site.</b> Rien n’est en ligne, aucun paiement n’est branché.';
  }
  const moyens = $('#moyens');
  if (moyens) moyens.textContent = PAIEMENT_PHRASE;
  window.claude?.hot?.snapshot?.(() => etat);
  addEventListener('hashchange', () => rendre());
  rendre(true);
  if (refOk(annule) && $('#retour-commande')) $('#retour-commande').innerHTML = '<p class="message non">Le paiement par carte a été annulé : rien n’a été débité et la commande n’est pas validée. Vous pouvez réessayer.</p>';
}
window.claude?.hot?.ready ? window.claude.hot.ready(demarrer) : demarrer(window.claude?.hot?.data ?? {});
