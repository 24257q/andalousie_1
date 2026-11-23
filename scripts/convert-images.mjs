// يحوّل الصور من images-raw/ إلى صيغة الموقع في public/
//   images-raw/notes/bergamot.png    → public/notes/bergamot.webp     (مربعة 400×400)
//   images-raw/families/oud.png      → public/families/oud.webp       (مربعة 500×500)
//   images-raw/products/m37.png      → public/products/m37.webp       (طولية 800×1000)
// الاستعمال: npm run images
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const JOBS = [
  { from: 'images-raw/notes', to: 'public/notes', w: 400, h: 400 },
  { from: 'images-raw/families', to: 'public/families', w: 500, h: 500 },
  { from: 'images-raw/products', to: 'public/products', w: 800, h: 1000 },
];
const EXT = /\.(png|jpe?g|webp|avif)$/i;
let total = 0;

for (const job of JOBS) {
  if (!fs.existsSync(job.from)) continue;
  fs.mkdirSync(job.to, { recursive: true });
  for (const file of fs.readdirSync(job.from).filter((f) => EXT.test(f))) {
    const name = path.parse(file).name.toLowerCase().trim().replace(/\s+/g, '');
    const out = path.join(job.to, `${name}.webp`);
    await sharp(path.join(job.from, file))
      .rotate()
      .resize(job.w, job.h, { fit: 'cover', position: 'attention' })
      .webp({ quality: 82 })
      .toFile(out);
    console.log('✓', out);
    total++;
  }
}
console.log(total ? `\nتم تحويل ${total} صورة.` : 'لا توجد صور في images-raw/');
