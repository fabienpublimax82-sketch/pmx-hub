/* =====================================================================
   pmx-hub · data.js — COUCHE DONNÉES (le seul fichier à remplacer)
   ---------------------------------------------------------------------
   Aujourd'hui : données fictives + modifications gardées dans le
   navigateur (localStorage). Rien n'est envoyé nulle part.
   Demain : même interface, mais chaque fonction appelle le serveur de
   l'entreprise (fetch). Le reste du hub ne change pas.

   Interface (toutes les fonctions renvoient une Promise) :
     PMX_DATA.listeDossiers()            -> [dossier, ...]
     PMX_DATA.dossier(numero)            -> dossier | null
     PMX_DATA.majDossier(numero, modif, auteur, texteHistorique) -> dossier
     PMX_DATA.ajouterNote(numero, texte, auteur) -> dossier
     PMX_DATA.reinitialiser()            -> remet les données fictives

   Forme d'un dossier :
     { numero, client, objet, ville, adresse, commercial, chantier,
       etape, devis: { montant, signe, dateSignature },
       dateBat, dateFabrication, datePose,
       matieres: [{ ref, qte }], teintes: [ref],
       notes: [{ date, auteur, texte }], historique: [{ date, auteur, texte }] }
   ===================================================================== */
(function () {
  'use strict';

  var CLE = 'pmx-hub-demo-v1';

  // Dates relatives à aujourd'hui, pour que la démo reste « vivante ».
  function jour(decalage) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + decalage);
    return d.toISOString().slice(0, 10);
  }

  function seed() {
    return [
      { numero: '26-0142', client: 'Carrefour Market', objet: 'Signalétique intérieure rayons',
        ville: 'Nice', adresse: 'Bd Gambetta, Nice', commercial: 'Commercial A', chantier: 'carrefour',
        etape: 'pose', devis: { montant: 18450, signe: true, dateSignature: jour(-40) },
        dateBat: jour(-30), dateFabrication: jour(-8), datePose: jour(2),
        matieres: [{ ref: 'Dibond 3 mm blanc', qte: '14 plaques' }, { ref: 'PMMA 5 mm opale', qte: '6 plaques' }],
        teintes: ['Vert Carrefour RAL 6029', 'Gris anthracite 7016'] },
      { numero: '26-0151', client: 'Boulangerie Fictive', objet: 'Enseigne drapeau lumineuse',
        ville: 'Antibes', adresse: '12 rue Exemple, Antibes', commercial: 'Commercial A',
        etape: 'fabrication', devis: { montant: 3200, signe: true, dateSignature: jour(-15) },
        dateBat: jour(-9), dateFabrication: jour(3), datePose: jour(9),
        matieres: [{ ref: 'PMMA 3 mm opale', qte: '2 plaques' }, { ref: 'Alu 2 mm', qte: '1 plaque' }],
        teintes: ['Bordeaux maison (formule F-118)'] },
      { numero: '26-0155', client: 'Pharmacie Démo', objet: 'Croix LED + lettres boîtiers',
        ville: 'Cannes', adresse: '4 av. Imaginaire, Cannes', commercial: 'Commercial B',
        etape: 'fabrication', devis: { montant: 6900, signe: true, dateSignature: jour(-20) },
        dateBat: jour(-12), dateFabrication: jour(-1), datePose: jour(5),
        matieres: [{ ref: 'Alu 1,5 mm laqué', qte: '3 plaques' }, { ref: 'PMMA 3 mm vert', qte: '1 plaque' }],
        teintes: ['Vert pharmacie RAL 6018'] },
      { numero: '26-0158', client: 'Garage Test', objet: 'Totem double face',
        ville: 'Grasse', adresse: 'ZA du Test, Grasse', commercial: 'Commercial B',
        etape: 'bat', devis: { montant: 9800, signe: true, dateSignature: jour(-6) },
        dateBat: jour(1), dateFabrication: jour(10), datePose: jour(18),
        matieres: [{ ref: 'Dibond 4 mm', qte: '4 plaques' }], teintes: ['Rouge 3020', 'Blanc 9016'] },
      { numero: '26-0161', client: 'Restaurant Exemple', objet: 'Lettres découpées façade',
        ville: 'Nice', adresse: '8 quai Fictif, Nice', commercial: 'Commercial A',
        etape: 'devis', devis: { montant: 2450, signe: false, dateSignature: null },
        dateBat: null, dateFabrication: null, datePose: null, matieres: [], teintes: [] },
      { numero: '26-0163', client: 'Opticien Démo', objet: 'Vitrophanie + caisson',
        ville: 'Menton', adresse: '2 rue Modèle, Menton', commercial: 'Commercial B',
        etape: 'devis', devis: { montant: 1780, signe: false, dateSignature: null },
        dateBat: null, dateFabrication: null, datePose: null, matieres: [], teintes: [] },
      { numero: '26-0139', client: 'Carrefour Market', objet: 'Habillage caisses',
        ville: 'Nice', adresse: 'Bd Gambetta, Nice', commercial: 'Commercial A', chantier: 'carrefour',
        etape: 'pose', devis: { montant: 7400, signe: true, dateSignature: jour(-50) },
        dateBat: jour(-38), dateFabrication: jour(-14), datePose: jour(-2),
        matieres: [{ ref: 'Forex 5 mm', qte: '10 plaques' }], teintes: [] },
      { numero: '26-0120', client: 'Cave Fictive', objet: 'Enseigne bandeau',
        ville: 'Vence', adresse: '1 place Exemple, Vence', commercial: 'Commercial B',
        etape: 'termine', devis: { montant: 4100, signe: true, dateSignature: jour(-70) },
        dateBat: jour(-60), dateFabrication: jour(-45), datePose: jour(-30),
        matieres: [{ ref: 'Dibond 3 mm noir', qte: '2 plaques' }], teintes: ['Or 1036'] }
    ].map(function (d) {
      d.chantier = d.chantier || null;
      d.notes = [];
      d.historique = [{ date: jour(-1), auteur: 'Démo', texte: 'Dossier chargé (données fictives)' }];
      return d;
    });
  }

  function lire() {
    try {
      var brut = localStorage.getItem(CLE);
      if (brut) return JSON.parse(brut);
    } catch (e) { /* stockage indisponible ou corrompu : on repart du seed */ }
    var s = seed();
    ecrire(s);
    return s;
  }

  function ecrire(liste) {
    try { localStorage.setItem(CLE, JSON.stringify(liste)); } catch (e) { /* mode privé : tant pis */ }
  }

  function copie(o) { return o == null ? null : JSON.parse(JSON.stringify(o)); }
  function maintenant() { return new Date().toISOString(); }

  function trouver(liste, numero) {
    for (var i = 0; i < liste.length; i++) if (liste[i].numero === numero) return i;
    return -1;
  }

  window.PMX_DATA = {
    listeDossiers: function () {
      return Promise.resolve(copie(lire()));
    },
    dossier: function (numero) {
      var liste = lire();
      var i = trouver(liste, numero);
      return Promise.resolve(i < 0 ? null : copie(liste[i]));
    },
    majDossier: function (numero, modif, auteur, texteHistorique) {
      var liste = lire();
      var i = trouver(liste, numero);
      if (i < 0) return Promise.reject(new Error('Dossier introuvable : ' + numero));
      Object.keys(modif).forEach(function (k) { liste[i][k] = modif[k]; });
      if (texteHistorique) liste[i].historique.unshift({ date: maintenant(), auteur: auteur, texte: texteHistorique });
      ecrire(liste);
      return Promise.resolve(copie(liste[i]));
    },
    ajouterNote: function (numero, texte, auteur) {
      var liste = lire();
      var i = trouver(liste, numero);
      if (i < 0) return Promise.reject(new Error('Dossier introuvable : ' + numero));
      liste[i].notes.unshift({ date: maintenant(), auteur: auteur, texte: texte });
      ecrire(liste);
      return Promise.resolve(copie(liste[i]));
    },
    reinitialiser: function () {
      ecrire(seed());
      return Promise.resolve();
    }
  };
})();
