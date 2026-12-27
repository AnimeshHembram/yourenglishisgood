import type { CapacitorConfig } from '@capacitor/cli'

export default {
  appId: 'dev.animeshhembram.yourenglishisgood',
  appName: 'Your English Is Good',
  webDir: 'dist-android',
  backgroundColor: '#2563EB',
  plugins: {
    // The page draws behind the status bar and pads itself with env(safe-area-inset-*).
    SystemBars: { insetsHandling: 'native', initialViewportFitValueHint: 'cover' },
  },
} satisfies CapacitorConfig
