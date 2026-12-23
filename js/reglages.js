/* Réglages du site Atelier Brasa. C'est le seul fichier qui diffère entre l'aperçu et le vrai site.
   mode 'apercu'   : page de démonstration, rien n'est envoyé.
   mode 'virement' : les commandes partent pour de vrai, paiement par virement.
   mode 'carte'    : carte bancaire et virement. */
const SITE = {
  mode: 'virement',
  base: 'https://bmvytqfddrfgcgokoxfn.supabase.co',
  cle: 'sb_publishable_tGwuRROW7-AjWdE8K8ZbFA_R8_V2LUU'
};
/* Essai privé du paiement par carte avant son ouverture à tous : atelierbrasa.fr/?carte=essai */
if (SITE.mode === 'virement' && /[?&]carte=essai(&|$)/.test(location.search)) SITE.mode = 'carte';
