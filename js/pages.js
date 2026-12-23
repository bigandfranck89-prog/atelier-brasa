/* Pages de texte du site : l'atelier, la livraison, les conditions de vente, les mentions légales.
   Les textes juridiques sont des projets : ils sont relus aux sources avant la mise en ligne. */

const PROJET = '';

const PAGES = {
  atelier: {
    titre: 'L’atelier',
    html: `
      <p>Brasa est un petit atelier de créations 3D installé à Verlin, en Bourgogne, chez une famille de six chiens. Chaque pièce est imprimée à la demande, vérifiée et emballée à la main.</p>
      <h2>Fabriqué pour vous</h2>
      <p>Rien n’attend en stock. Vous choisissez l’objet, le prénom ou le texte, les couleurs : nous lançons l’impression pour vous. Un objet se construit couche après couche, par fines couches d’environ 0,16 mm.</p>
      <h2>La matière</h2>
      <p>Du PLA, un plastique d’origine végétale. Les couleurs sont dans la matière : il n’y a pas de peinture, donc rien qui s’écaille.</p>
      <h2>L’entretien</h2>
      <p>Un chiffon doux, sec ou à peine humide. Pas de lave-vaisselle. À tenir loin des sources de chaleur : radiateur, cheminée, voiture au soleil. La matière se déforme au-delà de 50 °C.</p>
      <h2>La sécurité</h2>
      <p>Nos créations sont des objets de décoration, pas des jouets. À tenir hors de portée des jeunes enfants et des chiens (petites pièces). Déconseillé aux moins de 14 ans.</p>
      <h2>Les photos</h2>
      <p>Elles montrent les objets réels. Les prénoms que vous y lisez sont ceux des chiens de la maison : Gaïa, Olympe, Yuzu, Ulysse, Stella et Vénus.</p>`
  },
  livraison: {
    titre: 'Livraison et retours',
    html: PROJET + `
      <h2>Le délai</h2>
      <p>Chaque objet est fabriqué pour vous. Il part sous 3 à 5 jours ouvrés, 5 à 7 pour une figurine. Pour le phare, le délai vous est confirmé à la commande.</p>
      <h2>L’envoi</h2>
      <ul>
        <li><b>Lettre suivie</b> (médailles, plaques, boule plate, sapin) : 4,50 € en France, 9,90 € dans l’Union européenne.</li>
        <li><b>Colis suivi</b> (boules, patère, figurine, papillon, hippocampe) : 6,90 € en France, 14,90 € dans l’Union européenne.</li>
        <li><b>Grand colis</b> (phare) : 9,90 € en France, 19,90 € dans l’Union européenne.</li>
      </ul>
      <p>Un seul envoi par commande : vous payez le plus grand format, une seule fois. Le montant s’affiche dans le panier, avant tout paiement.</p>
      <h2>Le retrait à Verlin</h2>
      <p>Gratuit, au salon Détente Canine, à Verlin (Yonne). Le salon reçoit uniquement sur rendez-vous : nous convenons du moment avec vous.</p>
      <h2>Changer d’avis</h2>
      <p><b>Objet sans personnalisation</b> (sapin, papillon, hippocampe, figurine, phare sans nom) : vous avez 14 jours après la réception pour vous rétracter (Code de la consommation, art. L221-18). Les frais de retour sont à votre charge. Vous pouvez le faire en ligne, par le lien <a href="#retractation">Renoncer au contrat ici</a>, en bas de chaque page.</p>
      <p><b>Objet à votre prénom ou à votre texte</b> : il est fabriqué pour vous, il n’est donc ni repris ni échangé (art. L221-28, 3°).</p>
      <h2>Un souci à l’arrivée</h2>
      <p>Un objet arrivé cassé ou qui ne correspond pas à votre commande est refait ou remboursé. Écrivez-nous avec une photo à <b>contact@atelierbrasa.fr</b>.</p>`
  },
  cgv: {
    titre: 'Conditions générales de vente',
    html: PROJET + `
      <h2>1. Le vendeur</h2>
      <p>Atelier Brasa, Franck Bigand, entrepreneur individuel, 7 lieu-dit Les Martins, 89330 Verlin. SIREN 519 339 170. TVA non applicable, art. 293 B du CGI.</p>
      <h2>2. Les produits</h2>
      <p>Des objets imprimés en 3D, fabriqués à la demande. Les photos montrent les objets réels. Les couleurs et les détails peuvent varier légèrement d’une pièce à l’autre.</p>
      <h2>3. Les prix</h2>
      <p>Les prix sont en euros, toutes taxes comprises. Les frais d’envoi s’affichent dans le panier, avant le paiement.</p>
      <h2>4. La commande</h2>
      <p>La commande est enregistrée quand vous la validez et que vous acceptez ces conditions. Vous recevez une confirmation par mail. Pour une création sur mesure, nous vous envoyons d’abord un projet en image et un prix : rien n’est fabriqué sans votre accord.</p>
      <h2>5. Le paiement</h2>
      <p>{paiement} La fabrication commence à la réception du paiement.</p>
      <h2>6. La livraison</h2>
      <p>Voir la page <a href="#livraison">Livraison et retours</a>.</p>
      <h2>7. Le droit de rétractation</h2>
      <p>Ce droit concerne les achats sans personnalisation. Il ne s’applique pas aux objets fabriqués selon vos indications ou nettement personnalisés, comme un objet à votre prénom (Code de la consommation, art. L221-28, 3°).</p>
      <p><b>Droit de rétractation.</b> Vous avez le droit de vous rétracter du présent contrat sans donner de motif dans un délai de quatorze jours (art. L221-18). Le délai de rétractation expire quatorze jours après le jour où vous-même, ou un tiers autre que le transporteur et désigné par vous, prend physiquement possession du bien, ou du dernier bien si votre commande est livrée en plusieurs colis.</p>
      <p>Pour exercer le droit de rétractation, vous devez nous notifier votre décision de rétractation du présent contrat au moyen d’une déclaration dénuée d’ambiguïté (par exemple, lettre envoyée par la poste ou courrier électronique), à : Atelier Brasa, Franck Bigand EI, 7 lieu-dit Les Martins, 89330 Verlin, téléphone 06 30 52 99 86, contact@atelierbrasa.fr. Vous pouvez utiliser le modèle de formulaire de rétractation ci-dessous, mais ce n’est pas obligatoire. Vous pouvez également exercer votre droit de rétractation en ligne sur <a href="#retractation">atelierbrasa.fr/#retractation</a> (lien « Renoncer au contrat ici », en bas de chaque page). Si vous utilisez cette fonctionnalité en ligne, nous vous enverrons, dans les meilleurs délais, un accusé de réception de la rétractation sur un support durable (par exemple, par courriel), y compris son contenu ainsi que la date et l’heure de sa soumission.</p>
      <p>Pour que le délai de rétractation soit respecté, il suffit que vous transmettiez votre communication relative à l’exercice du droit de rétractation avant l’expiration du délai de rétractation.</p>
      <p><b>Effets de la rétractation.</b> En cas de rétractation de votre part du présent contrat, nous vous rembourserons tous les paiements reçus de vous, y compris les frais de livraison (à l’exception des frais supplémentaires découlant du fait que vous avez choisi, le cas échéant, un mode de livraison autre que le mode moins coûteux de livraison standard proposé par nous) sans retard excessif et, en tout état de cause, au plus tard quatorze jours à compter du jour où nous sommes informés de votre décision de rétractation du présent contrat. Nous procéderons au remboursement en utilisant le même moyen de paiement que celui que vous aurez utilisé pour la transaction initiale, sauf si vous convenez expressément d’un moyen différent ; en tout état de cause, ce remboursement n’occasionnera pas de frais pour vous. Nous pouvons différer le remboursement jusqu’à ce que nous ayons reçu le bien ou jusqu’à ce que vous ayez fourni une preuve d’expédition du bien, la date retenue étant celle du premier de ces faits.</p>
      <p>Vous devrez renvoyer ou rendre le bien, à l’adresse de l’atelier ci-dessus, sans retard excessif et, en tout état de cause, au plus tard quatorze jours après que vous nous aurez communiqué votre décision de rétractation du présent contrat. Ce délai est réputé respecté si vous renvoyez le bien avant l’expiration du délai de quatorze jours. Vous devrez prendre en charge les frais directs de renvoi du bien. Votre responsabilité n’est engagée qu’à l’égard de la dépréciation du bien résultant de manipulations autres que celles nécessaires pour établir la nature, les caractéristiques et le bon fonctionnement de ce bien.</p>
      <p><b>Formulaire de rétractation</b> (à compléter et à renvoyer uniquement si vous souhaitez vous rétracter).<br>À l’attention de l’Atelier Brasa, Franck Bigand EI, 7 lieu-dit Les Martins, 89330 Verlin, contact@atelierbrasa.fr :<br>Je vous notifie par la présente ma rétractation du contrat portant sur la vente du bien ci-dessous :<br>Commandé le / reçu le :<br>Nom du consommateur :<br>Adresse du consommateur :<br>Signature du consommateur (uniquement en cas de notification du présent formulaire sur papier) :<br>Date :</p>
      <h2>8. Les garanties</h2>
      <p>Vous bénéficiez de la garantie légale de conformité de 2 ans (art. L217-3 et suivants du Code de la consommation) et de la garantie des vices cachés (art. 1641 du Code civil).</p>
      <h2>9. La médiation</h2>
      <p>Conformément aux articles L616-1 et R616-1 du Code de la consommation, en cas de litige non résolu après une réclamation écrite auprès de l’Atelier Brasa, vous pouvez recourir gratuitement au médiateur CM2C (Centre de la médiation de la consommation de conciliateurs de justice), 49 rue de Ponthieu, 75008 Paris, <a href="https://www.cm2c.net" target="_blank" rel="noopener">www.cm2c.net</a>.</p>
      <h2>10. Vos données</h2>
      <p>Votre nom, votre adresse et votre mail servent à préparer et à suivre votre commande, rien d’autre. Ils ne sont ni vendus ni cédés. Vous pouvez demander à les consulter ou à les effacer à contact@atelierbrasa.fr.</p>`
  },
  mentions: {
    titre: 'Mentions légales',
    html: PROJET + `
      <h2>L’éditeur du site</h2>
      <p>Atelier Brasa, Franck Bigand, entrepreneur individuel (EI).<br>7 lieu-dit Les Martins, 89330 Verlin.<br>Mail : contact@atelierbrasa.fr. Téléphone : 06 30 52 99 86.<br>SIREN 519 339 170, RCS Sens. TVA non applicable, art. 293 B du CGI.<br>Directeur de la publication : Franck Bigand.</p>
      <h2>L’hébergeur</h2>
      <p>GitHub Pages, un service de GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis (pages.github.com).</p>
      <h2>Le fabricant</h2>
      <p>Fabricant des objets, au sens du règlement (UE) 2023/988 sur la sécurité des produits : Atelier Brasa, Franck Bigand EI, à l’adresse ci-dessus.</p>
      <h2>La médiation de la consommation</h2>
      <p>Médiateur CM2C, 49 rue de Ponthieu, 75008 Paris, <a href="https://www.cm2c.net" target="_blank" rel="noopener">www.cm2c.net</a>.</p>`
  }
};
