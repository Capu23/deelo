// Historial de precios para la app (plan Pro), por producto y por súper, a partir de las fotos semanales de
// data/historial/AAAA-MM-DD.json (precio de lista de cada súper, sin ofertas ni descuentos; una por semana, los lunes).
// Se parte en 100 archivos chicos según los 2 últimos dígitos del código de barras, así la app baja solo el del
// producto que abre:  data/historial/p/NN.json = {fechas: [...], supers: [...], p: {ean: {súper: [precio por fecha]}}}
// (0 = ese día no tenía precio en ese súper). precios.js lo regenera en cada actualización.
// Uso: node scraper/historial-resumen.js
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const MAX = 104; // dos años de semanas

const grupo = e => String(e).slice(-2).padStart(2, '0');

function resumir() {
  const dir = path.join(ROOT, 'data/historial');
  let files = [];
  try { files = fs.readdirSync(dir).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().slice(-MAX); } catch (e) { return 0; }
  if (!files.length) return 0;
  const fechas = files.map(f => f.slice(0, 10));
  const supers = [];
  const p = {};
  files.forEach((f, i) => {
    const h = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const s of h.supers) if (!supers.includes(s)) supers.push(s);
    for (const [e, precios] of Object.entries(h.p)) {
      precios.forEach((v, j) => {
        if (!(v > 0)) return;
        const s = h.supers[j];
        ((p[e] ||= {})[s] ||= Array(files.length).fill(0))[i] = Math.round(v);
      });
    }
  });
  const grupos = {};
  for (const [e, v] of Object.entries(p)) (grupos[grupo(e)] ||= {})[e] = v;
  const out = path.join(dir, 'p');
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  for (const [g, v] of Object.entries(grupos)) fs.writeFileSync(path.join(out, g + '.json'), JSON.stringify({ fechas, supers, p: v }));
  return Object.keys(p).length;
}
module.exports = { resumir };
if (require.main === module) console.log('historial por producto:', resumir(), 'productos');
