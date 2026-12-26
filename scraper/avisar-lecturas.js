// Último paso de la actualización diaria: si algún súper no se pudo leer hoy o falló el historial de precios, termina con error para que la tarea quede
// en rojo y GitHub avise por mail. Los datos ya se publicaron antes, con los precios anteriores de ese súper.
// Uso: node scraper/avisar-lecturas.js
const fs = require('fs');
const path = require('path');
const leer = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', f), 'utf8'));
const NOMBRE = { jumbo: 'Jumbo', disco: 'Disco', vea: 'Vea', carrefour: 'Carrefour', dia: 'Día', cencosud: 'Jumbo, Disco y Vea', cotoVigentes: 'Coto', coto: 'Coto' };
const dm = f => f.split('-').reverse().slice(0, 2).join('/');
const hoy = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10); // día en Argentina
const px = leer('precios.json'), avisos = [];
for (const [s, f] of Object.entries(px.fallas || {})) avisos.push(`${NOMBRE[s]}: no se pudieron leer los precios. Siguen los del ${dm(f)}.`);
const coto = leer('coto-catalogo.json').actualizado;
if (coto < hoy) avisos.push(`Coto: hoy todavía no llegaron precios nuevos. Siguen los del ${dm(coto)}.`);
for (const n of new Set(Object.entries(leer('promos.json').estado || {}).filter(([, v]) => v !== 'ok').map(([k]) => NOMBRE[k] || k)))
  avisos.push(`${n}: no se pudieron leer las promos de bancos. Siguen las anteriores.`);
// Historial de precios: tiene que haber una foto de esta semana (de lunes a hoy), completa y ya cargada para la app.
function revisarHistorial() {
  const dir = path.join(__dirname, '..', 'data/historial');
  const fotos = fs.readdirSync(dir).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort();
  const d = new Date(hoy + 'T12:00:00Z'), lunes = new Date(d - ((d.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
  const ult = (fotos[fotos.length - 1] || '').slice(0, 10);
  if (ult < lunes) return [`falta la foto de esta semana${ult ? ` (la última es del ${dm(ult)})` : ''}`];
  const h = leer(`historial/${ult}.json`), ant = fotos.length > 1 ? leer('historial/' + fotos[fotos.length - 2]) : null, mal = [];
  const cuenta = (x, s) => { const j = x.supers.indexOf(s); return j < 0 ? 0 : Object.values(x.p).filter(v => v[j] > 0).length; };
  for (const s of ['jumbo', 'disco', 'vea', 'carrefour', 'dia', 'coto']) {
    const n = cuenta(h, s), a = ant ? cuenta(ant, s) : 0;
    if (!n || n < a * 0.8) mal.push(`${NOMBRE[s]} tiene ${n} productos y antes ${a}`);
  }
  let saltos = 0;
  if (ant) for (const [e, v] of Object.entries(h.p)) if (ant.p[e]) v.forEach((x, j) => {
    const y = ant.p[e][ant.supers.indexOf(h.supers[j])];
    if (x > 0 && y > 0 && (x > y * 2 || x < y / 2)) saltos++;
  });
  if (saltos > 100) mal.push(`${saltos} precios saltaron a más del doble o menos de la mitad`);
  const partes = fs.readdirSync(path.join(dir, 'p'));
  if (!partes.length || partes.some(f => !leer('historial/p/' + f).fechas.includes(ult))) mal.push('la app no tiene cargada la última foto');
  return mal;
}
let hist; try { hist = revisarHistorial(); } catch (e) { hist = ['no se pudo revisar: ' + e.message]; }
for (const m of hist) avisos.push(`Historial de precios: ${m}.`);
if (!avisos.length) { console.log('Los 6 súper se leyeron bien hoy y el historial está completo.'); process.exit(0); }
for (const a of avisos) console.log(`::error::${a}`);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Lecturas que fallaron\n${avisos.map(a => '- ' + a).join('\n')}\n`);
process.exit(1);
