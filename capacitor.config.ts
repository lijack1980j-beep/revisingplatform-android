import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.medrev.app',
  appName: 'Med Revision OS',
  webDir: 'out',
  server: {
    // 1. MUST replace with your computer's actual IP
    url: 'http://192.168.1.50:3000',
    cleartext: true,
    // 2. Setting this to http prevents scheme mismatch errors during development
    androidScheme: 'http'
  }
};

export default config;
