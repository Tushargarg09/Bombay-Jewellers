import { cp, mkdir } from 'node:fs/promises'
await import('./pack-atelier.mjs')
await mkdir('dist', { recursive: true })
for (const file of ['index.html', 'styles.css', 'motion.css', 'gallery.css', 'gallery.js', 'app.js', 'studio.js', 'atelier.css', 'atelier.js', 'assets']) {
  await cp(file, 'dist/' + file, { recursive: true })
}
console.log('Static site built in dist/')
