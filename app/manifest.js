export default function manifest() {
  return {
    name: 'VerhaalBeeld AI',
    short_name: 'VerhaalBeeld',
    description: 'Maak van boekpagina\'s een interactief voorleesverhaal met AI-illustraties.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f7f2e8',
    theme_color: '#7757d7',
    orientation: 'portrait',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
    ]
  };
}
