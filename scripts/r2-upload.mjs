#!/usr/bin/env node
/**
 * Parallel uploader for cod-intel heavy static media -> Cloudflare R2.
 *
 * Uploads:
 *   public/img/zombies  -> img/zombies/...
 *   public/img/official -> img/official/...
 *   public/tiles        -> tiles/...
 *
 * Auth (choose ONE):
 *   1) CLOUDFLARE_API_TOKEN  (Cloudflare API Token with Workers R2 Storage: Edit)
 *   2) R2_ACCESS_KEY_ID + R2_SECRET_ACCESS_KEY  (R2 S3 API Token)
 *
 * Optional env:
 *   CLOUDFLARE_ACCOUNT_ID (default: 1f8ea9b14de938121a8389c31bffe41e)
 *   R2_BUCKET             (default: cod-intel-media)
 *   R2_CONCURRENCY        (default: 16)
 *   R2_FORCE              (set to "1" to overwrite existing objects without HEAD check)
 */
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || '1f8ea9b14de938121a8389c31bffe41e';
const BUCKET = process.env.R2_BUCKET || 'cod-intel-media';
const CONCURRENCY = Math.max(1, Number(process.env.R2_CONCURRENCY) || 16);
const FORCE = process.env.R2_FORCE === '1';

const API_TOKEN = process.env.CLOUDFLARE_API_TOKEN?.trim();
const S3_KEY = process.env.R2_ACCESS_KEY_ID?.trim();
const S3_SECRET = process.env.R2_SECRET_ACCESS_KEY?.trim();

if (!API_TOKEN && !(S3_KEY && S3_SECRET)) {
  console.error([
    'Missing R2 credentials. Set ONE of the following:',
    '  export CLOUDFLARE_API_TOKEN="<token with R2 Storage Edit>"',
    '  -- or --',
    '  export R2_ACCESS_KEY_ID="<r2 access key>"',
    '  export R2_SECRET_ACCESS_KEY="<r2 secret key>"',
  ].join('\n'));
  process.exit(1);
}

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const TARGETS = ['img/zombies', 'img/official', 'tiles'];

const MIME = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
};

async function collectFiles(relDir) {
  const fullDir = path.join(PUBLIC_DIR, relDir);
  const out = [];
  async function walk(dir) {
    let entries;
    try { entries = await fs.readdir(dir, { withFileTypes: true }); }
    catch { return; }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile()) {
        const key = path.relative(PUBLIC_DIR, full).split(path.sep).join('/');
        out.push({ full, key });
      }
    }
  }
  await walk(fullDir);
  return out;
}

const sha256Hex = (data) => crypto.createHash('sha256').update(data).digest('hex');
const hmac = (key, data) => crypto.createHmac('sha256', key).update(data).digest();

function signS3({ method, key, contentType, cacheControl, payloadHash }) {
  const host = `${ACCOUNT_ID}.r2.cloudflarestorage.com`;
  const encodedPath = `/${BUCKET}/${key.split('/').map(encodeURIComponent).join('/')}`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const region = 'auto';
  const service = 's3';

  const headers = {
    host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
  };
  if (contentType) headers['content-type'] = contentType;
  if (cacheControl) headers['cache-control'] = cacheControl;

  const sortedKeys = Object.keys(headers).sort();
  const canonicalHeaders = sortedKeys.map(k => `${k}:${headers[k]}\n`).join('');
  const signedHeaders = sortedKeys.join(';');
  const canonicalRequest = [method, encodedPath, '', canonicalHeaders, signedHeaders, payloadHash].join('\n');
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, credentialScope, sha256Hex(canonicalRequest)].join('\n');

  const kDate = hmac(`AWS4${S3_SECRET}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign).digest('hex');

  const reqHeaders = {
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
    Authorization: `AWS4-HMAC-SHA256 Credential=${S3_KEY}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
  if (contentType) reqHeaders['Content-Type'] = contentType;
  if (cacheControl) reqHeaders['Cache-Control'] = cacheControl;

  return { url: `https://${host}${encodedPath}`, headers: reqHeaders };
}

async function existsInR2(key) {
  if (FORCE) return false;
  if (S3_KEY && S3_SECRET) {
    const req = signS3({ method: 'HEAD', key, payloadHash: sha256Hex('') });
    const res = await fetch(req.url, { method: 'HEAD', headers: req.headers });
    return res.ok;
  }
  const encodedKey = key.split('/').map(encodeURIComponent).join('/');
  const url = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/r2/buckets/${BUCKET}/objects/${encodedKey}`;
  const res = await fetch(url, { method: 'HEAD', headers: { Authorization: `Bearer ${API_TOKEN}` } });
  return res.ok;
}

async function uploadFile(full, key) {
  if (await existsInR2(key)) return 'skipped';
  const buf = await fs.readFile(full);
  const ext = path.extname(key).toLowerCase();
  const contentType = MIME[ext] || 'application/octet-stream';
  const cacheControl = 'public, max-age=31536000, immutable';

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    let res;
    if (S3_KEY && S3_SECRET) {
      const req = signS3({ method: 'PUT', key, contentType, cacheControl, payloadHash: sha256Hex(buf) });
      res = await fetch(req.url, { method: 'PUT', headers: req.headers, body: buf });
    } else {
      const encodedKey = key.split('/').map(encodeURIComponent).join('/');
      const url = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/r2/buckets/${BUCKET}/objects/${encodedKey}`;
      res = await fetch(url, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${API_TOKEN}`,
          'Content-Type': contentType,
          'Cache-Control': cacheControl,
        },
        body: buf,
      });
    }
    if (res.ok) return 'uploaded';
    if (attempt === 3) {
      const text = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status} for ${key}: ${text.slice(0, 200)}`);
    }
    await new Promise(r => setTimeout(r, 400 * attempt));
  }
  return 'uploaded';
}

async function main() {
  const files = (await Promise.all(TARGETS.map(collectFiles))).flat();
  if (!files.length) {
    console.log('No local files found under:', TARGETS.join(', '));
    return;
  }
  console.log(`Syncing ${files.length} files to R2 bucket "${BUCKET}" (mode: ${S3_KEY ? 'S3 SigV4' : 'CF API Token'}, concurrency: ${CONCURRENCY})...`);

  let index = 0;
  let uploaded = 0;
  let skipped = 0;
  const failed = [];
  const started = Date.now();

  async function worker() {
    while (index < files.length) {
      const item = files[index++];
      try {
        const status = await uploadFile(item.full, item.key);
        if (status === 'uploaded') uploaded += 1;
        else skipped += 1;
        const done = uploaded + skipped + failed.length;
        if (done % 100 === 0 || done === files.length) {
          const sec = ((Date.now() - started) / 1000).toFixed(1);
          console.log(`[${done}/${files.length}] uploaded=${uploaded} skipped=${skipped} failed=${failed.length} (${sec}s)`);
        }
      } catch (err) {
        failed.push({ key: item.key, err: String(err) });
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  if (failed.length) {
    console.error(`Failed ${failed.length} files:`);
    for (const f of failed.slice(0, 10)) console.error(' -', f.key, f.err);
    process.exit(1);
  }
  console.log(`Done! uploaded=${uploaded}, skipped=${skipped}, bucket=${BUCKET}`);
}

main().catch(err => { console.error(err); process.exit(1); });
