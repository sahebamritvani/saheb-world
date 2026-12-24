const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function generateIcons() {
  const publicDir = path.join(__dirname, '..', 'public');
  const sourceImage = path.join(publicDir, 'Saheb_World_icon.jpg');

  if (!fs.existsSync(sourceImage)) {
    throw new Error(`Master icon not found at ${sourceImage}`);
  }

  console.log('Generating authentic PWA & touch icons from:', sourceImage);

  // Helper to build full-bleed PNG & WebP variants
  const standardSizes = [
    { file: 'pwa-512x512.png', size: 512, format: 'png' },
    { file: 'pwa-512x512.webp', size: 512, format: 'webp' },
    { file: 'icon-512.png', size: 512, format: 'png' },
    { file: '512x512.png', size: 512, format: 'png' },
    { file: 'icon.png', size: 512, format: 'png' },
    { file: 'app_logo.png', size: 512, format: 'png' },
    { file: 'pwa-192x192.png', size: 192, format: 'png' },
    { file: 'pwa-192x192.webp', size: 192, format: 'webp' },
    { file: 'icon-192.png', size: 192, format: 'png' },
    { file: 'pwa-144x144.png', size: 144, format: 'png' },
    { file: 'pwa-96x96.png', size: 96, format: 'png' },
    { file: 'pwa-72x72.png', size: 72, format: 'png' },
    { file: 'pwa-48x48.png', size: 48, format: 'png' },
    { file: 'apple-touch-icon.png', size: 180, format: 'png' },
    { file: 'apple-touch-icon.webp', size: 180, format: 'webp' },
    { file: 'favicon-32x32.png', size: 32, format: 'png' },
    { file: 'favicon-16x16.png', size: 16, format: 'png' },
    { file: 'favicon.png', size: 48, format: 'png' },
    { file: 'favicon.ico', size: 48, format: 'png' },
  ];

  for (const { file, size, format } of standardSizes) {
    const pipeline = sharp(sourceImage).resize(size, size, {
      fit: 'cover',
      position: 'centre',
      kernel: sharp.kernel.lanczos3,
    });
    if (format === 'webp') {
      await pipeline.webp({ quality: 92 }).toFile(path.join(publicDir, file));
    } else {
      await pipeline.png({ compressionLevel: 9 }).toFile(path.join(publicDir, file));
    }
    console.log(`✓ Created ${file} (${size}x${size})`);
  }

  // Maskable variants (80% circular emblem centered inside warm sandalwood-parchment safe-zone)
  for (const size of [512, 192]) {
    const innerSize = Math.round(size * 0.8);
    const pad = Math.round((size - innerSize) / 2);
    const half = innerSize / 2;
    const circleMask = Buffer.from(
      `<svg width="${innerSize}" height="${innerSize}" xmlns="http://www.w3.org/2000/svg"><circle cx="${half}" cy="${half}" r="${(half * 0.98).toFixed(2)}" fill="white"/></svg>`
    );

    const innerBuffer = await sharp(sourceImage)
      .resize(innerSize, innerSize, {
        fit: 'cover',
        position: 'centre',
        kernel: sharp.kernel.lanczos3,
      })
      .ensureAlpha()
      .composite([{ input: circleMask, blend: 'dest-in' }])
      .png()
      .toBuffer();

    const base = sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: { r: 245, g: 229, b: 189, alpha: 1 },
      },
    }).composite([{ input: innerBuffer, top: pad, left: pad }]);

    await base
      .clone()
      .png({ compressionLevel: 9 })
      .toFile(path.join(publicDir, `pwa-maskable-${size}x${size}.png`));
    await base
      .clone()
      .webp({ quality: 92 })
      .toFile(path.join(publicDir, `pwa-maskable-${size}x${size}.webp`));

    console.log(`✓ Created pwa-maskable-${size}x${size}.{png,webp}`);
  }

  console.log('All PWA & touch icons generated cleanly from Saheb_World_icon.jpg!');
}

generateIcons().catch((err) => {
  console.error('Error generating icons:', err);
  process.exit(1);
});
