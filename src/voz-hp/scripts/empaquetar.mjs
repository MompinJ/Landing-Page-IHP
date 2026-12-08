/** Deja voz-hp-react.zip con un solo index.html en la raíz. */
import { execFileSync } from 'node:child_process'
import { readdirSync, rmSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const zip = fileURLToPath(new URL('../voz-hp-react.zip', import.meta.url))
const archivos = readdirSync(dist, { recursive: true }).filter(f => statSync(dist + f).isFile())
if (archivos.length !== 1 || archivos[0] !== 'index.html') { console.error(`dist/ debe traer solo index.html: ${archivos.join(', ')}`); process.exit(1) }
rmSync(zip, { force: true })
execFileSync('zip', ['-9', '-j', zip, dist + 'index.html'], { stdio: 'inherit' })
console.log(`${zip}  (${Math.round(statSync(zip).size / 1024)} KB)`)
