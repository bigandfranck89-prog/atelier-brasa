/* Catalogue de l'Atelier Brasa.
   Tout ce qui change souvent est ici : prix (en centimes), textes, couleurs, frais d'envoi.
   Textes et options : fiches produit validées le 05/11/2026. Prix : ceux de la boutique Etsy AtelierBrasa. */

const COULEURS = {
  ivoire:   { n: 'Ivoire mat',       h: '#ECE5D6' },
  blanc:    { n: 'Blanc mat',        h: '#F4F2EC' },
  noir:     { n: 'Noir pailleté',    h: '#2A2829' },
  noirmat:  { n: 'Noir',             h: '#262424' },
  rouge:    { n: 'Rouge foncé',      h: '#C2332C' },
  rougevif: { n: 'Rouge',            h: '#D8392F' },
  olive:    { n: 'Vert olive',       h: '#6C733F' },
  vertfonce:{ n: 'Vert foncé',       h: '#3B5540' },
  rosedore: { n: 'Rose doré',        h: '#C98D7A' },
  dore:     { n: 'Doré',             h: '#C6A14A' },
  argent:   { n: 'Argenté',          h: '#B9BCC1' },
  noyer:    { n: 'Noyer foncé',      h: '#5B4232' },
  chene:    { n: 'Chêne clair',      h: '#CDAE82' },
  glacier:  { n: 'Bleu glacier',     h: '#A8D2E6' },
  jade:     { n: 'Jade translucide', h: '#86CDA6' },
  phospho:  { n: 'Phosphorescent',   h: '#DDEBBE' }
};

/* Frais d'envoi : les trois profils de la boutique Etsy. Un seul colis par commande : on compte le plus grand. */
const ENVOIS = {
  lettre: { n: 'Lettre suivie', fr: 450, ue: 990,  rang: 1 },
  colis:  { n: 'Colis suivi',   fr: 690, ue: 1490, rang: 2 },
  grand:  { n: 'Grand colis',   fr: 990, ue: 1990, rang: 3 }
};

const FAMILLES = [
  { id: 'chien', n: 'Pour votre chien', s: 'Médailles, plaques, patère, figurine', img: 'plaque-ici-vit.jpg' },
  { id: 'deco',  n: 'Décoration',       s: 'Papillon, hippocampe, phare',          img: 'papillon.jpg' },
  { id: 'noel',  n: 'Noël',             s: 'Boules au prénom, sapin de table',     img: 'couleur-vert.jpg' }
];

const SOIN_MEDAILLE = 'Résiste à la pluie et aux promenades. Pas faite pour être mâchouillée ni lavée en machine.';

const PRODUITS = [
  {
    id: 'medaille-ronde', nom: 'Médaille ronde', famille: 'chien', prix: 890, envoi: 'lettre', perso: true,
    img: ['medaille-ronde.jpg'], fond: '#B0A89B',
    court: 'Légère et silencieuse au collier : le prénom en relief devant, votre téléphone au dos.',
    details: ['Diamètre 4,5 cm (5,3 cm avec l’anneau), épaisseur 4 mm, environ 8 g.', SOIN_MEDAILLE,
      'Elle complète l’identification obligatoire (puce ou tatouage), elle ne la remplace pas.'],
    champs: [
      { id: 'prenom', t: 'texte', l: 'Prénom', max: 10, req: true, ex: 'Gaïa' },
      { id: 'tel', t: 'texte', l: 'Téléphone au dos', max: 14, req: true, tel: true, ex: '06 00 00 00 00' },
      { id: 'fond', t: 'couleur', l: 'Couleur du fond', c: ['ivoire', 'noirmat', 'rouge', 'noyer'] },
      { id: 'texte', t: 'couleur', l: 'Couleur du prénom', c: ['rosedore', 'dore', 'argent', 'noirmat', 'phospho'] }
    ],
    essai: { fond: 'fond', texte: 'texte' }
  },
  {
    id: 'medaille-os', nom: 'Médaille os', famille: 'chien', prix: 890, envoi: 'lettre', perso: true,
    img: ['medaille-os.jpg'], fond: '#AAA497',
    court: 'La version os de notre médaille légère, pour les petits et moyens chiens : prénom devant, téléphone derrière.',
    details: ['3,7 cm de large, épaisseur 3 mm, environ 5 g.', SOIN_MEDAILLE,
      'Elle complète l’identification obligatoire (puce ou tatouage), elle ne la remplace pas.'],
    champs: [
      { id: 'prenom', t: 'texte', l: 'Prénom', max: 8, req: true, ex: 'Gaïa' },
      { id: 'tel', t: 'texte', l: 'Téléphone au dos', max: 14, req: true, tel: true, ex: '06 00 00 00 00' },
      { id: 'fond', t: 'couleur', l: 'Couleur du fond', c: ['ivoire', 'noirmat', 'rouge', 'noyer'] },
      { id: 'texte', t: 'couleur', l: 'Couleur du prénom', c: ['rosedore', 'dore', 'argent', 'noirmat', 'phospho'] }
    ],
    essai: { fond: 'fond', texte: 'texte' }
  },
  {
    id: 'plaque-ici-vit', nom: 'Plaque « Ici vit… »', famille: 'chien', prix: 1990, envoi: 'lettre', perso: true,
    img: ['plaque-ici-vit.jpg'], fond: '#B0A499',
    court: 'La plaque qui annonce la couleur dès l’entrée. Prénom et motif en relief, pour la porte, le portail ou la niche.',
    details: ['14 × 11 cm, épaisseur 4 mm, environ 50 g.', 'Fixation : pastilles adhésives fournies, ou deux vis.',
      'Extérieur abrité possible. Plein soleil d’été à éviter.'],
    champs: [
      { id: 'formule', t: 'choix', l: 'Formule', c: ['Ici vit', 'Attention, ici vit', 'Maison de'] },
      { id: 'prenom', t: 'texte', l: 'Prénom', max: 12, req: true, ex: 'Gaïa' },
      { id: 'fond', t: 'couleur', l: 'Couleur du fond', c: ['ivoire', 'noirmat', 'vertfonce', 'rouge', 'noyer'] },
      { id: 'texte', t: 'couleur', l: 'Couleur du relief', c: ['rosedore', 'dore', 'noirmat', 'ivoire'] }
    ],
    essai: { fond: 'fond', texte: 'texte' }
  },
  {
    id: 'plaque-os', nom: 'Plaque os 20 cm', famille: 'chien', prix: 1990, envoi: 'lettre', perso: true,
    img: ['plaque-os.jpg'], fond: '#B3AEA6',
    court: 'Un grand os effet bois, avec le prénom incrusté. Pour la niche, la porte, le panier ou le mur.',
    details: ['20 × 7 cm, épaisseur 6 mm, environ 75 g.', 'Matière chargée en fibres de bois : l’aspect et le toucher du bois, sans l’entretien.',
      'Fixation : pastilles adhésives fournies, ou deux vis.', 'Extérieur abrité possible. Plein soleil d’été à éviter.'],
    champs: [
      { id: 'prenom', t: 'texte', l: 'Prénom', max: 12, req: true, ex: 'Ulysse' },
      { id: 'fond', t: 'couleur', l: 'Teinte de l’os', c: ['noyer', 'chene'] }
    ],
    essai: { fond: 'fond', contre: { noyer: 'chene', chene: 'noyer' } }
  },
  {
    id: 'patere', nom: 'Patère queue de chien', famille: 'chien', prix: 2490, envoi: 'colis', perso: true,
    img: ['patere.jpg'], fond: '#D5CEC3',
    court: 'L’arrière-train du chien qui sort du mur, la queue en crochet : la patère qui fait sourire et qui tient la laisse.',
    details: ['Socle 10 × 11 cm. Le chien dépasse d’environ 8 cm du mur. Environ 100 g.', 'Matière chargée en fibres de bois.',
      'Deux vis et chevilles fournies. La patère se pose et se retire sans outil.'],
    champs: [
      { id: 'prenom', t: 'texte', l: 'Prénom sur le socle', max: 10, req: true, ex: 'Olympe' },
      { id: 'fond', t: 'couleur', l: 'Teinte', c: ['noyer', 'chene'] },
      { id: 'texte', t: 'couleur', l: 'Couleur du prénom', c: ['ivoire', 'rosedore', 'dore', 'noirmat'] }
    ],
    essai: { fond: 'fond', texte: 'texte' }
  },
  {
    id: 'figurine', nom: 'Figurine de chien, Hovawart', famille: 'chien', prix: 3490, envoi: 'colis', perso: false, delai: '5 à 7',
    img: ['figurine.jpg'], fond: '#CAC0B7',
    court: 'Un Hovawart de 14 cm sur son socle, finition mate. D’autres races arrivent.',
    details: ['14 cm de long, 7 cm de large, 10 cm de haut. Environ 70 g.', 'Environ 9 heures d’impression par figurine.',
      'Votre chien d’après photo : au salon Détente Canine, à Verlin, sur rendez-vous.']
  },
  {
    id: 'papillon', nom: 'Papillon monarque', famille: 'deco', prix: 1690, envoi: 'colis', perso: false,
    img: ['papillon.jpg'], fond: '#CCBCB3',
    court: 'Un grand papillon de 21 cm aux ailes en relief, à poser sur une étagère ou à fixer au mur.',
    details: ['21 × 18 cm. Corps de 1 cm d’épaisseur, ailes de 3 mm. Environ 45 g.', 'Noir pailleté, blanc mat et la couleur d’ailes de votre choix.',
      'Emballé à plat et protégé.'],
    champs: [{ id: 'ailes', t: 'couleur', l: 'Couleur des ailes', c: ['rosedore', 'glacier', 'jade', 'dore'] }]
  },
  {
    id: 'hippocampe', nom: 'Hippocampe', famille: 'deco', prix: 1290, envoi: 'colis', perso: false,
    img: ['hippocampe.jpg'], fond: '#BFB8AE',
    court: 'Un hippocampe de 22 cm, avec une nageoire translucide qui laisse passer la lumière.',
    details: ['22 × 8 cm, 1,3 cm d’épaisseur. Environ 25 g.', 'Les couleurs sont dans la matière : pas de peinture.',
      'Se pose, ou se fixe avec une pastille adhésive.'],
    champs: [{ id: 'duo', t: 'duo', l: 'Couleurs', c: ['rosedore+jade', 'glacier+argent'] }]
  },
  {
    id: 'phare', nom: 'Phare range-raquettes', famille: 'deco', prix: 6990, envoi: 'grand', perso: false, delai: null,
    img: ['phare.jpg'], fond: '#302418',
    court: 'Un phare breton de 25 cm qui range deux raquettes de ping-pong et les balles.',
    details: ['25 cm de haut. Ivoire, noir pailleté, gris granit et bleu marine.', 'Environ 43 heures d’impression : le délai vous est confirmé à la commande.'],
    champs: [{ id: 'nom', t: 'texte', l: 'Nom sur le socle', max: 14, plus: 1000, ex: 'Famille Martin' }]
  },
  {
    id: 'boule', nom: 'Boule de Noël au prénom', famille: 'noel', prix: 1690, envoi: 'colis', perso: true, piece: 'Boule',
    img: ['boule-yuzu.jpg', 'boule-venus-ouverte.jpg', 'couleur-rouge.jpg', 'couleur-vert.jpg', 'couleur-noir.jpg'], fond: '#A59A91',
    court: 'Une boule à son prénom, qui s’ouvre en deux d’un quart de tour pour y glisser une friandise ou un petit mot.',
    details: ['Diamètre 6,6 cm, environ 35 g, anneau de suspension intégré.', 'Finition mate ou pailletée.',
      'Les boules des photos sont celles des chiens de la maison : Yuzu, Vénus, Stella et Olympe.'],
    formats: [
      { id: 'une', n: '1 boule', prix: 1690, pieces: 1 },
      { id: 'trois', n: 'Lot de 3', prix: 4490, pieces: 3, note: 'au lieu de 50,70 €' }
    ],
    champs: [
      { id: 'prenom', t: 'texte', l: 'Prénom', max: 10, req: true, ex: 'Yuzu' },
      { id: 'fond', t: 'couleur', l: 'Couleur de la boule', c: ['ivoire', 'rouge', 'olive', 'noir'] },
      { id: 'texte', t: 'couleur', l: 'Couleur du prénom', c: ['rosedore', 'dore', 'argent', 'rougevif', 'ivoire'] }
    ],
    essai: { fond: 'fond', texte: 'texte' }
  },
  {
    id: 'boule-plate', nom: 'Boule plate « Premier Noël »', famille: 'noel', prix: 990, envoi: 'lettre', perso: true,
    img: ['boule-plate.jpg'], fond: '#C3B8A9',
    court: 'Un médaillon plat à suspendre pour le premier Noël de votre chiot : son prénom devant, l’année derrière.',
    details: ['Diamètre 6,6 cm, épaisseur 4 mm, environ 10 g. Anneau de suspension intégré.', 'Finition mate.'],
    champs: [
      { id: 'prenom', t: 'texte', l: 'Prénom', max: 12, req: true, ex: 'Yuzu' },
      { id: 'dos', t: 'texte', l: 'Texte du dos', max: 28, req: true, def: 'Noël 2026', ex: 'Noël 2026' },
      { id: 'duo', t: 'duo', l: 'Couleurs', c: ['ivoire+rosedore', 'noirmat+rosedore'] }
    ],
    essai: { duo: 'duo' }
  },
  {
    id: 'sapin', nom: 'Sapin de table', famille: 'noel', prix: 1190, envoi: 'lettre', perso: false,
    img: ['sapin.jpg'], fond: '#ACA298',
    court: 'Deux pièces plates qui s’emboîtent en croix. Il se range à plat après les fêtes.',
    details: ['13,5 cm de haut, 9,3 cm de large. Environ 35 g.', 'Finition mate, couleurs de la photo.']
  }
];

/* Ce qui est mis en avant sur l'accueil */
const A_LA_UNE = ['patere', 'medaille-ronde', 'plaque-ici-vit', 'boule'];

const ATELIER = {
  nom: 'Atelier Brasa', vendeur: 'Franck Bigand, entrepreneur individuel',
  adresse: '7 lieu-dit Les Martins, 89330 Verlin', mail: 'contact@atelierbrasa.fr', tel: '06 30 52 99 86',
  siren: '519 339 170', etsy: 'https://www.etsy.com/fr/shop/AtelierBrasa'
};
