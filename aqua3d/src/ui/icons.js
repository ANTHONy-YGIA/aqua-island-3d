const paths = {
  Orbital:
    'M19 8a8 8 0 1 0 1 6 M14 8h5V3 M2 14q7 5 19-5 M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  'A pie':
    'M11 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M5 13l2-4 5-1 3 4 4 1 M12 8l-2 7 5 2 1 5 M10 15l-5 6',
  Buceo:
    'M3 8h15v6q0 5-6 2l-2-2-2 2q-6 3-6-2V9z M21 3v13q0 5-5 5h-4 M20 4h2 M6 11h2',
  Libre: 'M3 11L21 3l-8 18-2-8z M11 13L21 3',
  Velero: 'M12 2v13H3z M15 6l6 9h-6z M2 18h20l-3 3H5z',
  Cine: 'M3 9h18v11H3z M3 9l-1-4 18-3 1 4z M7 5l3 3 M14 4l3 2',
  play: 'M7 4l12 8-12 8z',
  pause: 'M8 5v14 M16 5v14',
  sun: 'M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  moon: 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12',
  cloud: 'M6 18a4.5 4.5 0 1 1 0-9 6 6 0 0 1 12 1 4 4 0 0 1 0 8z',
  sound: 'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  mute: 'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
  capture: 'M3 7h4l2-3h6l2 3h4v13H3z M8 13a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
  full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  tune: 'M3 6h3m5 0h10M3 18h10m5 0h3M6 6a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M13 18a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  down: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M6 18 18 6',
  wind: 'M2 9h10a3 3 0 1 0-3-3 M3 13h16a3 3 0 1 0-3-3 M5 17h8a3 3 0 1 1-3 3',
  depth:
    'M12 2v10M8 8l4 4 4-4 M2 16q2-2 5 0t5 0 5 0 5 0M2 20q2-2 5 0t5 0 5 0 5 0',
  help: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M9 9a3 3 0 1 1 4 3q-1 0-1 2 M12 17h.01',
  stats: 'M2 12h5l3-9 4 18 3-9h5',
  mouse: 'M5 9a7 7 0 1 1 14 0v6a7 7 0 1 1-14 0z M12 2v7',
  fish: 'M2 12Q12 2 18 10l4-3v10l-4-3Q12 22 2 12z M8 11h.1',
  hide: 'M2 12Q12-2 22 12Q12 26 2 12 M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M3 3l18 18',
}
export const icon = (id, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${id === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${id === 'pause' ? 3 : 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id]}"/></svg>`
