import { copyFileSync, mkdirSync } from 'node:fs'

// GitHub Pages has no SPA rewrite rule. Serve every public route directly.
for (const route of ['app', 'app/fuel', 'app/plan', 'app/progress']) {
  mkdirSync('dist/' + route, { recursive: true })
  copyFileSync('dist/index.html', 'dist/' + route + '/index.html')
}
copyFileSync('dist/index.html', 'dist/404.html')
