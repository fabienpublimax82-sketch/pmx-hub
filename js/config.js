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
  //  url      : adresse de l'appli (peut déjà contenir un paramètre)
  //  Pilote : ?choisir affiche son accueil (choix pose / réception / suivi)
  //  au lieu de sauter directement au dernier mode utilisé.
  //  roles    : profils qui voient le bouton
  //  chantier : si présent, bouton affiché seulement pour les dossiers de ce chantier
  //  etape    : si présent, bouton affiché seulement à cette étape du dossier
  //  memeOnglet : page du hub, ouverte dans le même onglet
  //  Le numéro de dossier est ajouté en ?dossier=N (ignoré tant que l'appli
  //  n'a pas été modifiée pour le lire).
  var APPLIS = [
    { id: 'stock',     nom: 'Stock plaques',     desc: 'Matières et chutes',
      url: BASE + 'pmx-stock-26/', roles: ['direction', 'atelier'] },
    // Stock acier et alu (repo pmx-stock-metal) : profilés en barres de 6 m, copie adaptée du stock plaques
    { id: 'metal',     nom: 'Stock acier alu',   desc: 'Profilés, barres de 6 m',
      url: BASE + 'pmx-stock-metal/', roles: ['direction', 'atelier'] },
    { id: 'teintes',   nom: 'Teintes',           desc: 'Formules peinture',
      url: BASE + 'pmx-teintes/', roles: ['direction', 'atelier'] },
    { id: 'pilote',    nom: 'Pilote',            desc: 'Pose, réception, suivi',
      url: BASE + 'pilote-gwqe98yo67/?choisir', roles: ['direction', 'commercial', 'poseur'], chantier: 'carrefour' },
    { id: 'catalogue', nom: 'Catalogue',         desc: 'Survey Carrefour',
      url: BASE + 'publimax-catalogue/', roles: ['direction', 'commercial'], chantier: 'carrefour' },
    // Appli atelier (repo pmx-atelier) : fiches de process + photos par dossier (?dossier=N lu par l'appli)
    { id: 'atelier', nom: 'Atelier', desc: 'Fiches de process, photos',
      url: BASE + 'pmx-atelier/', roles: ['direction', 'atelier'], enCours: true },
    // Suivi de prod (repo pmx-suivi) : dossiers x postes, retards, opérateurs (?dossier=N lu par l'appli)
    { id: 'suivi', nom: 'Suivi de prod', desc: 'Dossiers, postes, retards',
      url: BASE + 'pmx-suivi/', roles: ['direction', 'commercial'], enCours: true },
    // Planning de pose (repo pmx-planning) : lit le Google Sheet du planning, lecture seule, démo
    { id: 'planning', nom: 'Planning pose', desc: 'Équipes, chantiers, nacelles',
      url: BASE + 'pmx-planning/', roles: ['direction', 'commercial', 'atelier', 'poseur'], etape: 'pose', enCours: true },
    // enCours: true = appli pas encore aboutie → contour en pointillés sur le bouton
    // Démo de la barre de scripts CorelDRAW (repo pmx-corel-demo), accueil seulement
    { id: 'corel', nom: 'Scripts Corel', desc: 'Barre Publimax (démo)',
      url: BASE + 'pmx-corel-demo/', roles: [] },
    // Catalogue général d'enseignes (repo pmx-catalogue-enseignes), accueil seulement
    { id: 'enseignes', nom: 'Catalogue enseignes', desc: 'Produits, scripts Corel, devis',
      url: BASE + 'pmx-catalogue-enseignes/', roles: [], enCours: true },
    // Méca numérique (repo pmx-palette-meca) : couleurs d'usinage TypeEdit, accueil seulement
    { id: 'palette', nom: 'Méca numérique', desc: 'Couleurs d\'usinage TypeEdit',
      url: BASE + 'pmx-palette-meca/', roles: [] },
    // Laser LS1309 (repo pmx-laser) : journal, maintenance, matières, pièces, temps · accueil seulement
    { id: 'laser', nom: 'Laser LS1309', desc: 'Journal, maintenance, matières',
      url: BASE + 'pmx-laser/', roles: [] },
    // Démo interne au hub : parcours de signature simulé (aucun appel au vrai service).
    { id: 'signature', nom: 'Signature (démo)',  desc: 'Parcours client simulé',
      url: 'signature-demo.html', roles: ['direction', 'commercial'], etape: 'devis', memeOnglet: true },
    // Démo RH : congés et heures sup (accueil seulement, pas dans les fiches dossier)
    { id: 'rh', nom: 'RH (démo)', desc: 'Demandes de congé, heures sup',
      url: 'rh-demo.html', roles: [], memeOnglet: true }
  ];

  // Ajoute un paramètre à une adresse (avant un éventuel #)
  function ajouterParam(url, cle, val) {
    var i = url.indexOf('#'), base = i < 0 ? url : url.slice(0, i), ancre = i < 0 ? '' : url.slice(i);
    return base + (base.indexOf('?') === -1 ? '?' : '&') + cle + '=' + encodeURIComponent(val) + ancre;
  }
  // Applis externes : ?from=hub → elles affichent la pastille « ← Hub » (voir retour.js)
  function lienAccueil(appli) {
    return appli.memeOnglet ? appli.url : ajouterParam(appli.url, 'from', 'hub');
  }
  function lienAppli(appli, numero) {
    return ajouterParam(lienAccueil(appli), 'dossier', numero);
  }

  window.PMX_CONFIG = {
    PROFILS: PROFILS,
    ETAPES: ETAPES,
    VUE_PAR_PROFIL: VUE_PAR_PROFIL,
    APPLIS: APPLIS,
    lienAppli: lienAppli,
    lienAccueil: lienAccueil
  };
})();
