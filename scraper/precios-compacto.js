// Achica data/precios.json para que la app lo baje más rápido, sin perder datos:
//  - Foto: de las tiendas VTEX se guarda solo el número de imagen con una letra del sitio ("j:427642"); la app arma
//    la dirección completa con px.img (el nombre del archivo en la dirección no hace falta para que la foto cargue).
//  - Link del producto: si un súper usa el mismo que otro súper anterior del mismo producto, se guarda 1.
// Se puede correr más de una vez: lo que ya está achicado queda igual. La app entiende las dos formas.
// Uso suelto: node scraper/precios-compacto.js
const IMG = {
  j: 'https://jumboargentina.vteximg.com.br/arquivos/ids/',
  c: 'https://carrefourar.vteximg.com.br/arquivos/ids/',
};
function compactar(px) {
  px.img = IMG;
  for (const p of px.productos) {
    if (p.i) for (const [k, base] of Object.entries(IMG)) {
      if (p.i.startsWith(base)) { const m = p.i.slice(base.length).match(/^(\d+)/); if (m) p.i = k + ':' + m[1]; break; }
    }
    let ref = null;
    for (const v of Object.values(p.p)) {
      if (typeof v[3] !== 'string') continue;
      if (ref === null) ref = v[3]; else if (v[3] === ref) v[3] = 1;
    }
  }
  return px;
}
module.exports = { compactar, IMG };

if (require.main === module) {
  const fs = require('fs');
  const file = require('path').join(__dirname, '..', 'data/precios.json');
  const antes = fs.statSync(file).size;
  fs.writeFileSync(file, JSON.stringify(compactar(JSON.parse(fs.readFileSync(file, 'utf8')))));
  console.log(`precios.json: ${Math.round(antes / 1024)} KB → ${Math.round(fs.statSync(file).size / 1024)} KB`);
}
