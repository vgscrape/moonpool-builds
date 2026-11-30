// Locks a build before it is uploaded and unlocks it after download, with the password in MOONPOOL_BOX: anyone can download a public
// repo's uploads, and the source repo is private.
//   node box.mjs lock <file>...     writes <file>.box beside each and removes <file>
//   node box.mjs unlock <file.box>... writes <file> beside each
// AES-256-GCM with a key from scrypt and a random salt and nonce per file; the tag makes a wrong password or a damaged
// file throw instead of writing garbage.
import fs from 'node:fs';
import crypto from 'node:crypto';

const [mode, ...files] = process.argv.slice(2);
const pass = process.env.MOONPOOL_BOX;
if (!pass) throw new Error('MOONPOOL_BOX is not set');
if (mode !== 'lock' && mode !== 'unlock') throw new Error('usage: node box.mjs lock|unlock <file>...');

for (const f of files) {
  if (mode === 'lock') {
    const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
    const c = crypto.createCipheriv('aes-256-gcm', crypto.scryptSync(pass, salt, 32), iv);
    const body = Buffer.concat([c.update(fs.readFileSync(f)), c.final()]);
    fs.writeFileSync(`${f}.box`, Buffer.concat([salt, iv, c.getAuthTag(), body]));
    fs.rmSync(f);
  } else {
    const b = fs.readFileSync(f);
    const d = crypto.createDecipheriv('aes-256-gcm', crypto.scryptSync(pass, b.subarray(0, 16), 32), b.subarray(16, 28));
    d.setAuthTag(b.subarray(28, 44));
    fs.writeFileSync(f.replace(/\.box$/, ''), Buffer.concat([d.update(b.subarray(44)), d.final()]));
  }
  console.log(`${mode}ed ${f}`);
}
