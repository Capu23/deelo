// Aviso de cookies de las estadísticas (Google Analytics), en la app, las páginas para Google y el aviso legal.
// Se avisa una vez y se puede rechazar. Lo elegido queda en este navegador ('deelo-cookies': 'si' o 'no') y se
// cambia desde el aviso legal. Google Analytics se carga recién cuando la
// persona acepta (evento 'deelo:cookies'); GoatCounter, sin cookies, cuenta las visitas igual.
(() => {
  const KEY = 'deelo-cookies', GA = 'G-K91SZSCVKH';
  const leer = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const guardar = v => {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    window['ga-disable-' + GA] = v === 'no';
    if (v === 'no') document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^_ga/.test(n)).forEach(n => {
      for (const d of ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')]) document.cookie = n + '=; Max-Age=0; path=/' + d;
    });
    pintarEstado();
    window.dispatchEvent(new Event('deelo:cookies'));
  };
  function pintarEstado() {
    const e = document.getElementById('cookiesEstado'); if (!e) return;
    const v = leer();
    e.textContent = v === 'no' ? 'Hoy están rechazadas en este navegador.' : v === 'si' ? 'Hoy están permitidas en este navegador.' : 'Todavía no elegiste: no se usan hasta que las permitas.';
    document.querySelectorAll('[data-cookies]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cookies === v)));
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-cookies]'); if (!b) return;
    guardar(b.dataset.cookies); const a = document.getElementById('avisoCookies'); if (a) a.remove();
  });
  pintarEstado();
  if (leer() || document.getElementById('cookiesEstado')) return;
  const st = document.createElement('style');
  st.textContent = `#avisoCookies{position:fixed;z-index:60;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));max-width:520px;margin:0 auto;box-sizing:border-box;background:#1b2440;color:#fff;border-radius:16px;padding:14px 16px;font:14px/1.45 Poppins,system-ui,sans-serif;display:flex;flex-direction:column;gap:12px;box-shadow:0 10px 30px rgba(20,26,46,.25)}
#avisoCookies p{margin:0}#avisoCookies a{color:#8fe3bb}#avisoCookies div{display:flex;gap:8px}#avisoCookies button{flex:1;font:600 14px Poppins,system-ui,sans-serif;min-height:40px;border-radius:999px;border:1px solid #fff;background:none;color:#fff;cursor:pointer}#avisoCookies button:focus-visible{outline:3px solid #8fe3bb;outline-offset:2px}
body.conHola #avisoCookies,body.conTour #avisoCookies{display:none}
@media(max-width:899px){body:not(.conHola) .bottomNav~#avisoCookies{bottom:calc(84px + env(safe-area-inset-bottom,0px))}}`;
  const a = document.createElement('section');
  a.id = 'avisoCookies'; a.setAttribute('aria-label', 'Aviso de cookies');
  a.innerHTML = '<p>Usamos cookies solo para saber cómo se usa deelo y mejorarlo. Nada de publicidad. <a href="/acerca.html#privacidad">Cómo usamos las cookies</a></p><div><button type="button" data-cookies="no">No, gracias</button><button type="button" data-cookies="si">Está bien</button></div>';
  document.head.appendChild(st); document.body.appendChild(a);
})();
