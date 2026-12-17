import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tokolala.pos',
  appName: 'TOKO LALA POS',
  webDir: 'dist',
  android: {
    allowMixedContent: true,
    backgroundColor: '#F5F5F4',
  },
};

export default config;
