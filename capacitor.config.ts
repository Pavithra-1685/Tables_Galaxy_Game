import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.tablesgalaxy.adventure',
  appName: 'Tables Galaxy',
  webDir: 'dist',
  server: {
    // http avoids mixed-content blocking when the app talks to a LAN http:// server.
    androidScheme: 'http',
    // Allows the Android WebView to reach the local/LAN development server.
    // For production distribution, point the app at an HTTPS server and set this to false.
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
  },
}

export default config
