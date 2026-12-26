// Último paso de la actualización diaria: si algún súper no se pudo leer hoy, termina con error para que la tarea quede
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
if (!avisos.length) { console.log('Los 6 súper se leyeron bien hoy.'); process.exit(0); }
for (const a of avisos) console.log(`::error::${a}`);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Lecturas que fallaron\n${avisos.map(a => '- ' + a).join('\n')}\n`);
process.exit(1);
