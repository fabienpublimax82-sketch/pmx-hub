/* =====================================================================
   pmx-hub · config.js
   Profils de la démo et liens vers les autres applis Publimax.
   Pour ajouter une appli : une entrée dans APPLIS, rien d'autre.
   ===================================================================== */
(function () {
  'use strict';

  var BASE = 'https://fabienpublimax82-sketch.github.io/';

  // Profils de connexion (démo interne : pas de mot de passe).
  var PROFILS = [
    { id: 'direction',  nom: 'Direction',  sousTitre: 'Vue d\'ensemble, retards, tous les dossiers' },
    { id: 'commercial', nom: 'Commercial', sousTitre: 'Devis, BAT, suivi client' },
    { id: 'atelier',    nom: 'Atelier',    sousTitre: 'Fabrication, matières, teintes' },
    { id: 'poseur',     nom: 'Poseur',     sousTitre: 'Poses à venir, réception' }
  ];

  // Étapes d'un dossier, dans l'ordre.
  var ETAPES = [
    { id: 'devis',       nom: 'Devis' },
    { id: 'bat',         nom: 'BAT' },
    { id: 'fabrication', nom: 'Fabrication' },
    { id: 'pose',        nom: 'Pose' },
    { id: 'termine',     nom: 'Terminé' }
  ];

  // Ce que chaque profil voit par défaut dans sa liste.
  var VUE_PAR_PROFIL = {
    direction:  null,                      // tout
    commercial: ['devis', 'bat'],
    atelier:    ['fabrication'],
    poseur:     ['pose']
  };

  // Applis ouvertes depuis la fiche dossier.
  //  url      : adresse de l'appli (peut déjà contenir ?m=...)
  //  roles    : profils qui voient le bouton
  //  chantier : si présent, bouton affiché seulement pour les dossiers de ce chantier
  //  Le numéro de dossier est ajouté en ?dossier=N (ignoré tant que l'appli
  //  n'a pas été modifiée pour le lire).
  var APPLIS = [
    { id: 'stock',     nom: 'Stock plaques',     desc: 'Matières et chutes',
      url: BASE + 'pmx-stock-26/', roles: ['direction', 'atelier'] },
    { id: 'teintes',   nom: 'Teintes',           desc: 'Formules peinture',
      url: BASE + 'pmx-teintes/', roles: ['direction', 'atelier'] },
    { id: 'pose',      nom: 'Pilote · Pose',     desc: 'Saisie de pose',
      url: BASE + 'pilote-gwqe98yo67/outil.html?m=pose', roles: ['direction', 'poseur'], chantier: 'carrefour' },
    { id: 'reception', nom: 'Pilote · Réception', desc: 'Réception, réserves',
      url: BASE + 'pilote-gwqe98yo67/outil.html?m=reception', roles: ['direction', 'poseur'], chantier: 'carrefour' },
    { id: 'suivi',     nom: 'Pilote · Suivi',    desc: 'Avancement chantier',
      url: BASE + 'pilote-gwqe98yo67/outil.html?m=suivi', roles: ['direction', 'commercial'], chantier: 'carrefour' },
    { id: 'catalogue', nom: 'Catalogue',         desc: 'Survey Carrefour',
      url: BASE + 'publimax-catalogue/', roles: ['direction', 'commercial'], chantier: 'carrefour' }
  ];

  function lienAppli(appli, numero) {
    var sep = appli.url.indexOf('?') === -1 ? '?' : '&';
    return appli.url + sep + 'dossier=' + encodeURIComponent(numero);
  }

  window.PMX_CONFIG = {
    PROFILS: PROFILS,
    ETAPES: ETAPES,
    VUE_PAR_PROFIL: VUE_PAR_PROFIL,
    APPLIS: APPLIS,
    lienAppli: lienAppli
  };
})();
