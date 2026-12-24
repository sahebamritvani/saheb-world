import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const ANDROID_DIR = path.join(ROOT, 'android');
const APP_DIR = path.join(ANDROID_DIR, 'app');
const RES_DIR = path.join(APP_DIR, 'src', 'main', 'res');
const ICON_CANDIDATES = [
  path.join(ROOT, 'public', 'Saheb_World_icon.jpg'),
  path.join(ROOT, 'public', '512x512.png'),
  path.join(ROOT, 'public', 'Saheb_world_icon.jpg'),
  path.join(ROOT, 'public', 'Saheb_world_icon.webp'),
  path.join(ROOT, 'public', 'Saheb_world_icon.png'),
  path.join(ROOT, 'public', 'Saheb_World_icon.webp'),
  path.join(ROOT, 'public', 'Saheb_World_icon.png'),
  path.join(ROOT, 'public', 'icon-512.png'),
  path.join(ROOT, 'public', 'pwa-512x512.png'),
  path.join(ROOT, 'public', 'pwa-maskable-512x512.png'),
  path.join(ROOT, 'public', 'icon.png'),
  path.join(ROOT, 'public', 'apple-touch-icon.png'),
  path.join(ROOT, 'public', 'images', 'saheb_world_logo_main.webp'),
  path.join(ROOT, 'public', 'assets', 'Saheb_World_icon.jpg'),
  path.join(ROOT, 'public', 'assets', 'Saheb_world_icon.jpg'),
  path.join(ROOT, 'src', 'assets', 'Saheb_World_icon.jpg'),
  path.join(ROOT, 'src', 'assets', 'Saheb_world_icon.jpg'),
  path.join(ROOT, 'src', 'assets', 'Saheb_world_icon.webp'),
  path.join(ROOT, 'src', 'assets', 'Saheb_world_icon.png'),
];

async function resolveMasterIcon() {
  for (const candidate of ICON_CANDIDATES) {
    try {
      if (!fs.existsSync(candidate)) continue;
      const stat = fs.statSync(candidate);
      if (!stat.isFile() || stat.size === 0) continue;
      await sharp(candidate).metadata();
      return candidate;
    } catch {
      console.warn(`Skipping unreadable icon candidate: ${path.relative(ROOT, candidate)}`);
    }
  }
  throw new Error(
    `Master app icon not found or unreadable. Checked:\n${ICON_CANDIDATES.map((c) => `  - ${path.relative(ROOT, c)}`).join('\n')}`
  );
}

const VERSION_CODE = Math.max(2, Number.parseInt(process.env.APK_VERSION_CODE || '2', 10) || 2);
const VERSION_NAME = (process.env.APK_VERSION_NAME || `1.0.${VERSION_CODE}`).trim();
const HAS_KEYSTORE = Boolean(
  process.env.ANDROID_KEYSTORE_PATH && fs.existsSync(process.env.ANDROID_KEYSTORE_PATH)
);

const ICON_DENSITIES = [
  { folder: 'mipmap-mdpi', launcher: 48, foreground: 108 },
  { folder: 'mipmap-hdpi', launcher: 72, foreground: 162 },
  { folder: 'mipmap-xhdpi', launcher: 96, foreground: 216 },
  { folder: 'mipmap-xxhdpi', launcher: 144, foreground: 324 },
  { folder: 'mipmap-xxxhdpi', launcher: 192, foreground: 432 },
];

const SPLASH_CONFIGS = [
  { folder: 'drawable', width: 480, height: 800 },
  { folder: 'drawable-port-mdpi', width: 320, height: 480 },
  { folder: 'drawable-port-hdpi', width: 480, height: 800 },
  { folder: 'drawable-port-xhdpi', width: 720, height: 1280 },
  { folder: 'drawable-port-xxhdpi', width: 960, height: 1600 },
  { folder: 'drawable-port-xxxhdpi', width: 1280, height: 1920 },
  { folder: 'drawable-land-mdpi', width: 480, height: 320 },
  { folder: 'drawable-land-hdpi', width: 800, height: 480 },
  { folder: 'drawable-land-xhdpi', width: 1280, height: 720 },
  { folder: 'drawable-land-xxhdpi', width: 1600, height: 960 },
  { folder: 'drawable-land-xxxhdpi', width: 1920, height: 1280 },
];

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

/**
 * Full-bleed warm sacred golden-cream radial gradient (#FFFDF7 -> #F3E3B8)
 * matching res/drawable/ic_launcher_background.xml.
 */
function buildGoldenCreamBackgroundSvg(width, height, radiusPercent = 62) {
  return Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">` +
      `<defs>` +
      `<radialGradient id="bg" cx="50%" cy="50%" r="${radiusPercent}%">` +
      `<stop offset="0%" stop-color="#FFFDF7"/>` +
      `<stop offset="55%" stop-color="#FAF0D5"/>` +
      `<stop offset="100%" stop-color="#F3E3B8"/>` +
      `</radialGradient>` +
      `</defs>` +
      `<rect width="${width}" height="${height}" fill="url(#bg)"/>` +
      `</svg>`
  );
}

/**
 * Produces a razor-sharp circularly masked Saheb World Golden Chakra & Sacred Swaroop
 * medallion with a clean anti-aliased golden bevel ring so corner marble shadows and
 * bottom-right artifacts are completely removed while preserving 100% of the outer rim.
 */
async function createCircularEmblemBuffer(sourceIcon, emblemSize) {
  const half = emblemSize / 2;
  const clipRadius = emblemSize * 0.488;
  const ringStroke = Math.max(1.0, emblemSize * 0.015);
  const ringRadius = clipRadius - ringStroke / 2;

  const circleMask = Buffer.from(
    `<svg width="${emblemSize}" height="${emblemSize}" xmlns="http://www.w3.org/2000/svg">` +
      `<circle cx="${half}" cy="${half}" r="${clipRadius.toFixed(2)}" fill="white"/>` +
      `</svg>`
  );

  const goldRimOverlay = Buffer.from(
    `<svg width="${emblemSize}" height="${emblemSize}" xmlns="http://www.w3.org/2000/svg">` +
      `<defs>` +
      `<linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="100%">` +
      `<stop offset="0%" stop-color="#F8E2A2"/>` +
      `<stop offset="35%" stop-color="#C99A3B"/>` +
      `<stop offset="68%" stop-color="#A87A24"/>` +
      `<stop offset="100%" stop-color="#EAD084"/>` +
      `</linearGradient>` +
      `</defs>` +
      `<circle cx="${half}" cy="${half}" r="${ringRadius.toFixed(2)}" fill="none" stroke="url(#goldRim)" stroke-width="${ringStroke.toFixed(2)}"/>` +
      `</svg>`
  );

  // Use the full square emblem centered cleanly via lanczos3 resampling.
  return sharp(sourceIcon)
    .resize(emblemSize, emblemSize, {
      fit: 'cover',
      position: 'centre',
      kernel: sharp.kernel.lanczos3,
    })
    .ensureAlpha()
    .composite([
      { input: circleMask, blend: 'dest-in' },
      { input: goldRimOverlay, blend: 'over' },
    ])
    .png()
    .toBuffer();
}

async function generateAndroidIcons(sourceIcon) {
  for (const { folder, launcher, foreground } of ICON_DENSITIES) {
    const outDir = path.join(RES_DIR, folder);
    ensureDir(outDir);

    // Remove any default Capacitor launcher icon variants to prevent Android resource collisions
    for (const staleIcon of [
      'ic_launcher.webp',
      'ic_launcher_round.webp',
      'ic_launcher_foreground.webp',
      'ic_launcher_background.webp',
      'ic_launcher_background.png',
      'ic_launcher_monochrome.webp',
      'ic_launcher_monochrome.png',
    ]) {
      const stalePath = path.join(outDir, staleIcon);
      if (fs.existsSync(stalePath)) {
        fs.unlinkSync(stalePath);
      }
    }

    const legacyBg = buildGoldenCreamBackgroundSvg(launcher, launcher, 68);

    // 1. Legacy Rounded-Square Launcher Icon (warm golden-cream full-bleed + centered emblem)
    const legacyArtSize = Math.round(launcher * 0.90);
    const legacyArtPad = Math.round((launcher - legacyArtSize) / 2);
    const legacyEmblem = await createCircularEmblemBuffer(sourceIcon, legacyArtSize);
    const roundedRadius = Math.round(launcher * 0.22);
    const roundedMask = Buffer.from(
      `<svg width="${launcher}" height="${launcher}" xmlns="http://www.w3.org/2000/svg">` +
        `<rect x="0" y="0" width="${launcher}" height="${launcher}" rx="${roundedRadius}" ry="${roundedRadius}" fill="white"/>` +
        `</svg>`
    );

    const legacyOut = path.join(outDir, 'ic_launcher.png');
    await sharp(legacyBg)
      .ensureAlpha()
      .composite([
        { input: legacyEmblem, top: legacyArtPad, left: legacyArtPad },
        { input: roundedMask, blend: 'dest-in' },
      ])
      .png({ compressionLevel: 9 })
      .toFile(legacyOut);

    // 2. Round Launcher Icon (fills circle seamlessly with zero white gaps or clipping)
    const roundArtSize = Math.round(launcher * 0.93);
    const roundArtPad = Math.round((launcher - roundArtSize) / 2);
    const roundEmblem = await createCircularEmblemBuffer(sourceIcon, roundArtSize);
    const circleMask = Buffer.from(
      `<svg width="${launcher}" height="${launcher}" xmlns="http://www.w3.org/2000/svg">` +
        `<circle cx="${launcher / 2}" cy="${launcher / 2}" r="${launcher / 2}" fill="white"/>` +
        `</svg>`
    );

    const roundOut = path.join(outDir, 'ic_launcher_round.png');
    await sharp(legacyBg)
      .ensureAlpha()
      .composite([
        { input: roundEmblem, top: roundArtPad, left: roundArtPad },
        { input: circleMask, blend: 'dest-in' },
      ])
      .png({ compressionLevel: 9 })
      .toFile(roundOut);

    // 3. Android Adaptive Foreground Layer (108dp transparent canvas)
    // Emblem sized cleanly to 70% of 108dp canvas (~75.6dp) and paired with a 6% inset
    // in mipmap-anydpi-v26/ic_launcher*.xml so it renders comfortably inside Android's
    // 66dp-72dp circular mask with zero top/bottom white gaps and zero edge cropping.
    const artSize = Math.round(foreground * 0.70);
    const pad = Math.round((foreground - artSize) / 2);
    const adaptiveEmblem = await createCircularEmblemBuffer(sourceIcon, artSize);

    const fgOut = path.join(outDir, 'ic_launcher_foreground.png');
    await sharp({
      create: {
        width: foreground,
        height: foreground,
        channels: 4,
        background: { r: 243, g: 227, b: 184, alpha: 0 },
      },
    })
      .composite([{ input: adaptiveEmblem, top: pad, left: pad }])
      .png({ compressionLevel: 9 })
      .toFile(fgOut);

    for (const generatedPath of [legacyOut, roundOut, fgOut]) {
      const stat = fs.statSync(generatedPath);
      if (!stat.isFile() || stat.size === 0) {
        throw new Error(`Generated Android icon is empty: ${generatedPath}`);
      }
    }
  }

  // Write Adaptive Icon XML, Warm Golden-Cream Radial Background Drawable & Fallback Color
  const drawableDir = path.join(RES_DIR, 'drawable');
  const valuesDir = path.join(RES_DIR, 'values');
  const anydpiDir = path.join(RES_DIR, 'mipmap-anydpi-v26');
  ensureDir(drawableDir);
  ensureDir(valuesDir);
  ensureDir(anydpiDir);

  fs.writeFileSync(
    path.join(drawableDir, 'ic_launcher_background.xml'),
    `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <gradient
        android:type="radial"
        android:centerX="50%"
        android:centerY="50%"
        android:gradientRadius="62%"
        android:startColor="#FFFDF7"
        android:centerColor="#FAF0D5"
        android:endColor="#F3E3B8" />
</shape>
`
  );

  fs.writeFileSync(
    path.join(valuesDir, 'ic_launcher_background.xml'),
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#F3E3B8</color>
</resources>
`
  );

  const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground>
        <inset
            android:drawable="@mipmap/ic_launcher_foreground"
            android:inset="6%" />
    </foreground>
</adaptive-icon>
`;
  fs.writeFileSync(path.join(anydpiDir, 'ic_launcher.xml'), adaptiveXml);
  fs.writeFileSync(path.join(anydpiDir, 'ic_launcher_round.xml'), adaptiveXml);

  // Sync top-level /res/drawable/app_icon.png with matching warm golden-cream canvas
  const rootResDrawable = path.join(ROOT, 'res', 'drawable');
  ensureDir(rootResDrawable);
  const storeBg = buildGoldenCreamBackgroundSvg(512, 512, 68);
  const storeArtSize = Math.round(512 * 0.92);
  const storePad = Math.round((512 - storeArtSize) / 2);
  const storeEmblem = await createCircularEmblemBuffer(sourceIcon, storeArtSize);
  await sharp(storeBg)
    .composite([{ input: storeEmblem, top: storePad, left: storePad }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(rootResDrawable, 'app_icon.png'));
}

async function generateSplashScreens(sourceIcon) {
  for (const { folder, width, height } of SPLASH_CONFIGS) {
    const outDir = path.join(RES_DIR, folder);
    ensureDir(outDir);

    const emblemSize = Math.round(Math.min(width, height) * 0.42);
    const emblemBuf = await createCircularEmblemBuffer(sourceIcon, emblemSize);
    const splashBg = buildGoldenCreamBackgroundSvg(width, height, 65);

    await sharp(splashBg)
      .composite([
        {
          input: emblemBuf,
          left: Math.round((width - emblemSize) / 2),
          top: Math.round((height - emblemSize) / 2),
        },
      ])
      .flatten({ background: { r: 243, g: 227, b: 184 } })
      .png({ compressionLevel: 9 })
      .toFile(path.join(outDir, 'splash.png'));
  }
}

function patchGradleAndManifest() {
  const buildGradlePath = path.join(APP_DIR, 'build.gradle');
  if (fs.existsSync(buildGradlePath)) {
    let gradle = fs.readFileSync(buildGradlePath, 'utf8');

    // Stamp monotonic versionCode & versionName
    gradle = gradle.replace(/versionCode\s+\d+/g, `versionCode ${VERSION_CODE}`);
    gradle = gradle.replace(/versionName\s+["'][^"']+["']/g, `versionName "${VERSION_NAME}"`);

    // Configure release keystore signing cleanly if provided (idempotent)
    if (HAS_KEYSTORE && !gradle.includes('signingConfigs {')) {
      const signingBlock = `    signingConfigs {
        release {
            storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword System.getenv("ANDROID_KEY_PASSWORD")
        }
    }
    buildTypes {`;
      gradle = gradle.replace(/\n[ \t]*buildTypes\s*\{/, `\n${signingBlock}`);
    }
    if (HAS_KEYSTORE && !gradle.includes('signingConfig signingConfigs.release')) {
      gradle = gradle.replace(
        /(buildTypes\s*\{[\s\S]*?release\s*\{)/,
        `$1\n            signingConfig signingConfigs.release`
      );
    }

    fs.writeFileSync(buildGradlePath, gradle);
  }

  const stringsXmlPath = path.join(RES_DIR, 'values', 'strings.xml');
  if (fs.existsSync(stringsXmlPath)) {
    let stringsXml = fs.readFileSync(stringsXmlPath, 'utf8');
    stringsXml = stringsXml.replace(
      /<string name="app_name">.*?<\/string>/,
      '<string name="app_name">Saheb World</string>'
    );
    stringsXml = stringsXml.replace(
      /<string name="title_activity_main">.*?<\/string>/,
      '<string name="title_activity_main">Saheb World</string>'
    );
    fs.writeFileSync(stringsXmlPath, stringsXml);
  }

  // Enforce Google Maven Central mirrors across ALL Android & Capacitor Gradle files (prevents 429 Rate Exceeded)
  const MIRROR_URL = 'https://maven-central.storage-download.googleapis.com/maven2';
  const MIRROR_EU_URL = 'https://maven-central-eu.storage-download.googleapis.com/maven2';
  const MIRROR_ASIA_URL = 'https://maven-central-asia.storage-download.googleapis.com/maven2';
  const gradleRepoFiles = [
    path.join(ANDROID_DIR, 'build.gradle'),
    path.join(ANDROID_DIR, 'settings.gradle'),
    path.join(APP_DIR, 'build.gradle'),
    path.join(ANDROID_DIR, 'capacitor-cordova-android-plugins', 'build.gradle'),
  ];

  // Also patch Capacitor Android plugin Gradle files under node_modules/@capacitor/*
  const capacitorScopeDir = path.join(ROOT, 'node_modules', '@capacitor');
  if (fs.existsSync(capacitorScopeDir)) {
    for (const pkg of fs.readdirSync(capacitorScopeDir)) {
      for (const relSub of ['android/build.gradle', 'capacitor/build.gradle', 'build.gradle']) {
        const candidate = path.join(capacitorScopeDir, pkg, relSub);
        if (fs.existsSync(candidate)) {
          gradleRepoFiles.push(candidate);
        }
      }
    }
  }

  for (const repoGradlePath of gradleRepoFiles) {
    if (!fs.existsSync(repoGradlePath)) continue;
    let repoGradle = fs.readFileSync(repoGradlePath, 'utf8');
    repoGradle = repoGradle.replace(/https:\/\/googleapis\.com(?=['"])/g, MIRROR_URL);
    if (!repoGradle.includes(MIRROR_URL)) {
      repoGradle = repoGradle.replace(
        /^([ \t]*)mavenCentral\(\)/gm,
        `$1maven { url '${MIRROR_URL}' }\n$1maven { url '${MIRROR_EU_URL}' }\n$1maven { url '${MIRROR_ASIA_URL}' }`
      );
    } else {
      // Remove bare mavenCentral() if Google mirror is already configured so Gradle never hits rate-limited repo.maven.apache.org
      repoGradle = repoGradle.replace(/^[ \t]*mavenCentral\(\)[ \t]*\r?\n?/gm, '');
    }
    fs.writeFileSync(repoGradlePath, repoGradle);
  }

  // Write Gradle init script to intercept any remaining repo.maven.apache.org / repo1.maven.org calls
  const initMirrorPath = path.join(ANDROID_DIR, 'init-maven-mirror.gradle');
  fs.writeFileSync(
    initMirrorPath,
    `gradle.settingsEvaluated { settings ->
    settings.pluginManagement.repositories.all { repo ->
        if (repo instanceof MavenArtifactRepository) {
            def u = repo.url.toString()
            if (u.contains('repo.maven.apache.org') || u.contains('repo1.maven.org')) {
                repo.setUrl('${MIRROR_URL}')
            }
        }
    }
    settings.dependencyResolutionManagement.repositories.all { repo ->
        if (repo instanceof MavenArtifactRepository) {
            def u = repo.url.toString()
            if (u.contains('repo.maven.apache.org') || u.contains('repo1.maven.org')) {
                repo.setUrl('${MIRROR_URL}')
            }
        }
    }
}

allprojects {
    buildscript {
        repositories.all { repo ->
            if (repo instanceof MavenArtifactRepository) {
                def u = repo.url.toString()
                if (u.contains('repo.maven.apache.org') || u.contains('repo1.maven.org')) {
                    repo.setUrl('${MIRROR_URL}')
                }
            }
        }
    }
    repositories.all { repo ->
        if (repo instanceof MavenArtifactRepository) {
            def u = repo.url.toString()
            if (u.contains('repo.maven.apache.org') || u.contains('repo1.maven.org')) {
                repo.setUrl('${MIRROR_URL}')
            }
        }
    }
}
`
  );

  // Add resilient HTTP timeouts to android/gradle.properties
  const gradlePropsPath = path.join(ANDROID_DIR, 'gradle.properties');
  if (fs.existsSync(gradlePropsPath)) {
    let props = fs.readFileSync(gradlePropsPath, 'utf8');
    const timeoutProps = [
      'systemProp.http.connectionTimeout=60000',
      'systemProp.http.socketTimeout=60000',
      'systemProp.org.gradle.internal.http.connectionTimeout=60000',
      'systemProp.org.gradle.internal.http.socketTimeout=60000',
    ];
    for (const line of timeoutProps) {
      const key = line.split('=')[0];
      if (!props.includes(key)) {
        props += `${props.endsWith('\n') ? '' : '\n'}${line}\n`;
      }
    }
    fs.writeFileSync(gradlePropsPath, props);
  }

  const manifestPath = path.join(APP_DIR, 'src', 'main', 'AndroidManifest.xml');
  if (fs.existsSync(manifestPath)) {
    let manifest = fs.readFileSync(manifestPath, 'utf8');
    if (manifest.includes('android:icon=')) {
      manifest = manifest.replace(/android:icon="[^"]*"/, 'android:icon="@mipmap/ic_launcher"');
    } else {
      manifest = manifest.replace('<application', '<application android:icon="@mipmap/ic_launcher"');
    }
    if (manifest.includes('android:roundIcon=')) {
      manifest = manifest.replace(/android:roundIcon="[^"]*"/, 'android:roundIcon="@mipmap/ic_launcher_round"');
    } else {
      manifest = manifest.replace('<application', '<application android:roundIcon="@mipmap/ic_launcher_round"');
    }
    if (!manifest.includes('android:usesCleartextTraffic')) {
      manifest = manifest.replace(
        '<application',
        '<application android:usesCleartextTraffic="false" android:hardwareAccelerated="true"'
      );
    }
    if (!manifest.includes('android.permission.ACCESS_NETWORK_STATE')) {
      manifest = manifest.replace(
        '<uses-permission android:name="android.permission.INTERNET" />',
        '<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />'
      );
    }
    fs.writeFileSync(manifestPath, manifest);
  }
}

async function main() {
  if (!fs.existsSync(APP_DIR)) {
    throw new Error('Android project directory missing. Run "npx cap add android" first.');
  }
  const sourceIcon = await resolveMasterIcon();
  console.log(`Using master icon: ${path.relative(ROOT, sourceIcon)}`);
  await generateAndroidIcons(sourceIcon);
  await generateSplashScreens(sourceIcon);
  patchGradleAndManifest();
  console.log(
    `✓ Android Capacitor APK assets & manifest prepared (v${VERSION_NAME}, code ${VERSION_CODE}, signedRelease=${HAS_KEYSTORE})`
  );
}

main().catch((err) => {
  console.error('Failed preparing Android APK resources:', err);
  process.exit(1);
});
