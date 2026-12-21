import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

async function convertDir(dir: string) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await convertDir(fullPath);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (ext === '.jpg' || ext === '.jpeg' || ext === '.png') {
        const webpName = entry.name.replace(/\.(jpg|jpeg|png)$/i, '.webp');
        const webpPath = path.join(dir, webpName);
        try {
          await sharp(fullPath).webp({ quality: 88 }).toFile(webpPath);
          console.log(`Converted: ${fullPath} -> ${webpPath}`);
          fs.unlinkSync(fullPath);
          console.log(`Deleted old: ${fullPath}`);
        } catch (err) {
          console.error(`Failed to convert ${fullPath}:`, err);
        }
      }
    }
  }
}

async function main() {
  console.log('Converting public/ and public/images/ images to webp...');
  await convertDir(path.resolve('public'));
  console.log('Conversion complete!');
}

main();
