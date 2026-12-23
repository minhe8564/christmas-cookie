import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { createHash } from 'node:crypto'

rmSync('dist', { recursive: true, force: true })
mkdirSync('dist/assets', { recursive: true })

// Version dependencies before their parents so image changes also refresh CSS and JS.
const paths = new Map()
function publish(file) {
  const bytes = readFileSync(file)
  const data = file.endsWith('.webp') ? bytes :
    [...paths].reduce((text, [src, dest]) => text.replaceAll(src, dest), bytes.toString())
  const hash = createHash('sha256').update(data).digest('hex').slice(0, 12)
  const dest = file === 'index.html' ? file : file.replace(/\.[^.]+$/, '.' + hash + '$&')
  paths.set(file, dest)
  writeFileSync('dist/' + dest, data)
}

for (const file of ['assets/cheer.webp', 'assets/surprise.webp', 'assets/ginger.webp', 'assets/treats.webp', 'assets/grove.webp', 'assets/island.webp',
                    'style.css', 'game.js', 'index.html']) publish(file)
