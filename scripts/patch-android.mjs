import fs from 'fs';
import path from 'path';

const androidRoot = path.resolve('android');
const appMain = path.join(androidRoot, 'app/src/main');
const pkgDir = path.join(appMain, 'java/com/haydarzoda/music26');
const resDir = path.join(appMain, 'res');
const nativeTemplateDir = path.resolve('native-android');

fs.mkdirSync(pkgDir, { recursive: true });
fs.mkdirSync(path.join(resDir, 'values'), { recursive: true });
fs.mkdirSync(path.join(resDir, 'drawable'), { recursive: true });
fs.mkdirSync(path.join(resDir, 'mipmap-anydpi-v26'), { recursive: true });

// 1. Copy production Java sources from native-android/
fs.copyFileSync(
  path.join(nativeTemplateDir, 'DeviceMusicPlugin.java'),
  path.join(pkgDir, 'DeviceMusicPlugin.java')
);
fs.copyFileSync(
  path.join(nativeTemplateDir, 'MainActivity.java'),
  path.join(pkgDir, 'MainActivity.java')
);

// 2. Patch AndroidManifest.xml with READ_MEDIA_AUDIO & READ_EXTERNAL_STORAGE (maxSdkVersion="32")
const manifestPath = path.join(appMain, 'AndroidManifest.xml');
let manifest = fs.readFileSync(manifestPath, 'utf8');
if (!manifest.includes('android.permission.READ_MEDIA_AUDIO')) {
  manifest = manifest.replace(
    '<application',
    `    <uses-permission android:name="android.permission.READ_MEDIA_AUDIO" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />

    <application`
  );
}
if (!manifest.includes('requestLegacyExternalStorage')) {
  manifest = manifest.replace(
    '<application',
    '<application\n        android:requestLegacyExternalStorage="true"\n        android:usesCleartextTraffic="true"'
  );
}
fs.writeFileSync(manifestPath, manifest);

// 3. Strict Music 26 app_name in strings.xml
const stringsXml = `<?xml version='1.0' encoding='utf-8'?>
<resources>
    <string name="app_name">Music 26</string>
    <string name="title_activity_main">Music 26</string>
    <string name="package_name">com.haydarzoda.music26</string>
    <string name="custom_url_scheme">com.haydarzoda.music26</string>
</resources>
`;
fs.writeFileSync(path.join(resDir, 'values/strings.xml'), stringsXml);

// 4. Coral-red #F25252 + white eighth-note adaptive launcher icons
fs.writeFileSync(
  path.join(resDir, 'drawable/ic_launcher_background.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#F25252" android:pathData="M0,0h108v108h-108z" />
</vector>
`
);

fs.writeFileSync(
  path.join(resDir, 'drawable/ic_launcher_foreground.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M52,30 L52,64.2 C50.1,62.8 47.4,62.2 44.5,62.9 C39.4,64.1 36.1,68.7 37.1,73.3 C38.1,77.8 43.1,80.5 48.2,79.3 C52.8,78.2 56.1,74.2 56.1,69.9 L56.1,42.5 C61.4,44.4 66.2,48.6 66.4,54.8 C66.5,56.9 66.0,59.1 65.1,61.0 C68.9,58.1 71.1,53.6 70.6,48.6 C69.9,41.6 63.3,36.8 56.1,34.4 L56.1,30 Z" />
</vector>
`
);

const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;
fs.writeFileSync(path.join(resDir, 'mipmap-anydpi-v26/ic_launcher.xml'), adaptiveXml);
fs.writeFileSync(path.join(resDir, 'mipmap-anydpi-v26/ic_launcher_round.xml'), adaptiveXml);

const png192 = path.resolve('public/pwa-192x192.png');
if (fs.existsSync(png192)) {
  for (const dir of ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi']) {
    const bucket = path.join(resDir, dir);
    if (fs.existsSync(bucket)) {
      fs.copyFileSync(png192, path.join(bucket, 'ic_launcher.png'));
      fs.copyFileSync(png192, path.join(bucket, 'ic_launcher_round.png'));
    }
  }
}

console.log('Applied native-android Java plugin, permissions, and Music 26 icons.');
