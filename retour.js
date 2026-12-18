/* pmx-hub · retour.js — pastille « ← Hub » dans les applis ouvertes depuis le hub.
   Chaque appli le charge avec UNE ligne :
     <script src="https://fabienpublimax82-sketch.github.io/pmx-hub/retour.js" defer></script>
   - Le hub ajoute ?from=hub à ses liens ; on le retient pour l'onglet (sessionStorage),
     donc la pastille reste même si on navigue dans l'appli.
   - Ouverte sans passer par le hub : rien ne s'affiche, l'appli est inchangée.
   - Clic : ferme l'onglet/fenêtre si le navigateur l'autorise (on retombe sur le hub),
     sinon ouvre le hub dans cette même fenêtre. */
(function () {
  var HUB = 'https://fabienpublimax82-sketch.github.io/pmx-hub/';
  var CLE = 'pmx-depuis-hub';
  try {
    if (new URLSearchParams(location.search).get('from') === 'hub') sessionStorage.setItem(CLE, '1');
    if (sessionStorage.getItem(CLE) !== '1') return;
  } catch (e) { return; }

  function retour(e) {
    e.preventDefault();
    try { window.close(); } catch (er) { /* pas autorisé */ }
    // si la fenêtre est toujours là, on bascule sur le hub
    setTimeout(function () { location.href = HUB; }, 200);
  }

  function poser() {
    if (document.getElementById('pmx-retour-hub')) return;
    var a = document.createElement('a');
    a.id = 'pmx-retour-hub';
    a.href = HUB;
    a.textContent = '\u2190 Hub';
    a.title = 'Revenir au hub Publimax';
    a.setAttribute('style', [
      'position:fixed', 'left:12px', 'bottom:calc(12px + env(safe-area-inset-bottom, 0px))', 'z-index:2147483000',
      'background:#3c3c3b', 'color:#fff', 'font:600 14px/1 system-ui,-apple-system,Segoe UI,Arial,sans-serif',
      'padding:9px 13px', 'border-radius:99px', 'text-decoration:none', 'opacity:.88',
      'box-shadow:0 3px 12px rgba(0,0,0,.3)', 'border:1px solid rgba(255,255,255,.25)'
    ].join(';'));
    a.addEventListener('mouseenter', function () { a.style.opacity = '1'; });
    a.addEventListener('mouseleave', function () { a.style.opacity = '.88'; });
    a.addEventListener('click', retour);
    document.body.appendChild(a);
  }
  if (document.body) poser(); else document.addEventListener('DOMContentLoaded', poser);
})();
