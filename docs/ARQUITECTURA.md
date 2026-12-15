# Arquitectura

## Límites e invariantes

Todo el mundo vive en una única instancia de THREE.Scene, con Y positivo hacia arriba, un metro por unidad y el mar en reposo en Y = 0. Los hijos del fondo marino pertenecen a un Group en esa misma escena. Solo hay una cámara de observación, más la auxiliar del reflejo. El pase final de inmersión transforma la imagen ya dibujada con un cuadrilátero de pantalla completa.

El punto de entrada crea Application y pinta el progreso entre tareas reales de arranque. Los porcentajes corresponden a hitos ponderados, no a bytes. No se bloquea el hilo con un segundo reloj para el agua o los peces.

## Arquitectura general

```mermaid
flowchart LR
  Usuario --> Input
  Usuario --> Hud
  Input --> Bus
  Hud --> Bus
  Bus --> Application
  Application --> World
  Application --> Explorer
  Application --> Debug
  Application --> Ambience
  World --> Scene
  Scene --> Graphics
  Explorer --> Graphics
  Graphics --> Canvas
```

## Componentes

```mermaid
flowchart TD
  World --> Environment
  World --> Sky
  World --> Ocean
  World --> Landmarks
  World --> Terrain
  World --> IslandFlora
  World --> Fleet
  World --> Reef
  World --> School
  World --> Particles
  Environment --> Waves
  School --> SpatialGrid
  Reef --> Rocks
  Rocks --> School
  Waves --> Fleet
  Waves --> Ocean
```

## Dependencias de código

```mermaid
flowchart LR
 main --> core
 core --> controllers
 core --> ui
 core --> audio
 core --> systems
 core --> world
 core --> entities
 core --> effects
 world --> shaders
 entities --> geometries
 entities --> height
 controllers --> height
 materials --> shaders
 systems --> config
 systems --> utils
 ui --> config
```

El fichero core/World.js compone los generadores de world/ con las entidades. Los sistemas sin estado son funciones de sus propios módulos. Por ejemplo, height.js es un servicio matemático de consulta sin necesidad de construir un objeto por colisión. La navegación de barcos queda en Fleet y la resolución de posición de cámara en Explorer. Ambos leen el mismo relieve.

## Clases principales

```mermaid
classDiagram
 class Application {
   start(load)
   action(a)
   frame(now)
   dispose()
 }
 class Graphics {
   resize(world,camera)
   draw(world,camera)
   capture()
   dispose()
 }
 class World {
   init(load)
   update(dt,real,explorer,ratio)
 }
 class Explorer {
   switch(mode,fish)
   update(dt,sim)
 }
 class Environment {
   update(dt)
   reset()
 }
 class Waves {
   sample(x,z,normal)
 }
 class School {
   populate()
   step(dt,camera,t)
   draw()
 }
 Application *-- Graphics
 Application *-- World
 Application *-- Explorer
 World *-- School
 World *-- Environment
 Environment *-- Waves
 Explorer --> World
```

## Inicialización

```mermaid
sequenceDiagram
 participant M as main
 participant A as Application
 participant W as World
 participant G as Graphics
 M->>A: start
 A->>G: crear renderer y escena
 A->>W: init
 W->>M: batimetría lista
 W->>M: costa y barcos listos
 W->>M: arrecife y fauna listos
 A->>A: entrada, HUD y depuración
 A->>G: resize y primer render
 A->>M: ocultar carga
```

## Ciclo de renderizado

```mermaid
flowchart TD
 RAF[requestAnimationFrame] --> Delta[Limitar delta y aplicar pausa]
 Delta --> Env[Clima, viento y fases]
 Env --> Anim[Molino, aves, barcos y fauna]
 Anim --> Fixed{Acumulador mayor o igual a 1/45 s}
 Fixed -->|Sí| Step[Paso de Boids]
 Step --> Fixed
 Fixed -->|No| Cam[Control de cámara e inmersión]
 Cam --> Effects[Luz, partículas, audio y ayudas]
 Effects --> Mirror[Reflejo si procede]
 Mirror --> Render[Escena en canvas o textura]
 Render --> Post[Composición si hay buceo o corte]
 Post --> Stats[HUD y calidad adaptativa]
 Stats --> RAF
```

## Comunicación entre sistemas

```mermaid
sequenceDiagram
 participant H as Hud
 participant B as Bus
 participant A as Application
 participant W as World
 participant S as School
 H->>B: setting con clave fish
 B->>A: notificar cambio
 A->>A: cancelar seguimiento previo
 A->>S: populate
 A->>W: update
 W->>S: step y draw
 A->>H: actualizar estadísticas
```

## Decisiones y responsabilidad sobre recursos

- Composición de objetos. Los nodos de transformación representan piezas físicas. Los datos de cada pez se mantienen fuera del árbol para poder usar instancias.
- Inyección por constructor. Application pasa la escena a World y las teclas a Explorer. Los materiales y el modelo ambiental se comparten explícitamente.
- Observador local con EventTarget. El bus lleva intenciones de entrada y cambios de estado. El bucle llama directamente a las actualizaciones en orden conocido.
- Graphics agrupa la propiedad de escena, renderer, render target de inmersión, resolución y selección de perfil. Ocean conserva la textura de batimetría y el destino del reflejo. Esto evita clases de gestión vacías.
- Los listeners usan AbortController. Al salir sin caché de navegación o al sustituir el módulo se cancela el cuadro pendiente, se cierra Web Audio y se liberan geometrías, materiales, instancias, sombras, texturas y destinos. Los recursos compartidos se deduplican con Set.
- Añadir una especie requiere ampliar la tabla de School, definir su geometría y verificar tamaño, velocidad y cantidad máxima. Nuevos climas se expresan por nubosidad, niebla, viento y precipitación en config/settings.js.
