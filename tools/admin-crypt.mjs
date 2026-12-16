// A szervezői adatok titkosítása / visszafejtése (Node 18+).
// Titkosítás:  ADMIN_PASS='…' node tools/admin-crypt.mjs encrypt admin-source.json > data/admin.enc.js
// Visszafejtés: ADMIN_PASS='…' node tools/admin-crypt.mjs decrypt data/admin.enc.js > admin-source.json
// A nyílt admin-source.json SOHA ne kerüljön a repóba.
import { readFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const ITER = 250000;
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = (u8) => Buffer.from(u8).toString('base64');
const unb64 = (s) => new Uint8Array(Buffer.from(s, 'base64'));
async function key(pass, salt, iter) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base,
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
const [mode, file] = process.argv.slice(2);
const pass = process.env.ADMIN_PASS;
if (!pass || !mode || !file) { console.error('ADMIN_PASS=… node tools/admin-crypt.mjs encrypt|decrypt <fájl>'); process.exit(1); }

if (mode === 'encrypt') {
  const plain = JSON.stringify(JSON.parse(readFileSync(file, 'utf8')));
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(pass, salt, ITER), enc.encode(plain)));
  process.stdout.write('/* Titkosított szervezői adatok (AES-GCM, PBKDF2). Jelszó nélkül olvashatatlan. */\nwindow.ADMIN_ENC = ' +
    JSON.stringify({ v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) }) + ';\n');
} else if (mode === 'decrypt') {
  const src = readFileSync(file, 'utf8');
  const o = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, await key(pass, unb64(o.salt), o.iter), unb64(o.ct));
  process.stdout.write(JSON.stringify(JSON.parse(dec.decode(pt)), null, 2) + '\n');
} else { console.error('encrypt vagy decrypt'); process.exit(1); }
