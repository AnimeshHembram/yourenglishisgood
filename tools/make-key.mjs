// Makes the key that signs your Android app. Run once: npm run make-key
import { execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const dir = 'android-key'
if (existsSync(`${dir}/upload.p12`)) {
  console.error(`There is already a key in ${dir}. Keep using it: phones refuse an update signed with a different key.`)
  process.exit(1)
}
const openssl = ['openssl', 'C:\\Program Files\\Git\\usr\\bin\\openssl.exe', 'C:\\Program Files\\Git\\mingw64\\bin\\openssl.exe', `${process.env.LOCALAPPDATA}\\Programs\\Git\\usr\\bin\\openssl.exe`]
  .find((p) => { try { execFileSync(p, ['version'], { stdio: 'ignore' }); return true } catch { return false } })
if (!openssl) {
  console.error('OpenSSL was not found. It comes with Git for Windows: https://git-scm.com/download/win')
  process.exit(1)
}
const password = randomBytes(18).toString('hex')
const env = { ...process.env, KEY_PASSWORD: password, MSYS_NO_PATHCONV: '1', MSYS2_ARG_CONV_EXCL: '*' }
mkdirSync(dir, { recursive: true })
writeFileSync(`${dir}/openssl.cnf`, '[req]\ndistinguished_name=dn\nprompt=no\n[dn]\nCN=Your English Is Good\n')
const run = (...args) => execFileSync(openssl, args, { env, stdio: ['ignore', 'ignore', 'inherit'] })
run('req', '-x509', '-newkey', 'rsa:4096', '-sha256', '-days', '11000', '-nodes', '-config', `${dir}/openssl.cnf`, '-keyout', `${dir}/key.pem`, '-out', `${dir}/cert.pem`)
run('pkcs12', '-export', '-name', 'upload', '-inkey', `${dir}/key.pem`, '-in', `${dir}/cert.pem`, '-out', `${dir}/upload.p12`, '-passout', 'env:KEY_PASSWORD')
for (const f of ['key.pem', 'cert.pem', 'openssl.cnf']) rmSync(`${dir}/${f}`)
writeFileSync(`${dir}/ANDROID_KEYSTORE_BASE64.txt`, readFileSync(`${dir}/upload.p12`).toString('base64'))
writeFileSync(`${dir}/ANDROID_KEYSTORE_PASSWORD.txt`, password)
console.log(`Done. The key is in the ${dir} folder, which Git ignores.

1. On GitHub, open the repo's Settings, then Secrets and variables, then Actions.
2. Add two repository secrets. Each file in ${dir} is named after the secret, and holds its value.
3. Copy the ${dir} folder somewhere safe, such as a private drive. If you lose it, people must
   uninstall the app, and lose their progress, before they can install your next version.`)
