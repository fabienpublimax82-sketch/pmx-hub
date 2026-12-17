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
     PMX_DATA.reinitialiser()            -> remet les données fictives (dossiers + RH)
     RH (démo) : PMX_DATA.rh(), rhDemander(d), rhDecider(id, statut, auteur, commentaire),
                 rhTraiter(id, auteur)   (circuit salarié → direction → compta),
                 rhAjouterFermeture({du, au, libelle}), rhSupprimerFermeture(id)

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
      try { localStorage.removeItem(CLE_RH); localStorage.removeItem('pmx-hub-rh-v1'); localStorage.removeItem('pmx-hub-rh-v2'); localStorage.removeItem('pmx-hub-rh-v3'); } catch (e) { /* rien */ }
      return Promise.resolve();
    },

    /* ---------- RH (démo) : fiches de demande ---------- */
    rh: function () {
      return Promise.resolve(copie(lireRh()));
    },
    rhDemander: function (demande) {
      var rh = lireRh();
      demande.id = 'D' + Date.now();
      demande.statut = 'attente';
      demande.creeLe = maintenant();
      rh.demandes.unshift(demande);
      ecrireRh(rh);
      return Promise.resolve(copie(demande));
    },
    rhDecider: function (id, statut, auteur, commentaire) {
      var rh = lireRh();
      var d = rh.demandes.filter(function (x) { return x.id === id; })[0];
      if (!d) return Promise.reject(new Error('Demande introuvable'));
      if (d.statut !== 'attente') return Promise.reject(new Error('Demande déjà décidée'));
      d.statut = statut; d.decidePar = auteur; d.decideLe = maintenant();
      if (commentaire) d.commentaire = commentaire;
      ecrireRh(rh);
      return Promise.resolve(copie(d));
    },
    rhAjouterFermeture: function (f) {
      var rh = lireRh();
      f.id = 'F' + Date.now();
      rh.fermetures.push(f);
      rh.fermetures.sort(function (a, b) { return a.du.localeCompare(b.du); });
      ecrireRh(rh);
      return Promise.resolve(copie(f));
    },
    rhSupprimerFermeture: function (id) {
      var rh = lireRh();
      rh.fermetures = rh.fermetures.filter(function (x) { return x.id !== id; });
      ecrireRh(rh);
      return Promise.resolve();
    },
    rhTraiter: function (id, auteur) {
      var rh = lireRh();
      var d = rh.demandes.filter(function (x) { return x.id === id; })[0];
      if (!d) return Promise.reject(new Error('Demande introuvable'));
      if (d.statut !== 'validee') return Promise.reject(new Error('Seule une demande validée se traite'));
      d.statut = 'traitee'; d.traitePar = auteur; d.traiteLe = maintenant();
      ecrireRh(rh);
      return Promise.resolve(copie(d));
    }
  };

  /* ---------- données RH fictives ----------
     Simple circuit de demande, PAS de paie : aucun solde, aucun compteur.
     salaries : { id, nom, poste }   (aucun vrai prénom : repo public)
     demandes : { id, salarie, type: CP|RTT|SANS_SOLDE|HS|RECUP|AUTRE,
                  du, au, jours (info)  ou  date, heures (heures sup),
                  motif, statut: attente|validee|refusee|traitee,
                  creeLe, decidePar, decideLe, commentaire, traitePar, traiteLe }
     fermetures : { id, du, au, libelle }   (fermetures de l'entreprise, saisies par la direction) */
  var CLE_RH = 'pmx-hub-rh-v4';

  // Comme jour(), mais repoussé au lundi si ça tombe un week-end
  function jourOuvre(decalage) {
    var d = new Date(jour(decalage) + 'T12:00:00');
    while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }

  function seedRh() {
    return {
      salaries: [
        { id: 's1', nom: 'Poseur 1',     poste: 'Pose' },
        { id: 's2', nom: 'Poseur 2',     poste: 'Pose' },
        { id: 's3', nom: 'Atelier 1',    poste: 'Atelier' },
        { id: 's4', nom: 'Atelier 2',    poste: 'Atelier' },
        { id: 's5', nom: 'Graphiste',    poste: 'Studio' },
        { id: 's6', nom: 'Commercial 1', poste: 'Commercial' }
      ],
      demandes: [
        { id: 'D1', salarie: 's1', type: 'CP', du: jour(20), au: jour(24), motif: 'Vacances', statut: 'attente', creeLe: jour(-2) },
        { id: 'D2', salarie: 's2', type: 'HS', date: jourOuvre(-3), heures: 2.5, motif: 'Pose Carrefour, fin de chantier', statut: 'attente', creeLe: jour(-2) },
        { id: 'D3', salarie: 's4', type: 'RTT', du: jourOuvre(6), au: jourOuvre(6), motif: '', statut: 'attente', creeLe: jour(-1) },
        { id: 'D4', salarie: 's1', type: 'HS', date: jourOuvre(-3), heures: 2.5, motif: 'Pose Carrefour, fin de chantier', statut: 'validee', creeLe: jour(-3), decidePar: 'Direction', decideLe: jour(-2) },
        { id: 'D5', salarie: 's3', type: 'AUTRE', du: jourOuvre(4), au: jourOuvre(4), motif: 'Enfant malade (prévu RDV)', statut: 'validee', creeLe: jour(-4), decidePar: 'Direction', decideLe: jour(-3) },
        { id: 'D6', salarie: 's6', type: 'CP', du: jour(3), au: jour(4), motif: 'Salon', statut: 'refusee', creeLe: jour(-5), decidePar: 'Direction', decideLe: jour(-4), commentaire: 'Salon Carrefour ce jour-là, on en reparle.' },
        { id: 'D7', salarie: 's2', type: 'CP', du: jour(-12), au: jour(-10), motif: '', statut: 'traitee', creeLe: jour(-40), decidePar: 'Direction', decideLe: jour(-39), traitePar: 'Comptabilité', traiteLe: jour(-8) },
        { id: 'D8', salarie: 's5', type: 'CP', du: jour(22), au: jour(28), motif: 'Ski', statut: 'attente', creeLe: jour(-1) },
        { id: 'D10', salarie: 's2', type: 'HS', date: jourOuvre(-1), heures: 3, motif: 'Dépose enseigne, retour tardif', statut: 'attente', creeLe: jour(0) },
        { id: 'D11', salarie: 's3', type: 'HS', date: jourOuvre(-8), heures: 1.5, motif: 'Urgence enseigne pharmacie', statut: 'validee', creeLe: jour(-8), decidePar: 'Direction', decideLe: jour(-7) },
        { id: 'D9', salarie: 's3', type: 'RECUP', du: jourOuvre(23), au: jourOuvre(23), motif: '', statut: 'validee', creeLe: jour(-6), decidePar: 'Direction', decideLe: jour(-5) }
      ],
      fermetures: [
        { id: 'F1', du: jour(8), au: jour(15), libelle: 'Fermeture de fin d\'année' }
      ]
    };
  }
  // Jours ouvrés (lundi à vendredi), pour que les demandes fictives restent cohérentes quel que soit le jour
  function ouvres(du, au) {
    var d = new Date(du + 'T12:00:00'), f = new Date(au + 'T12:00:00'), n = 0;
    while (d <= f) { var j = d.getDay(); if (j !== 0 && j !== 6) n++; d.setDate(d.getDate() + 1); }
    return n;
  }
  function lireRh() {
    try {
      var brut = localStorage.getItem(CLE_RH);
      if (brut) { var r = JSON.parse(brut); if (!r.fermetures) r.fermetures = []; return r; }
    } catch (e) { /* on repart du seed */ }
    var s = seedRh();
    s.demandes.forEach(function (d) { if (d.du) d.jours = ouvres(d.du, d.au) || 1; });
    ecrireRh(s);
    return s;
  }
  function ecrireRh(rh) {
    try { localStorage.setItem(CLE_RH, JSON.stringify(rh)); } catch (e) { /* mode privé */ }
  }
})();
