import { profiles, climates } from '../config/settings.js'
export const sections = {
  Entorno: [
    ['weather', 'Clima', Object.keys(climates)],
    ['hour', 'Hora solar', 0, 23.99, 0.01],
    ['cycle', 'Ciclo de 24 horas'],
    ['rate', 'Velocidad temporal', [0.5, 1, 2, 5, 10, 30, 60]],
    ['wind', 'Intensidad del viento', 0, 2, 0.05],
    ['height', 'Altura de olas', 0, 2, 0.05],
    ['frequency', 'Frecuencia', 0.4, 2, 0.05],
    ['waveSpeed', 'Velocidad de olas', 0, 2, 0.05],
    ['direction', 'Dirección (°)', 0, 360, 1],
    ['clarity', 'Claridad del agua', 0.4, 2, 0.05],
    ['torch', 'Linterna · L'],
    ['opacity', 'Opacidad', 0.1, 1, 0.01],
    ['color', 'Color del mar', 'color'],
  ],
  Vida: [
    ['fish', 'Peces', 8, 240, 1],
    ['schools', 'Cardúmenes', 1, 12, 1],
    ['speed', 'Movimiento (m/s)', 1, 18, 0.5],
  ],
  Gráficos: [
    ['quality', 'Calidad', Object.keys(profiles)],
    ['exposure', 'Exposición', 0.35, 2, 0.05],
    ['adaptive', 'Calidad adaptativa'],
    ['shadows', 'Sombras'],
    ['reflection', 'Reflejo planar'],
    ['particles', 'Partículas'],
    ['caustics', 'Cáusticas'],
    ['muted', 'Silenciar audio'],
    ['volume', 'Volumen', 0, 1, 0.01],
  ],
  Técnico: [
    ['wire', 'Malla de alambre'],
    ['axes', 'Ejes XYZ'],
    ['grid', 'Cuadrícula'],
    ['normals', 'Normales de selección'],
    ['bounds', 'Caja de selección'],
    ['trails', 'Trayectorias'],
    ['vectors', 'Velocidades'],
    ['boids', 'Fuerzas Boids'],
    ['material', 'Material de normales'],
    ['lights', 'Luz direccional'],
    ['colliders', 'Colisiones'],
    ['curve', 'Curva del túnel'],
    ['regions', 'Regiones ambientales'],
    ['forces', 'Evasión de tiburones'],
    ['lod', 'Distancias LOD'],
    ['waveView', 'Perfil de ondas'],
    ['buoys', 'Flotabilidad'],
    ['simple', 'Material básico'],
    ['advancedWater', 'Agua avanzada'],
    ['schooling', 'Reglas Boids'],
    ['foliage', 'Viento en vegetación'],
    ['procedural', 'Deformación de fauna'],
  ],
}
export const clock = (h) =>
  [Math.floor(h), Math.floor(h * 60 + 0.00001) % 60]
    .map((x) => ('0' + x).slice(-2))
    .join(':')
export const tips = [
  'Arrastra para girar · Rueda para acercar · Clic para inspeccionar',
  'WASD para caminar · Doble clic para fijar el ratón',
  'WASD para nadar · E subir · Q bajar · F alimentar · L linterna',
  'WASD para volar · E subir · Q bajar · Mayús acelerar',
  'W/S acelerar y frenar · A/D girar · Espacio detener · V cámara',
  'Recorrido automático · H ocultar interfaz',
]
export function controls(name) {
  if (name === 'Controles')
    return `<div class="manual">${[
      ['1 – 6', 'Cambiar de cámara'],
      ['M / Z', 'Mapa / vista aérea'],
      ['G / I', 'Túnel / segunda isla'],
      ['B / K', 'Muelle / fragata'],
      ['J / N', 'Timón o cubierta / atracar'],
      ['C / O', 'Gruta / pecio'],
      ['L', 'Linterna'],
      ['Arrastrar', 'Girar o mirar'],
      ['Botón derecho', 'Desplazar órbita'],
      ['Rueda / pellizco', 'Zoom orbital'],
      ['Clic', 'Inspeccionar'],
      ['Doble clic', 'Fijar ratón en exploración'],
      ['Esc', 'Liberar ratón o cerrar'],
      ['W A S D', 'Desplazarse o navegar'],
      ['E / Q', 'Ascender o descender'],
      ['Mayús', 'Acelerar'],
      ['Espacio / V', 'Detener velero / cámara'],
      ['F', 'Alimentar peces'],
      ['X', 'Corte del océano'],
      ['P', 'Pausar o continuar'],
      ['H', 'Ocultar o mostrar interfaz'],
      ['T', 'Panel técnico'],
      ['R', 'Restablecer'],
    ]
      .map(([k, t]) => `<p><kbd>${k}</kbd>${t}</p>`)
      .join('')}</div>`
  let html = name === 'Técnico' ? '<pre id="stats"></pre>' : ''
  for (const [key, label, a, b, step] of sections[name]) {
    const id = `id="${key}" data-setting="${key}"`
    const field = Array.isArray(a)
      ? `<select ${id}>${a.map((t) => '<option>' + t + '</option>').join('')}</select>`
      : a === 'color'
        ? `<input ${id} type="color">`
        : a === undefined
          ? `<input type="checkbox" ${id}>`
          : `<output for="${key}"></output><input ${id} type="range" min="${a}" max="${b}" step="${step}">`
    html += `<label>${label}${field}</label>`
    if (key === 'hour')
      html +=
        '<div class="presets">' +
        ['Alba', 'Día', 'Ocaso', 'Noche']
          .map(
            (t, i) =>
              `<button data-hour="${[6.1, 12, 17.85, 23][i]}">${t}</button>`,
          )
          .join('') +
        '</div>'
  }
  if (name === 'Vida')
    html +=
      '<button data-action="feed" class="primary">Alimentar peces</button><button data-action="school">Observar cardumen</button><button data-action="cut">Corte del océano · X</button><p>Selecciona un pez con un clic para conocer su especie y seguirlo.</p>'
  if (name === 'Técnico')
    html +=
      '<p>Selecciona una estructura o un pez. Sin selección se muestra la torre. En buceo, las líneas rojas indican separación, las amarillas alineación y las azules cohesión. El magenta muestra la evasión de tiburones.</p>'
  return html
}
