import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.nammahomestay.app',
  appName: 'Namma Homestay',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
