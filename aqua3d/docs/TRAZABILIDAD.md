# Trazabilidad de la integración

Las rutas de origen parten de material/referencias/ACUARIO-3D o material/referencias/Isla del Molino. Las de destino parten de aqua3d/src/. Migración significa adaptación del algoritmo o del diseño visual al modelo de Three.js. Ningún módulo del simulador importa los antiguos motores.

| Referencia verificada | Destino | Tratamiento |
|---|---|---|
| Acuario · js/geometries/FishGeometry.js y FinGeometry.js | entities/fish/School.js | Se conserva el cuerpo paramétrico orientado en Z y la muesca de la cola. Se afina el perfil, se añaden franjas y se fusionan ojos, dorsal y aletas. |
| Acuario · js/main.js, crearPez y animar | materials/Surface.js | El batido de 8 rad/s y la oscilación secundaria a mitad de frecuencia pasan al vértice con fase propia de instancia. |
| Acuario · cinco peces de colores y elipses | entities/fish/Boids.js y School.js | Cinco variantes con rasgos propios. Se reemplazan las elipses por reglas locales y objetivos de hábitat. |
| Acuario · cadenas de alga y reciclaje de burbujas | world/underwater/Reef.js y effects/Particles.js | Cintas flexibles, grupos por zona y movimiento con tiempo en segundos. |
| Acuario · cámara del líder | controllers/Explorer.js y Input.js | Se generaliza al individuo elegido por raycasting y al centro de un cardumen. |
| Acuario · Renderer, lámpara y pecera | world/atmosphere/Sky.js y materials/Surface.js | Se retiran paredes y luz cenital. La iluminación del mundo se atenúa con profundidad. |
| Isla · js/geometry/IslandGeometry.js | world/island/Terrain.js y height.js | Se sustituye la isla cerrada por una rejilla indexada de altura continua con fondo y batimetría. |
| Isla · js/geometry/PalmFrondGeometry.js | entities/vegetation/IslandFlora.js | Se adaptan tres columnas, ancho senoidal y caída cuadrática. Se añaden recortes, variación de color y viento. |
| Isla · js/scene/objects/Windmill.js | entities/structures/Landmarks.js | Torre troncocónica, capuchón, buje, cuatro lonas y entramado. Se incorporan balcón, ventanas, bandera e iluminación. |
| Isla · Dock, Path, Rock, Bush y GrassTuft | Landmarks.js, Terrain.js e IslandFlora.js | Pilotes y cabos, camino integrado en el color, vallas, rocas y vegetación con instancias. |
| Isla · Boat y Buoyancy | entities/boats/Fleet.js | Nuevo casco perfilado con borda, cubierta, dos velas, navegabilidad, estela y orientación por cuaternión. |
| Isla · js/config/constants.js, WaveSystem y water.vert | systems/Environment.js y shaders/water.vert.glsl | Se mantienen direcciones, longitudes y amplitudes base de las tres ondas. Se unifican fase y pendiente analítica y en V2 se añade desplazamiento horizontal con inversión para las consultas CPU. |
| Isla · water.frag | shaders/water.frag.glsl y world/ocean/Ocean.js | Se amplían Fresnel y brillo con reflejo planar, transparencia, batimetría y espuma. |
| Isla · WindSystem y DayNightCycle | systems/Environment.js y world/atmosphere/Sky.js | Ráfagas y trayectoria celeste adaptadas a hora controlable, clima, luz submarina y cielo procedural. |

## Desarrollo de la integración inicial

El arrecife abierto por hábitats, corales ramificados, esponjas, estrellas, medusas, tortugas, faro, viviendas, vuelo de aves, vista de corte, seis modos, seguimiento por selección, comida, depuración de fuerzas, perfiles, mezcla de audio, pruebas y composición de inmersión forman parte de la integración nueva. Se descartaron la lámpara de la pecera, el vidrio, las boyas independientes del prototipo y el código de motores duplicado.

## Evolución V2

La etiqueta aqua-v1 identifica cf5dd4051364d2e69ea263a6277881c5f95e248d. Los módulos del acuario se amplían en Pelagic, Benthos y Discoveries. Las reglas de School incorporan escape ante depredadores. El terreno y Waves pasan a dar soporte a la galería, la navegación por varios puertos y la flotación multipunto de Frigate. El vidrio de la galería pertenece a una estructura abierta en ambos extremos, independiente de la antigua pecera. Los nuevos mapas físicos se documentan en [assets y licencias](ASSETS_Y_LICENCIAS.md).

Se verificaron los SHA-256 finales contra los originales.

- ACUARIO-3D.zip — 65DB8857F4B6D224B914B156B32D55D77FF6FE874C69B01873F026CFF6E678B4
- Isla del Molino.rar — 2BA1F4329730F718D10C62757FB545EBE34D9223ECDA241658F9681B84422862

## Recursos de V1

La escena, el sonido, los iconos SVG y la textura de profundidad se generan localmente. No se empaquetan los PNG de la referencia, fuentes remotas, modelos descargados ni muestras externas. Se usa Three.js y sus módulos oficiales de fusión de geometrías, ayuda de normales y pase de pantalla completa, bajo licencia MIT disponible en aqua3d/node_modules/three/LICENSE tras instalar. Vite, Vitest, Playwright y Prettier se usan durante desarrollo. Las versiones se fijan en package-lock.json.
