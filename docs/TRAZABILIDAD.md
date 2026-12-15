# Trazabilidad de la integración

Las rutas de origen parten de referencias/ACUARIO-3D o referencias/Isla del Molino. Las de destino parten de src/. Migración significa adaptación del algoritmo o del diseño visual al modelo de Three.js. Ningún módulo del simulador importa los antiguos motores.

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
| Isla · js/config/constants.js, WaveSystem y water.vert | systems/Environment.js y shaders/water.vert.glsl | Se mantienen direcciones, longitudes y amplitudes base de las tres ondas. Se unifican fase y pendiente analítica y se evita desplazar XZ. |
| Isla · water.frag | shaders/water.frag.glsl y world/ocean/Ocean.js | Se amplían Fresnel y brillo con reflejo planar, transparencia, batimetría y espuma. |
| Isla · WindSystem y DayNightCycle | systems/Environment.js y world/atmosphere/Sky.js | Ráfagas y trayectoria celeste adaptadas a hora controlable, clima, luz submarina y cielo procedural. |

## Desarrollo nuevo

El arrecife abierto por hábitats, corales ramificados, esponjas, estrellas, medusas, tortugas, faro, viviendas, vuelo de aves, vista de corte, seis modos, seguimiento por selección, comida, depuración de fuerzas, perfiles, mezcla de audio, pruebas y composición de inmersión forman parte de la integración nueva. Se descartaron la lámpara de la pecera, el vidrio, las boyas independientes del prototipo y el código de motores duplicado.

## Recursos

La escena, el sonido, los iconos SVG y la textura de profundidad se generan localmente. No se empaquetan los PNG de la referencia, fuentes remotas, modelos descargados ni muestras externas. Se usa Three.js y sus módulos oficiales de fusión de geometrías, ayuda de normales y pase de pantalla completa, bajo licencia MIT disponible en node_modules/three/LICENSE tras instalar. Vite, Vitest, Playwright y Prettier se usan durante desarrollo. Las versiones se fijan en package-lock.json.
