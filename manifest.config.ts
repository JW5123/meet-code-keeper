import { defineManifest } from '@crxjs/vite-plugin'

export default defineManifest({
  manifest_version: 3,
  name: 'Meet Code Keeper',
  version: '1.0.0',
  icons: { 16: 'icons/16.png', 48: 'icons/48.png', 128: 'icons/128.png' },
  permissions: ['storage'],
  action: { default_popup: 'popup.html' },
  content_scripts: [{
    matches: ['https://meet.google.com/*'],
    js: ['src/content/index.ts'],
    run_at: 'document_idle',
    all_frames: false,
  }],
})
