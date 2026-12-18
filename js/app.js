/* =====================================================================
   pmx-hub · app.js — écrans (connexion, liste, fiche dossier)
   Ne parle qu'à PMX_DATA (données) et PMX_CONFIG (profils, applis).
   ===================================================================== */
(function () {
  'use strict';

  var C = window.PMX_CONFIG;
  var D = window.PMX_DATA;
  var app = document.getElementById('app');
  var CLE_PROFIL = 'pmx-hub-profil';
  var etat = { voirTout: false, recherche: '' };

  /* ---------- utilitaires ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function aujourdhui() { return new Date().toISOString().slice(0, 10); }
  function dansJours(iso) {
    if (!iso) return null;
    var a = new Date(aujourdhui() + 'T12:00:00'), b = new Date(iso.slice(0, 10) + 'T12:00:00');
    return Math.round((b - a) / 86400000);
  }
  function dateFr(iso) {
    if (!iso) return '—';
    var p = iso.slice(0, 10).split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }
  function dateHeureFr(iso) {
    if (!iso) return '';
    if (iso.length <= 10) return dateFr(iso);
    var d = new Date(iso);
    return dateFr(iso) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function euros(n) { return n == null ? '—' : n.toLocaleString('fr-FR') + ' €'; }
  function etapeIndex(id) { for (var i = 0; i < C.ETAPES.length; i++) if (C.ETAPES[i].id === id) return i; return -1; }
  function etapeNom(id) { var i = etapeIndex(id); return i < 0 ? id : C.ETAPES[i].nom; }
  function profilCourant() {
    var id = sessionStorage.getItem(CLE_PROFIL);
    return C.PROFILS.filter(function (p) { return p.id === id; })[0] || null;
  }

  // Retard : une échéance est passée alors que l'étape correspondante n'est pas finie.
  function alerte(d) {
    var i = etapeIndex(d.etape);
    if (d.etape === 'termine') return null;
    if (d.datePose && dansJours(d.datePose) < 0 && i <= etapeIndex('pose')) return 'Pose en retard';
    if (d.dateFabrication && dansJours(d.dateFabrication) < 0 && i <= etapeIndex('fabrication')) return 'Fabrication en retard';
    if (d.dateBat && dansJours(d.dateBat) < 0 && i <= etapeIndex('bat')) return 'BAT en retard';
    return null;
  }
  function prochaineEcheance(d) {
    var e = { devis: null, bat: d.dateBat, fabrication: d.dateFabrication, pose: d.datePose }[d.etape];
    if (!e) return '';
    var j = dansJours(e);
    if (j === 0) return "aujourd'hui";
    if (j === 1) return 'demain';
    return j > 0 ? 'dans ' + j + ' j' : 'depuis ' + (-j) + ' j';
  }

  /* ---------- en-tête ---------- */
  function entete(profil, retour) {
    return '<header class="barre">' +
      (retour ? '<a class="retour" href="#/dossiers" aria-label="Retour à la liste">‹</a>' : '') +
      '<img class="logo" src="img/logo-blanc.png" alt="Publimax">' +
      '<span class="demo">Démo · données fictives</span>' +
      (profil ? '<button class="profil" data-action="deconnexion" title="Changer de profil">' + esc(profil.nom) + ' ⇄</button>' : '') +
      '<button class="btn-appli" data-actualiser title="Actualiser (dernière version)" aria-label="Actualiser">⟳</button>' +
      '<button class="btn-appli" data-appli title="Installer, version, partager">ⓘ</button>' +
      '</header>';
  }

  /* ---------- écran 1 : connexion ---------- */
  function ecranConnexion() {
    app.innerHTML =
      '<main class="connexion">' +
      '<button class="btn-actualiser" data-actualiser title="Actualiser (dernière version)">⟳ Actualiser</button>' +
      '<img class="logo-grand" src="img/logo.png" alt="Publimax, enseignes et publicité">' +
      '<h1>Qui es-tu ?</h1>' +
      '<div class="profils">' +
      C.PROFILS.map(function (p) {
        return '<button class="carte-profil" data-profil="' + esc(p.id) + '">' +
          '<strong>' + esc(p.nom) + '</strong><span>' + esc(p.sousTitre) + '</span></button>';
      }).join('') +
      '</div>' +
      '<h2 class="titre-applis">Ouvrir une appli</h2>' +
      '<div class="applis accueil">' + C.APPLIS.filter(function (x) { return !aLEtude(x); }).map(boutonAccueil).join('') + '</div>' +
      '<h2 class="titre-applis etude">À l\'étude</h2>' +
      '<p class="petit sous-etude">Maquettes et démos, pas encore en service.</p>' +
      '<div class="applis accueil">' + C.APPLIS.filter(aLEtude).map(boutonAccueil).join('') + '</div>' +
      '<p><button class="lien-appli" data-appli>Installer l\'appli · Partager · QR code · Version ' + esc(window.PMX_VERSION || '') + '</button></p>' +
      '<p class="petit">Démo interne. Pas de mot de passe, rien n\'est envoyé : tout reste dans ce navigateur.</p>' +
      '</main>';
  }

  // Appli « à l'étude » (pas encore en service) : démo interne ou enCours dans config.js
  function aLEtude(x) { return !!(x.memeOnglet || x.enCours); }
  function boutonAccueil(x) {
    return '<a class="appli' + (aLEtude(x) ? ' demo-appli' : '') + '"' + cible(x) + ' href="' + esc(C.lienAccueil(x)) + '">' +
      '<strong>' + esc(x.nom) + '</strong><span>' + esc(x.desc) + '</span></a>';
  }

  /* ---------- écran 2 : liste des dossiers ---------- */
  function ecranListe(profil) {
    D.listeDossiers().then(function (liste) {
      var etapesVues = C.VUE_PAR_PROFIL[profil.id];
      var filtrable = !!etapesVues;
      var q = etat.recherche.trim().toLowerCase();

      var visibles = liste.filter(function (d) {
        if (filtrable && !etat.voirTout && etapesVues.indexOf(d.etape) < 0) return false;
        if (!q) return true;
        return (d.numero + ' ' + d.client + ' ' + d.objet + ' ' + d.ville).toLowerCase().indexOf(q) >= 0;
      }).sort(function (a, b) {
        // retards d'abord, puis par échéance la plus proche
        var ra = alerte(a) ? 0 : 1, rb = alerte(b) ? 0 : 1;
        if (ra !== rb) return ra - rb;
        return etapeIndex(a.etape) - etapeIndex(b.etape) || a.numero.localeCompare(b.numero);
      });

      var html = entete(profil, false) + '<main class="page">';

      if (profil.id === 'direction') html += indicateurs(liste);

      html += '<div class="outils">' +
        '<input type="search" id="recherche" placeholder="N° de dossier, client, ville…" value="' + esc(etat.recherche) + '" autocomplete="off">' +
        (filtrable
          ? '<div class="bascule"><button data-action="vue" data-tout="0" class="' + (etat.voirTout ? '' : 'actif') + '">Ma vue</button>' +
            '<button data-action="vue" data-tout="1" class="' + (etat.voirTout ? 'actif' : '') + '">Tous</button></div>'
          : '') +
        '</div>';

      html += '<ul class="liste">' + (visibles.length ? visibles.map(ligneDossier).join('') :
        '<li class="vide">Aucun dossier ici.</li>') + '</ul>';

      if (profil.id === 'direction') {
        html += '<p class="petit centre"><button class="lien" data-action="reinit">Remettre les données de démo à zéro</button></p>';
      }
      html += '</main>';
      app.innerHTML = html;

      var champ = document.getElementById('recherche');
      champ.addEventListener('input', function () {
        etat.recherche = champ.value;
        var pos = champ.selectionStart;
        ecranListe(profil);
        setTimeout(function () {
          var c = document.getElementById('recherche');
          if (c) { c.focus(); c.setSelectionRange(pos, pos); }
        }, 0);
      });
    });
  }

  function indicateurs(liste) {
    var enCours = liste.filter(function (d) { return d.etape !== 'termine'; });
    var aSigner = liste.filter(function (d) { return d.etape === 'devis' && !d.devis.signe; });
    var retards = enCours.filter(alerte);
    var poses = enCours.filter(function (d) { var j = dansJours(d.datePose); return j !== null && j >= 0 && j <= 7; });
    function tuile(n, t, cls) { return '<div class="tuile ' + (cls || '') + '"><b>' + n + '</b><span>' + t + '</span></div>'; }
    return '<section class="tuiles">' +
      tuile(enCours.length, 'dossiers en cours') +
      tuile(aSigner.length, 'devis à signer') +
      tuile(retards.length, 'en retard', retards.length ? 'rouge' : '') +
      tuile(poses.length, 'poses sous 7 jours') +
      '</section>';
  }

  function ligneDossier(d) {
    var a = alerte(d);
    return '<li><a class="ligne' + (a ? ' en-retard' : '') + '" href="#/dossier/' + encodeURIComponent(d.numero) + '">' +
      '<span class="num">' + esc(d.numero) + '</span>' +
      '<span class="infos"><strong>' + esc(d.client) + '</strong><span>' + esc(d.objet) + ' · ' + esc(d.ville) + '</span></span>' +
      '<span class="etat"><span class="pastille e-' + esc(d.etape) + '">' + esc(etapeNom(d.etape)) + '</span>' +
      (a ? '<span class="alerte">' + esc(a) + '</span>' : '<span class="echeance">' + esc(prochaineEcheance(d)) + '</span>') +
      '</span></a></li>';
  }

  /* ---------- écran 3 : fiche dossier ---------- */
  function actionsPour(profil, d) {
    var r = [];
    if (profil.id === 'commercial' || profil.id === 'direction') {
      if (d.etape === 'devis' && !d.devis.signe) r.push({ id: 'signer', nom: 'Marquer le devis signé' });
      if (d.etape === 'devis' && d.devis.signe) r.push({ id: 'suivante', nom: 'Envoyer en BAT' });
      if (d.etape === 'bat') r.push({ id: 'suivante', nom: 'BAT validé → fabrication' });
    }
    if ((profil.id === 'atelier' || profil.id === 'direction') && d.etape === 'fabrication') {
      r.push({ id: 'suivante', nom: 'Fabrication terminée' });
    }
    if ((profil.id === 'poseur' || profil.id === 'direction') && d.etape === 'pose') {
      r.push({ id: 'suivante', nom: 'Pose terminée' });
    }
    return r;
  }

  function ecranFiche(profil, numero) {
    D.dossier(numero).then(function (d) {
      if (!d) {
        app.innerHTML = entete(profil, true) + '<main class="page"><p class="vide">Dossier ' + esc(numero) +
          ' introuvable. <a href="#/dossiers">Retour à la liste</a></p></main>';
        return;
      }
      var a = alerte(d);
      var iEtape = etapeIndex(d.etape);
      var applis = C.APPLIS.filter(function (x) {
        return x.roles.indexOf(profil.id) >= 0 && (!x.chantier || x.chantier === d.chantier) &&
          (!x.etape || (x.etape === d.etape && !d.devis.signe));
      });
      var actions = actionsPour(profil, d);

      var html = entete(profil, true) + '<main class="page fiche">';

      html += '<section class="tete">' +
        '<div class="gros-num">' + esc(d.numero) + '</div>' +
        '<h1>' + esc(d.client) + '</h1>' +
        '<p class="objet">' + esc(d.objet) + '</p>' +
        (a ? '<p class="alerte grande">' + esc(a) + '</p>' : '') +
        '</section>';

      html += '<ol class="etapes">' + C.ETAPES.map(function (e, i) {
        return '<li class="' + (i < iEtape ? 'fait' : i === iEtape ? 'encours' : '') + '">' + esc(e.nom) + '</li>';
      }).join('') + '</ol>';

      if (actions.length) {
        html += '<div class="actions">' + actions.map(function (x) {
          return '<button class="bouton" data-action="' + esc(x.id) + '">' + esc(x.nom) + '</button>';
        }).join('') + '</div>';
      }

      if (applis.length) {
        html += '<section class="bloc"><h2>Ouvrir dans</h2><div class="applis">' + applis.map(function (x) {
          return '<a class="appli' + ((x.memeOnglet || x.enCours) ? ' demo-appli' : '') + '"' + cible(x) + ' href="' + esc(C.lienAppli(x, d.numero)) + '">' +
            '<strong>' + esc(x.nom) + '</strong><span>' + esc(x.desc) + '</span></a>';
        }).join('') + '</div></section>';
      }

      html += '<section class="bloc grille">' +
        champ('Devis', euros(d.devis.montant) + ' · ' + (d.devis.signe
          ? '<span class="ok">signé le ' + esc(dateFr(d.devis.dateSignature)) + '</span>' +
            (d.devis.signataire ? '<br><small>par ' + esc(d.devis.signataire) + '</small>' : '') +
            (d.devis.signaturePng ? '<br><img class="signature-img" alt="Signature du client" src="' + esc(d.devis.signaturePng) + '">' : '')
          : '<span class="attente">en attente de signature</span>')) +
        champ('Commercial', esc(d.commercial)) +
        champ('Adresse', esc(d.adresse)) +
        champ('BAT', esc(dateFr(d.dateBat))) +
        champ('Fabrication', esc(dateFr(d.dateFabrication))) +
        champ('Pose', esc(dateFr(d.datePose))) +
        '</section>';

      if (profil.id !== 'commercial' && (d.matieres.length || d.teintes.length)) {
        html += '<section class="bloc"><h2>Atelier</h2>' +
          (d.matieres.length ? '<ul class="puces">' + d.matieres.map(function (m) {
            return '<li>' + esc(m.ref) + ' <em>' + esc(m.qte) + '</em></li>';
          }).join('') + '</ul>' : '') +
          (d.teintes.length ? '<p class="teintes">' + d.teintes.map(function (t) {
            return '<span class="teinte">' + esc(t) + '</span>';
          }).join('') + '</p>' : '') +
          '</section>';
      }

      html += '<section class="bloc"><h2>Notes</h2>' +
        '<form class="note" data-action="note"><input name="texte" placeholder="Ajouter une note…" autocomplete="off" required>' +
        '<button class="bouton petit">Ajouter</button></form>' +
        (d.notes.length ? '<ul class="journal">' + d.notes.map(entreeJournal).join('') + '</ul>' : '') +
        '</section>';

      html += '<section class="bloc"><h2>Historique</h2><ul class="journal">' +
        d.historique.map(entreeJournal).join('') + '</ul></section>';

      html += '</main>';
      app.innerHTML = html;
      app.dataset.numero = d.numero;
    });
  }

  function cible(x) { return x.memeOnglet ? '' : ' target="_blank" rel="noopener"'; }

  function champ(titre, valeurHtml) {
    return '<div class="champ"><span>' + esc(titre) + '</span><div>' + valeurHtml + '</div></div>';
  }
  function entreeJournal(e) {
    return '<li><span class="quand">' + esc(dateHeureFr(e.date)) + ' · ' + esc(e.auteur) + '</span>' + esc(e.texte) + '</li>';
  }

  /* ---------- actions ---------- */
  function agir(action, el) {
    var profil = profilCourant();
    var numero = app.dataset.numero;
    if (action === 'deconnexion') { sessionStorage.removeItem(CLE_PROFIL); location.hash = '#/'; route(); return; }
    if (action === 'vue') { etat.voirTout = el.getAttribute('data-tout') === '1'; route(); return; }
    if (action === 'reinit') {
      if (confirm('Remettre toutes les données de démo à zéro ? Les notes et changements faits ici seront perdus.')) {
        D.reinitialiser().then(route);
      }
      return;
    }
    if (!profil || !numero) return;
    D.dossier(numero).then(function (d) {
      if (action === 'signer') {
        var devis = d.devis; devis.signe = true; devis.dateSignature = aujourdhui();
        return D.majDossier(numero, { devis: devis }, profil.nom, 'Devis marqué signé');
      }
      if (action === 'suivante') {
        var suivante = C.ETAPES[etapeIndex(d.etape) + 1];
        if (!suivante) return;
        return D.majDossier(numero, { etape: suivante.id }, profil.nom,
          etapeNom(d.etape) + ' → ' + suivante.nom);
      }
    }).then(route);
  }

  app.addEventListener('click', function (ev) {
    var p = ev.target.closest('[data-profil]');
    if (p) { sessionStorage.setItem(CLE_PROFIL, p.getAttribute('data-profil')); etat.voirTout = false;
      // si on arrivait sur un dossier précis (lien entrant), on y reste
      if (!/^#\/dossier\//.test(location.hash)) location.hash = '#/dossiers';
      route(); return; }
    var a = ev.target.closest('button[data-action]');
    if (a) agir(a.getAttribute('data-action'), a);
  });
  app.addEventListener('submit', function (ev) {
    var f = ev.target.closest('form[data-action="note"]');
    if (!f) return;
    ev.preventDefault();
    var texte = f.texte.value.trim();
    var profil = profilCourant();
    if (!texte || !profil) return;
    D.ajouterNote(app.dataset.numero, texte, profil.nom).then(route);
  });

  /* ---------- routage ---------- */
  function route() {
    // Lien entrant depuis une autre appli : index.html?dossier=26-0142
    var params = new URLSearchParams(location.search);
    var entrant = params.get('dossier');
    if (entrant) {
      history.replaceState(null, '', location.pathname + '#/dossier/' + encodeURIComponent(entrant));
    }

    var profil = profilCourant();
    var h = location.hash || '#/';
    delete app.dataset.numero;
    if (!profil) { ecranConnexion(); return; }
    var m = h.match(/^#\/dossier\/(.+)$/);
    if (m) { ecranFiche(profil, decodeURIComponent(m[1])); window.scrollTo(0, 0); return; }
    ecranListe(profil);
  }

  /* ---------- accès discret : coffre des scripts Corel ----------
     Appui long (1 s) sur le logo = ouvre le coffre GitHub PRIVÉ.
     Ce n'est PAS une protection (le hub est public) : la vraie serrure
     est la connexion GitHub, le dépôt est invisible sans le compte de Fabien. */
  var COFFRE = 'https://github.com/fabienpublimax82-sketch/pmx-corel-coffre/blob/main/CATALOGUE.md';
  var minuteurLogo = null;
  function finAppui() { clearTimeout(minuteurLogo); minuteurLogo = null; }
  app.addEventListener('pointerdown', function (ev) {
    if (!ev.target.closest('.logo, .logo-grand')) return;
    finAppui();
    minuteurLogo = setTimeout(function () {
      minuteurLogo = null;
      if (navigator.vibrate) navigator.vibrate(30);
      window.open(COFFRE, '_blank', 'noopener');
    }, 1000);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { app.addEventListener(t, finAppui, true); });
  app.addEventListener('contextmenu', function (ev) { if (ev.target.closest('.logo, .logo-grand')) ev.preventDefault(); });

  window.addEventListener('hashchange', route);
  route();
})();
