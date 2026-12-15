// Image pipeline: converts the original (large) PNG/JPG sources in /images
// into responsive WebP files under /assets/img. Run: npm run images
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = (p) => { const f = path.join(root, 'assets/img', p); fs.mkdirSync(path.dirname(f), { recursive: true }); return f; };
const src = (p) => path.join(root, 'images', p);

// Illustrative scene renders used on industry pages (source -> output slug)
const scenes = {
  'taradod.jpg': 'access-control',
  'retail4.png': 'retail',
  'retail1.821Z.png': 'retail-queue',
  'building.png': 'construction',
  'manufactor.png': 'manufacturing',
  'urbon2.png': 'transportation',
  'urbon1.961Z.png': 'smart-city',
  'hospital2.png': 'healthcare',
  'hospital.189Z.png': 'healthcare-room',
};

for (const [file, slug] of Object.entries(scenes)) {
  for (const w of [640, 1280]) {
    await sharp(src(file)).resize({ width: w, withoutEnlargement: true })
      .webp({ quality: w === 640 ? 72 : 70, effort: 6 })
      .toFile(out(`scenes/${slug}-${w}.webp`));
  }
}

// Logo + icons
const logo = src('logo.jpg');
await sharp(logo).resize(96).webp({ quality: 85 }).toFile(out('logo-96.webp'));
await sharp(logo).resize(192).png().toFile(out('logo-192.png'));
await sharp(logo).resize(512).png().toFile(out('logo-512.png'));
await sharp(logo).resize(180).png().toFile(path.join(root, 'apple-touch-icon.png'));
await sharp(logo).resize(48).png().toFile(path.join(root, 'favicon.png'));

// Open Graph image (1200x630): brand navy background, logo and Latin wordmark.
const W = 1200, H = 630;
const logoBuf = await sharp(logo).resize(300).toBuffer();
const sceneBuf = await sharp(src('urbon1.961Z.png')).resize(1200, 630, { fit: 'cover' })
  .modulate({ brightness: 0.45, saturation: 0.7 }).toBuffer();
const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#06182c" stop-opacity=".96"/><stop offset=".65" stop-color="#06182c" stop-opacity=".78"/><stop offset="1" stop-color="#06182c" stop-opacity=".35"/></linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <text x="440" y="270" font-family="Segoe UI, Arial, sans-serif" font-size="104" font-weight="800" fill="#ffffff">CCAI</text>
  <text x="444" y="335" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="#9fdcf0">Close Circuit Artificial Intelligence</text>
  <text x="444" y="400" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#d8e4f0">AI video analytics for existing CCTV cameras</text>
  <rect x="444" y="440" width="120" height="6" rx="3" fill="#22c7e6"/>
  <text x="444" y="500" font-family="Segoe UI, Arial, sans-serif" font-size="28" fill="#d8e4f0">cc-ai.ir</text>
</svg>`);
await sharp(sceneBuf)
  .composite([{ input: overlay }, { input: logoBuf, left: 90, top: 165 }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(out('og-ccai.jpg'));

const list = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? list(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of list(path.join(root, 'assets/img'))) console.log(path.relative(root, f), Math.round(fs.statSync(f).size / 1024) + 'KB');
