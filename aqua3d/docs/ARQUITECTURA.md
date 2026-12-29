# Arquitectura de Ocean Exploration

Las rutas se entienden desde aqua3d/src/. Toda la aplicación comparte un único WebGLRenderer, una Scene y una cámara principal. La cámara especular de Ocean se limita a una pasada auxiliar. El HUD se dibuja en DOM y la carta usa un lienzo 2D independiente del render 3D.

## 1. Vista general

```mermaid
flowchart LR
  main --> Application
  Application --> Graphics
  Graphics --> Scene
  Application --> World
  World --> Scene
  Application --> Explorer
  Application --> Hud
  Application --> Ambience
  Application --> Debug
  Input --> Bus --> Application
  Hud --> Bus
```

[Application](../src/core/Application.js) crea ajustes, ciclo de vida y bus. [World](../src/core/World.js) recibe la escena y los ajustes. El simulador no conecta servicios externos ni mantiene varios mundos por modo de cámara.

## 2. Componentes del archipiélago

```mermaid
flowchart TD
  World --> Environment --> Waves
  World --> Surface --> Textures
  World --> Tierra[Terrain, IslandFlora, Landmarks y Station]
  World --> Tunnel
  World --> Mar[Ocean, Sky y Particles]
  World --> Fleet --> Frigate
  World --> reefLayer
  reefLayer --> Fondo[Reef y Discoveries]
  reefLayer --> Fauna[School, Pelagic y Benthos]
```

En tierra, height.js proporciona una superficie común para las dos islas y seis islotes. Las teselas de 32 m permiten descarte por frustum. Los anillos montañosos de Sky solo completan el horizonte lejano. La galería se construye en coordenadas mundiales. La estación, los miradores y la cabina tienen marcos locales.

## 3. Dependencias geométricas

```mermaid
flowchart LR
  Terrain --> height
  IslandFlora --> height
  height --> regions
  height --> places
  regions --> Environment
  Tunnel --> regions
  Collision --> regions
  Collision --> height
  Collision --> Frigate
  Frigate --> places
  Frigate --> height
  Chart --> height
  Tour --> regions
```

El eje y las secciones nacen en [regions.js](../src/physics/regions.js). Las funciones se comparten con suelo, barrido, rutas y colisión. Las máscaras de agua y partículas en GLSL aproximan estas ecuaciones. Cambiar la sección exige revisar ambas máscaras.

## 4. Clases principales

```mermaid
classDiagram
  class Application {
    start(load)
    action(a)
    frame(now)
    dispose()
  }
  class World {
    init(load)
    update(dt, real, explorer, ratio)
  }
  class Explorer {
    visit(key)
    board()
    move(dt)
    update(dt, sim)
  }
  class Collision {
    deck
    resolve(ex, p, next, walk, dt)
  }
  class Graphics {
    resize(world, camera)
    draw(world, camera)
    capture()
  }
  class Frigate {
    points
    port
    dock()
    update(e, dt, keys)
  }
  Application *-- Graphics
  Application *-- World
  Application *-- Explorer
  Explorer *-- Collision
  Explorer --> World
  World *-- Fleet
  Fleet *-- Frigate
  World *-- Environment
  Environment *-- Waves
```

## 5. Ciclo por fotograma

```mermaid
sequenceDiagram
  participant A as Application
  participant W as World
  participant E as Explorer
  participant G as Graphics
  participant H as Hud
  A->>W: update con tiempo simulado y tiempo de cámara
  W->>W: ambiente, materiales, edificios, flota y fauna
  loop acumulador de 1/45 s
    W->>W: School.step
  end
  W->>E: update y resolución de movimiento
  W->>W: región, cielo, linterna, partículas y visibilidad
  A->>A: Ambience y Debug
  A->>G: draw
  opt reflejo visible
    G->>G: cámara espejo y recorte
  end
  G->>G: escena directa o buffer y composición
  A->>H: posición, hora, mapa y métricas
  A->>A: evaluar adaptación y solicitar siguiente cuadro
```

El incremento se limita a 120 ms. Pausar entrega cero a la simulación y mantiene interacción de cámara. Los animales no registran bucles propios.

## 6. Comunicación

```mermaid
flowchart LR
  Input -->|key, drag, zoom, pick| Bus
  Hud -->|setting, mode, action| Bus
  Bus --> Application
  Application -->|pick| Interaction
  Interaction -->|objeto y posible instanceId| Debug
  Application -->|ficha| Hud
  Application -->|cambio de perfil| Graphics
  World -->|región común| Ambience
  World -->|profundidad y humedad| Graphics
```

Los eventos de EventTarget coordinan acciones discretas. Estado de simulación y posiciones se consultan directamente durante el cuadro. Interaction conserva referencias a objetos seleccionables y resuelve peces por instancia.

## 7. Regiones ambientales

```mermaid
flowchart TD
  P[Posición y altura Gerstner] --> C{Corte o cubierta}
  C -->|sí| D[Región especial seca]
  C -->|no| T{Dentro del barrido}
  T -->|sí| A[Interior seco según cota]
  T -->|no| H{Casa o estación}
  H -->|sí| I[Interior seco]
  H -->|no| W{Inmersión mayor que 0.5}
  W -->|sí| M[Cueva, pecio u océano abierto]
  W -->|no| L[Exterior terrestre o marítimo]
```

El estado continuo wet mezcla en la superficie. La profundidad se conserva dentro del túnel. Su material interior excluye la niebla, mientras el exterior sigue atenuándose. Ver [shaders](SHADERS.md).

## 8. Océano

```mermaid
flowchart LR
  Ajustes --> Environment --> Waves
  Waves -->|bands y chop| Vertex[water.vert.glsl]
  Vertex --> Fragment[water.frag.glsl]
  Terrain -->|batimetría| Fragment
  Ocean -->|reflejo planar| Fragment
  Waves -->|sample| Casco[floatShip y floatBoat]
  Waves -->|sample| region
  Waves -->|sample| Estela
```

## 9. Animación y conducta

```mermaid
flowchart LR
  Pelagic -->|predators| School
  School --> SpatialGrid --> flock
  flock --> steer
  Alimento --> steer
  Obstáculos --> steer
  steer --> constrain --> InstancedMesh
  Benthos --> AnimationMixer --> SkinnedMesh
  Surface -->|vértices| Aletas
```

## 10. Navegación y colisiones

```mermaid
flowchart TD
  Explorer --> Collision
  Collision --> Marcha[walkHeight, puertas, obstáculos y túnel]
  Collision --> Buceo[diveBlocked y fondo]
  Marcha -->|pasarela con amarre| Cubierta[deckHeight local]
  Cubierta -->|localToWorld| Cámara
  Cubierta -->|J junto al timón| Fleet
  Fleet --> Frigate --> canSail
  Frigate --> floatShip --> Cubierta
  Frigate -->|N| dock
  dock -->|amarre válido| Marcha
```

## 11. Gestión de recursos

```mermaid
flowchart LR
  Textures -->|Promise.all| Surface
  Parts -->|mergeGeometries| Mesh
  Repetición --> InstancedMesh
  Graphics -->|resize| Buffer[RenderTarget de composición]
  Ocean -->|resize| Mirror[RenderTarget de reflejo]
  Application -->|dispose| AbortController
  Application -->|dispose| Recursos[Texturas, esqueletos, audio y destinos]
  Graphics -->|dispose| Escena[Geometrías y materiales compartidos]
```

La primera carga espera los doce mapas. Cambiar de perfil renueva la geometría del agua y ajusta los destinos. El reinicio reajusta los sistemas dentro de la escena. La destrucción cancela el cuadro, elimina escuchas y libera recursos GPU explícitos.
