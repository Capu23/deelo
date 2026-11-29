// Resumen del historial de precios para la app (plan Pro): a partir de las fotos de data/historial/AAAA-MM-DD.json
// arma data/historial-resumen.json con, por producto, el precio de lista promedio entre los súper que lo venden
// en cada fecha (las últimas MAX fechas): sin ofertas ni descuentos, para ver cuánto sube cada producto (inflación).
// Es liviano y la app lo pide solo cuando hace falta.
//   {fechas: ["AAAA-MM-DD", …], p: {ean: [promedio, promedio, …]}}   (0 = ese día no tenía precio)
// precios.js lo llama al final; también se puede correr solo: node scraper/historial-resumen.js
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const MAX = 26; // ~3 meses con dos actualizaciones por semana

function resumir() {
  const dir = path.join(ROOT, 'data/historial');
  let files = [];
  try { files = fs.readdirSync(dir).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort(); } catch (e) { return 0; }
  files = files.slice(-MAX);
  const fechas = files.map(f => f.slice(0, 10));
  const p = {};
  files.forEach((f, i) => {
    const h = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const [e, precios] of Object.entries(h.p)) {
      const v = precios.filter(x => x > 0);
      if (!v.length) continue;
      (p[e] ||= Array(files.length).fill(0))[i] = Math.round(v.reduce((a, b) => a + b, 0) / v.length);
    }
  });
  for (const e of Object.keys(p)) if (p[e].filter(Boolean).length < 1) delete p[e];
  fs.writeFileSync(path.join(ROOT, 'data/historial-resumen.json'), JSON.stringify({ fechas, p }));
  return Object.keys(p).length;
}
module.exports = { resumir };
if (require.main === module) console.log('historial-resumen:', resumir(), 'productos');
