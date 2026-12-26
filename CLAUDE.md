# deelo

Promos de bancos y billeteras, y comparación de precios, en 6 súper de CABA
(Coto, Jumbo, Disco, Vea, Carrefour, Día). Sitio: https://deelo.ar

El plan y las prioridades viven en la hoja de ruta del dueño (Claude Doc
"deelo · Hoja de ruta", sección "Plan vigente"). Leela al empezar cada tanda
de trabajo. Si no tenés acceso, pedile al dueño la etapa actual antes de tocar nada.

## Cómo hablarle al dueño
- Español rioplatense, lenguaje llano, sin jerga técnica.
- Trabaja mucho desde el celular: mensajes cortos, pasos de a uno.
- Al cerrar: qué quedó hecho, qué verificaste, qué falta y qué tiene que hacer él.

## Circuito de publicación (sin excepciones)
1. **Diseño:** rama `claude/<tema>`, con capturas o vista previa.
2. **Prueba:** rama `prueba`. Solo cuando el dueño dice "metelo en prueba".
3. **Producción:** PR de `prueba` a `main`. Solo cuando dice "pasalo a deelo".

Reglas del circuito:
- Nada entra a `prueba` ni a `main` sin ese OK explícito, en ese mensaje.
  Un OK anterior no vale para un cambio nuevo.
- Antes de pasar a producción, revisá que no haya una tarea automática
  corriendo o en cola, y avisá si la hay.
- Evitá publicar en los horarios de actualización (ver abajo).
- `.assetsignore`, `_headers` y `wrangler.jsonc` son del ambiente de prueba:
  viven solo en `prueba` y no pasan a `main`.
- Urgencias en deelo.ar: se avisa y se decide con el dueño, no se arregla solo.
- Borrá la rama `claude/...` cuando su cambio ya está en `main`.

## Qué no hacer
- No sumar funciones que no estén en la etapa actual del plan.
- No prender los planes pagos (`PLANES_EN_VIVO` en `src/app.html`) sin orden expresa.
- No mostrar promos que no se puedan verificar en una fuente oficial.
- No usar logos de bancos ni de súper.
- Los informes de calidad y de seguridad son solo para el dueño: no van al repo,
  ni a commits, ni a PRs. Los mensajes de commit de arreglos de seguridad son neutros.
- No poner claves, tokens ni datos personales en el repo. Es público.
- No calificar tu propio trabajo con un puntaje sin decir qué no mide.

## Cómo está armado
| Ruta | Qué es |
|---|---|
| `src/app.html` | La app: estilos, pantallas y lógica. Lleva las promos embebidas. |
| `src/cuenta.js` | Ingreso con Google o mail y sincronización (Firebase). |
| `src/head.html` | Metadatos y vista previa al compartir. |
| `index.html` | La página publicada. Se genera: no editarla a mano. |
| `data/` | Datos. Los escriben las tareas automáticas. |
| `data/extras.json` | Promos cargadas a mano; vencen solas en `vig.hasta`. |
| `data/historial/` | Foto semanal de precios de lista. No borrar. |
| `scraper/` | Lectura de promos y precios, y armado de la página. |
| `promos/`, `descuentos/`, `sitemap.xml` | Páginas para Google. Se generan. |
| `firestore.rules` | Reglas de la base. Se publican a mano en la consola de Firebase. |
| `.github/workflows/` | Tareas automáticas. |

Después de cambiar `src/app.html` o `data/extras.json`:
`node scraper/build.js` (regenera `index.html` y vuelve a embeber los datos
en `src/app.html`).

## Tareas automáticas (hora de Argentina)
| Tarea | Cuándo | Archivo |
|---|---|---|
| Actualización completa de promos y precios | Todos los días 3:07 | `promos.yml` |
| Promos de fin de semana (Jumbo, Disco, Vea) | Viernes 6:17 | `promos-semana.yml` |
| Control de precios contra las webs | Todos los días 12:23 | `control.yml` |
| Catálogo de Coto | Todos los días 20:46 (tarea en la nube que sube la rama `coto-semanal`) | `coto.yml` |
| Copia de datos a `prueba` | Todos los días 23:37 y tras cada actualización | `sincronizar-prueba.yml` |
| Sucursales | Día 3 de cada mes | `sucursales.yml` |

Regla del proceso: los precios de los 6 súper se actualizan todos los días, Coto incluido.

Cosas a saber:
- GitHub suele arrancar estas tareas con horas de demora. No asumas que corrieron:
  verificá la fecha en `data/promos.json` (`actualizado`) y en `data/precios.json`.
- Si una fuente falla, se conservan sus promos anteriores y queda marcada en
  `data/promos.json`, campo `estado`. Revisalo antes de decir que los datos están al día.
- Las tareas hacen commits en `main`. Hacé `git pull` antes de trabajar y no
  reescribas la historia de `main`.
- Coto bloquea conexiones desde GitHub y desde fuera de Argentina: su catálogo
  se sube aparte y GitHub solo lo valida (`scraper/validar-coto.js`) y publica.

## Antes de dar algo por terminado
- Corré `node scraper/build.js` y confirmá que termina sin errores.
- Abrí la página generada en un celular simulado y recorré lo que tocaste.
- No hay pruebas automáticas en el repo: decilo, no lo des por probado.
- Decí qué verificaste y qué no.
