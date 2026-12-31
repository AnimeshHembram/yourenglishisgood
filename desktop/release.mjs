// Makes a new version: raises the number, and sends it to GitHub, which builds and publishes it.
//   npm run release          1.0.0 becomes 1.0.1, for fixes
//   npm run release minor    1.0.1 becomes 1.1.0, for something new
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const kind = process.argv[2] ?? 'patch'
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim()
const stop = (why) => { console.error(`\n${why}\n`); process.exit(1) }
if (!['patch', 'minor', 'major'].includes(kind)) stop('Use: npm run release, or npm run release minor')
if (git('status', '--porcelain')) stop('Some changes are not committed yet. Run these first:\n  git add .\n  git commit -m "What you changed"')
if (git('branch', '--show-current') !== 'main') stop('Switch to the main branch first: git switch main')
git('fetch', '--tags', 'origin', 'main')
if (git('rev-list', '--count', 'HEAD..origin/main') !== '0') stop('GitHub has changes you do not have yet. Run: git pull --rebase')
// Tested before anything leaves this computer, because what is pushed is public at once. This also looks for keys and passwords.
try { execFileSync('npm test', { stdio: 'inherit', shell: true }) } catch { stop('A test failed, so nothing was sent. The reason is above.') }
// The version in package.json goes out as it is when it was never released before.
const now = JSON.parse(readFileSync('package.json', 'utf8')).version
if (git('tag', '--list', `v${now}`)) execFileSync(`npm version ${kind} -m "Version %s"`, { stdio: 'inherit', shell: true })
else git('tag', '-a', `v${now}`, '-m', `Version ${now}`)
const version = JSON.parse(readFileSync('package.json', 'utf8')).version
execFileSync('git', ['push', '--atomic', 'origin', 'main', `v${version}`], { stdio: 'inherit' })
console.log(`\nVersion ${version} is on its way. GitHub needs about ten minutes to build, test and publish it:\n  https://github.com/AnimeshHembram/yourenglishisgood/actions\nPeople who have the app get it by themselves.\n`)
