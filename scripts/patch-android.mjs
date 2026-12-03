import fs from 'fs';
import path from 'path';

const androidRoot = path.resolve('android');
const appMain = path.join(androidRoot, 'app/src/main');
const pkgDir = path.join(appMain, 'java/com/haydarzoda/music26');
const resDir = path.join(appMain, 'res');
const nativeTemplateDir = path.resolve('native-android');

fs.mkdirSync(pkgDir, { recursive: true });
fs.mkdirSync(path.join(resDir, 'values'), { recursive: true });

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

// 3. Set Android app_name to Melox in strings.xml
const stringsXml = `<?xml version='1.0' encoding='utf-8'?>
<resources>
    <string name="app_name">Melox</string>
    <string name="title_activity_main">Melox</string>
    <string name="package_name">com.haydarzoda.music26</string>
    <string name="custom_url_scheme">com.haydarzoda.music26</string>
</resources>
`;
fs.writeFileSync(path.join(resDir, 'values/strings.xml'), stringsXml);

console.log('Applied native-android Java plugin, permissions, and Melox strings.xml.');
