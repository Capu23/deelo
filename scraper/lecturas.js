// Detecta si la web de algún súper no se pudo leer (o vino muy incompleta) comparando el catálogo recién recorrido
// con los precios que ya estaban publicados. Con eso, precios.js conserva los precios anteriores de ese súper y
// avisar-lecturas.js marca la tarea en rojo para que GitHub avise por mail.
// Uso: node scraper/lecturas.js   → termina con error si falló alguno (la lista de productos no se renueva ese día)
const fs = require('fs');
const path = require('path');
const { SUPERS } = require('./vtex');
const ROOT = path.join(__dirname, '..');
const MINIMO = 0.6; // si aparece menos del 60% de los productos que el súper tenía antes, la lectura no sirve

function leerFallas() {
  let crudo, px;
  try {
    crudo = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/catalogo-crudo.json'), 'utf8')).supers;
    px = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/precios.json'), 'utf8'));
  } catch (e) { return { fallidos: [], previos: {} }; }
  const fallidos = [], previos = {};
  for (const s of Object.keys(SUPERS)) {
    const antes = px.productos.filter(p => p.p[s] && !String(p.e).startsWith('fv-'));
    const hay = antes.filter(p => crudo[s] && crudo[s][p.e] && crudo[s][p.e].precio).length;
    if (!antes.length || hay >= antes.length * MINIMO) continue;
    fallidos.push(s);
    previos[s] = {};
    for (const p of antes) {
      const v = p.p[s].slice();
      if (v[3] === 1) v[3] = Object.values(p.p).map(x => x[3]).find(x => typeof x === 'string'); // ver precios-compacto.js
      previos[s][p.e] = v;
    }
  }
  // desde: de qué fecha son los precios que se conservan (si ya venía fallando, la fecha original)
  const desde = Object.fromEntries(fallidos.map(s => [s, (px.fallas && px.fallas[s]) || px.actualizado]));
  return { fallidos, previos, desde };
}
module.exports = { leerFallas };

if (require.main === module) {
  const { fallidos } = leerFallas();
  if (fallidos.length) { console.log('No se pudo leer bien:', fallidos.join(', ')); process.exit(1); }
  console.log('Lecturas completas.');
}
