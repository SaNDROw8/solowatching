import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Publishes the static build in dist/ to the gh-pages branch (GitHub Pages
// legacy branch source). The deploy is a single orphan-style commit that
// contains only the built site, force-pushed so old hashed assets disappear.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')

if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/index.html is missing — run "npm run build" first.')
  process.exit(1)
}

const run = (args, options = {}) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8', ...options }).trim()

const gitDir = resolve(root, run(['rev-parse', '--git-dir']))
const tempDir = mkdtempSync(join(tmpdir(), 'solowatching-deploy-'))
const gitEnv = {
  ...process.env,
  GIT_DIR: gitDir,
  GIT_WORK_TREE: dist,
  GIT_INDEX_FILE: join(tempDir, 'index'),
}

try {
  run(['add', '-A', '-f', '.'], { cwd: dist, env: gitEnv })
  const tree = run(['write-tree'], { cwd: dist, env: gitEnv })
  const commit = run(['commit-tree', tree, '-m', 'Deploy SoloWatching to GitHub Pages'], {
    cwd: dist,
    env: gitEnv,
  })
  run(['push', '--force', 'origin', `${commit}:refs/heads/gh-pages`])
  console.log(`Published ${commit.slice(0, 7)} to gh-pages`)
} finally {
  rmSync(tempDir, { recursive: true, force: true })
}
