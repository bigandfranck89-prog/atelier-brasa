# Atelier Brasa — le site de vente (atelierbrasa.fr)

Créations 3D personnalisées et sur mesure, fabriquées à la demande à Verlin (Yonne).

Le site est fait de fichiers simples, sans compilation : on modifie, on enregistre, on pousse.
**La branche `gh-pages` est le site en ligne** : tout ce qui y est poussé est publié.

    index.html        la page (en-tête, pied de page)
    css/site.css      les couleurs et la mise en page
    fonts/            les polices, hébergées ici (aucun appel à un autre site)
    js/reglages.js    le mode du site : 'virement' (commande puis virement) ou 'carte' (carte et virement)
    js/donnees.js     le catalogue : objets, prix, couleurs, frais d'envoi
    js/pages.js       les textes : atelier, livraison, conditions de vente, mentions légales
    js/site.js        le fonctionnement : boutique, fiches, panier, commande, demandes
    img/              les photos

## Changer un prix

Le prix se change à deux endroits, le même jour : dans `js/donnees.js` et dans la base (table `brasa_produits`).
Sinon le serveur refuse la commande, parce qu'il recalcule les prix de son côté.

## Côté serveur

Les commandes arrivent dans la base de l'atelier (fonctions `brasa_commander`, `brasa_demander`, `brasa_visite`).
Les mails de confirmation partent par un robot n8n.
