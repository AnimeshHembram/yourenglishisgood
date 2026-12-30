// Makes the keys that turn on the paid plan. See docs/PLANS.md.
//   npm run keys:setup                         once, on your own computer
//   npm run keys:new -- "Buyer name"           a key for life
//   npm run keys:new -- "Buyer name" 365       a key for 365 days
import { createPrivateKey, createPublicKey, generateKeyPairSync, randomBytes, sign } from 'node:crypto'
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const b64 = (x) => Buffer.from(x).toString('base64url')
export const newPair = () => generateKeyPairSync('ec', { namedCurve: 'P-256' })
export function makeKey(privateKey, note) {
  const body = b64(JSON.stringify(note))
  return `PLUS.${body}.${b64(sign('sha256', Buffer.from(body), { key: privateKey, dsaEncoding: 'ieee-p1363' }))}`
}
export const lastDay = (days, from = new Date()) => { const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

function run() {
  // Outside the project on purpose, so it can never be sent to GitHub.
  const home = process.env.KEYS_FOLDER ?? join(homedir(), 'your-english-is-good-keys')
  const secret = join(home, 'PRIVATE-KEY-never-share.pem'), list = join(home, 'keys-sold.csv')
  const publicFile = resolve(import.meta.dirname, '../app/public-key.ts')
  const stop = (why) => { console.error(`\n${why}\n`); process.exit(1) }
  const [what, name, days] = process.argv.slice(2)
  const writePublic = (key) => { const { x, y } = key.export({ format: 'jwk' }); writeFileSync(publicFile, `/** Made by \`npm run keys:setup\`. It can only check keys, not make them, so it is safe to share. */\nexport const PUBLIC_KEY: { x: string; y: string } | undefined = { x: '${x}', y: '${y}' }\n`) }
  if (what === 'setup') {
    if (existsSync(secret)) {
      // A new one would stop every key already sold, so the old one stays.
      writePublic(createPublicKey(createPrivateKey(readFileSync(secret))))
      return console.log(`\nYou already have a private key, so it was kept. app/public-key.ts matches it.\n  ${secret}\n`)
    }
    const { privateKey, publicKey } = newPair()
    mkdirSync(home, { recursive: true })
    writeFileSync(secret, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600, flag: 'wx' })
    writePublic(publicKey)
    return console.log(`\nDone. Your private key is here:\n  ${secret}\n\nCopy it to a USB stick or a password manager now. Without it you cannot make keys, and anyone who has it can.\nThe matching public key is in app/public-key.ts. Commit that file.\n`)
  }
  if (what === 'new') {
    if (!existsSync(secret)) stop('Run this first: npm run keys:setup')
    if (!name?.trim()) stop('Use: npm run keys:new -- "Buyer name"\nor, for a year: npm run keys:new -- "Buyer name" 365')
    if (days !== undefined && !/^[1-9]\d{0,4}$/.test(days)) stop('The number of days must be a whole number, such as 30 or 365.')
    const note = { id: randomBytes(5).toString('hex'), name: name.trim().slice(0, 60), ...(days && { until: lastDay(Number(days)) }) }
    const key = makeKey(createPrivateKey(readFileSync(secret)), note)
    if (!existsSync(list)) writeFileSync(list, 'number,name,made,until\n')
    // A name that starts like a formula must stay plain text in a spreadsheet.
    const cell = (t) => `"${(/^[=+\-@]/.test(t) ? `'${t}` : t).replaceAll('"', '""')}"`
    appendFileSync(list, `${note.id},${cell(note.name)},${lastDay(0)},${note.until ?? 'for life'}\n`)
    return console.log(`\nKey number ${note.id} for ${note.name}, ${note.until ? `until ${note.until}` : 'for life'}:\n\n${key}\n\nSaved in the list: ${list}\n`)
  }
  stop('Use: npm run keys:setup, or npm run keys:new -- "Buyer name" 365')
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) run()
