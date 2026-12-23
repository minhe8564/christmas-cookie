import { cpSync, mkdirSync, rmSync } from 'node:fs'

rmSync('dist', { recursive: true, force: true })
mkdirSync('dist')
for (const file of ['index.html', 'style.css', 'game.js', 'assets/island.webp', 'assets/ginger.webp', 'assets/cookies.webp']) {
  cpSync(file, 'dist/' + file, { recursive: true })
}
