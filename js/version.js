/* pmx-hub · version.js — LE SEUL endroit où changer la version.
   Lu par la page (affichage, journal) ET par le service worker (sw.js),
   donc changer ce numéro déclenche la mise à jour de l'appli installée. */
var PMX_VERSION = 'h30';
var PMX_JOURNAL = [
  { v: 'h30', date: '18/12/2026', texte: 'Bouton Laser LS1309 dans les applis en service.' },
  { v: 'h29', date: '18/12/2026', texte: 'Pastille « ← Hub » dans les applis ouvertes depuis le hub (retour.js, liens ?from=hub).' },
  { v: 'h28', date: '18/12/2026', texte: 'Palette méca renommée Méca numérique.' },
  { v: 'h27', date: '18/12/2026', texte: 'Bouton Planning pose (à l\'étude) : le planning des poses lu dans le tableur, en lecture seule.' },
  { v: 'h26', date: '18/12/2026', texte: 'Stock acier alu passé dans les applis en service.' },
  { v: 'h25', date: '18/12/2026', texte: 'Bouton Stock acier alu (à l\'étude) : profilés acier et alu en barres de 6 m.' },
  { v: 'h24', date: '17/12/2026', texte: 'RH direction : onglets Absences et Heures sup, liste des salariés avec pastilles, Tout valider, récap du mois.' },
  { v: 'h23', date: '17/12/2026', texte: 'RH salarié : calendrier de toutes ses demandes (congés, heures sup), clic sur un jour = remplit les dates.' },
  { v: 'h22', date: '17/12/2026', texte: 'RH direction : pleine largeur, demandes compactes à gauche, planning avec légende à droite, clic = surligne au planning.' },
  { v: 'h21', date: '17/12/2026', texte: 'RH : heures sup bien visibles (bouton dédié, affichées au planning), liste « Déjà décidées » retirée.' },
  { v: 'h20', date: '17/12/2026', texte: 'RH : planning des absences (chevauchements), fermetures de l\'entreprise, export CSV pour la compta.' },
  { v: 'h19', date: '17/12/2026', texte: 'RH simplifiée : fiche de demande, la direction valide, la compta traite. Plus de soldes.' },
  { v: 'h18', date: '17/12/2026', texte: 'Palette méca passée dans les applis en service.' },
  { v: 'h17', date: '17/12/2026', texte: 'Bouton Palette méca (à l\'étude) : couleurs d\'usinage TypeEdit.' },
  { v: 'h16', date: '17/12/2026', texte: 'Bouton ⟳ Actualiser : prend la dernière version sans fermer l\'appli.' },
  { v: 'h15', date: '17/12/2026', texte: 'Accueil : applis à l\'étude séparées des applis en service.' },
  { v: 'h14', date: '17/12/2026', texte: 'Atelier, Suivi de prod et Catalogue enseignes en pointillés (pas encore aboutis).' },
  { v: 'h13', date: '16/12/2026', texte: 'Bouton Suivi de prod (démo) : dossiers par poste, retards, opérateurs.' },
  { v: 'h12', date: '16/12/2026', texte: 'Bouton Atelier (démo) : fiches de process et photos par dossier.' },
  { v: 'h11', date: '16/12/2026', texte: 'Identifiant d\'appli propre au hub (ne se confond plus avec Teintes).' },
  { v: 'h10', date: '16/12/2026', texte: 'Bouton Catalogue enseignes (démo) sur l\'accueil.' },
  { v: 'h9', date: '16/12/2026', texte: 'Appli installable : installer, version, mise à jour, partage, QR code, effacer les données.' },
  { v: 'h8', date: '16/12/2026', texte: 'Bouton Scripts Corel (démo) sur l\'accueil.' },
  { v: 'h7', date: '16/12/2026', texte: 'Démo RH : congés et heures sup.' },
  { v: 'h6', date: '16/12/2026', texte: 'Démo signature de devis.' },
  { v: 'h5', date: '16/12/2026', texte: 'Un seul bouton Pilote.' },
  { v: 'h4', date: '16/12/2026', texte: 'Boutons des applis sur l\'accueil.' },
  { v: 'h1', date: '16/12/2026', texte: 'Première version : profils, dossiers, fiche dossier.' }
];
