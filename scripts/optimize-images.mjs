// Turns the original screenshots in assets-src/ into web-sized WebP files.
// Run with: npm run images
//   assets-src/projects/<name>.(png|jpg|webp) -> public/projects/<name>.webp (1600px)
//                                              -> public/projects/thumbs/<name>.webp (640px)
//   assets-src/portrait.png                    -> src/assets/portrait.webp (900px)
// Videos (.mp4) are copied as-is.
import { readdir, mkdir, copyFile, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const srcDir = path.join(root, 'assets-src', 'projects');
const outDir = path.join(root, 'public', 'projects');
const thumbDir = path.join(outDir, 'thumbs');

await mkdir(thumbDir, { recursive: true });
await mkdir(path.join(root, 'src', 'assets'), { recursive: true });

const files = await readdir(srcDir);
let before = 0;
let after = 0;

for (const file of files) {
  const input = path.join(srcDir, file);
  const ext = path.extname(file).toLowerCase();
  const name = path.basename(file, ext);
  before += (await stat(input)).size;

  if (ext === '.mp4') {
    await copyFile(input, path.join(outDir, file));
    after += (await stat(input)).size;
    continue;
  }
  if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) continue;

  const full = path.join(outDir, `${name}.webp`);
  const thumb = path.join(thumbDir, `${name}.webp`);
  await sharp(input).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 78 }).toFile(full);
  await sharp(input).resize({ width: 640, withoutEnlargement: true }).webp({ quality: 72 }).toFile(thumb);
  after += (await stat(full)).size + (await stat(thumb)).size;
}

await sharp(path.join(root, 'assets-src', 'portrait.png'))
  .resize({ width: 900, withoutEnlargement: true })
  .webp({ quality: 80 })
  .toFile(path.join(root, 'src', 'assets', 'portrait.webp'));

const mb = (n) => (n / 1024 / 1024).toFixed(1);
console.log(`projects: ${mb(before)} MB -> ${mb(after)} MB (full + thumbs)`);
