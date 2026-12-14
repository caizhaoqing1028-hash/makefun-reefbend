import { cpSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildDossier } from './vendor/makefun-game.ts'

const destination = process.env.MAKEFUN_OUTPUT_DIR || '/output'
mkdirSync(destination, { recursive: true })
for (const tree of ['game', 'screenshots']) {
  cpSync(join(import.meta.dirname, tree), join(destination, tree), { recursive: true })
}
const dossier = buildDossier(destination, {
  text_max_bytes: 160 * 1024,
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
  screenshots: { max: 4, max_bytes: 256 * 1024 }
})
if (dossier.byteLength > 1572864) throw new Error('Fishing dossier exceeds 1.5 MiB')
writeFileSync(join(destination, 'dossier.json'), dossier)
