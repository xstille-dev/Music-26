import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.haydarzoda.music26',
  appName: 'Music 26',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    allowNavigation: [
      'lrclib.net',
      'translate.googleapis.com'
    ]
  },
  android: {
    allowMixedContent: true
  }
};

export default config;
