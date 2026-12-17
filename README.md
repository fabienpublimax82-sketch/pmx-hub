# pmx-hub — hub de démo Publimax

Démo interne : connexion par profil (direction, commercial, atelier, poseur), liste des dossiers, fiche dossier centrée sur le **numéro de dossier**, qui ouvre les autres applis Publimax sur le bon dossier.

**Données fictives.** Rien n'est envoyé : les changements restent dans le navigateur.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | page unique |
| `js/config.js` | profils, étapes, **liens vers les autres applis** |
| `js/data.js` | **couche données** : le seul fichier à remplacer pour brancher le futur serveur |
| `js/app.js` | écrans |
| `css/style.css` | charte (gris + bleu-vert) |

## Liens entre applis

- Le hub ouvre chaque appli avec `?dossier=26-0142` dans l'adresse. Les applis l'ignorent tant qu'elles n'ont pas été modifiées pour le lire.
- Dans l'autre sens, une appli peut renvoyer vers le hub avec `index.html?dossier=26-0142`.
- La signature de devis n'est pas un site : seul son statut (« devis signé ») apparaît dans la fiche.

## Démos internes (données fictives)

- `signature-demo.html` : parcours de signature de devis simulé (mail → signature → statut dans la fiche). Aucun appel au vrai service.
- `rh-demo.html` : fiches de demande RH (congés, heures sup…) avec des salariés fictifs. Le salarié demande, la direction valide ou refuse (planning mensuel des absences avec chevauchements, fermetures de l'entreprise), la compta traite (export CSV). Ce n'est pas la paie : aucun solde ni compteur. La vraie version (données personnelles) devra tourner sur le serveur de l'entreprise, avec une connexion par personne.

## Appli installable

- Version : `js/version.js` (seul endroit à changer, avec une ligne dans le journal). Le service worker la lit : changer le numéro déclenche la mise à jour.
- Bouton ⓘ (barre du haut) ou lien sous les profils : installer, version et journal, mise à jour, partager, QR code (généré localement par `js/vendor/qrcode.js`, licence MIT), effacer les données du hub.
- Une appli web ne peut pas se désinstaller elle-même : la fenêtre explique comment faire selon l'appareil.
