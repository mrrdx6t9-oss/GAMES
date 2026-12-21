import { build } from 'esbuild'
import fs from 'node:fs'
for (const folder of ['dist', 'standalone']) {
  fs.mkdirSync(folder, { recursive: true })
  fs.cpSync('public', folder, { recursive: true })
  let pg = folder === 'dist'
  let page = fs
    .readFileSync('template.html', 'utf8')
    .replace(
      '<!--SDK-->',
      pg ? '<script src="https://bridge.playgama.com/v2/stable/playgama-bridge.js"></script>' : '',
    )
    .replace('PG_BUILD', pg)
  fs.writeFileSync(folder + '/index.html', page)
  if (pg)
    fs.writeFileSync(
      folder + '/playgama-bridge-config.json',
      JSON.stringify({ advertisement: { interstitial: { placements: [{ id: 'race_end' }] } } }),
    )
  await build({
    entryPoints: ['src/main.js'],
    outfile: folder + '/game.js',
    bundle: true,
    minify: true,
    legalComments: 'none',
    target: 'es2020',
    define: { PLAYGAMA: String(pg) },
  })
}

// A downloadable single-file edition works from file:// without a dev server.
const mime = { mp3: 'audio/mpeg', webp: 'image/webp', jpg: 'image/jpeg', woff2: 'font/woff2' }
let embedded = {},
  styles = fs.readFileSync('public/ui.css', 'utf8')
for (const file of fs.readdirSync('public')) {
  const ext = file.split('.').at(-1)
  if (!mime[ext]) continue
  const data = 'data:' + mime[ext] + ';base64,' + fs.readFileSync('public/' + file).toString('base64')
  if (ext === 'woff2') styles = styles.replace('url(' + file + ')', 'url(' + data + ')')
  else embedded[file] = data
}
const game = fs.readFileSync('standalone/game.js', 'utf8').replaceAll('</script', '<\\/script')
const notices = fs.readFileSync('public/credits.txt', 'utf8').replaceAll('--', '—')
const html =
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>Sunbreak</title><style>body{margin:0;background:#111823;color:white;overflow:hidden}canvas{width:100vw;height:100vh;display:block}#load{position:fixed;inset:0;display:grid;place-content:center;font:bold 20px system-ui;background:#111823;color:#daff3f}' +
  styles +
  '</style><body><div id="load">SUNBREAK</div><canvas id="game"></canvas><main id="app"></main><script>window.embedded=' +
  JSON.stringify(embedded) +
  ';' +
  game +
  '</script><!--' +
  notices +
  '--></body></html>'
fs.writeFileSync('Sunbreak.html', html)

// Keep the repository directory playable from any static server.
fs.copyFileSync('standalone/game.js', 'game.js')
const launch = fs
  .readFileSync('standalone/index.html', 'utf8')
  .replace("css.href='ui.css'", "css.href='public/ui.css'")
  .replace('const pg=false;', "window.staticBase='public/';const pg=false;")
fs.writeFileSync('index.html', launch)
