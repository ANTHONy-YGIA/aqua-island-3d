# Aqua Island 3D V2 · Ocean Exploration

Dos islas, una galería submarina de cristal y una fragata de tres mástiles en una sola escena de Three.js y WebGL2. El mismo oleaje mueve los barcos, determina cuándo se sumerge la cámara y alimenta el shader del mar.

![Isla del Molino y fragata Aurora](docs/capturas/v2/panorama.png)

## Primera exploración

Pulsa **M** para desplegar la carta. Las marcas numeradas son accesos de cámara explícitos. También puedes moverte directamente por el mundo.

- **G**, luego **W** durante unos 16 segundos, lleva desde la Isla del Molino a la estación. Detente a 36 m y arrastra hacia arriba y a un lado para observar los tiburones. **S** permite volver con la orientación inicial.
- **B** deja al visitante en el muelle. Camina recto por la pasarela hasta el centro de la cubierta y pulsa **J** cuando aparezca la indicación del timón. **K** selecciona directamente la fragata. El mapa también permite elegir el velero Brisa.
- **3** abre el arrecife. Con **C** y **O** visitas las entradas de la cueva y el pecio. **L** enciende la linterna. **X** muestra el corte del océano.
- **6** inicia el recorrido. **H** oculta los controles. **T** abre las métricas y demostraciones de gráficos.

![Observatorio del canal](docs/capturas/v2/tiburones.png)

## Ejecución

En Windows se usaron Node.js 26.13.0, npm 11.20.0 y Brave con aceleración gráfica. Todos los comandos de npm se ejecutan desde la carpeta `aqua3d/`. Desde la raíz del repositorio, para desarrollo ejecuta

```sh
cd aqua3d
npm install
npm run dev
```

Con las dependencias ya instaladas basta con iniciar Vite. Abre la dirección que indique la terminal, normalmente [localhost en 5173](http://localhost:5173). Para servir la compilación estática desde [dist](dist/) usa

```sh
npm run build
npm run preview
```

La dirección habitual es [127.0.0.1 en 4173](http://127.0.0.1:4173/). Se requiere HTTP para los módulos y mapas. Los recursos de ejecución se sirven localmente. Para verificar el proyecto ejecuta

```sh
npm run test
npm run test:e2e
```

Playwright lanza su propio servidor en 127.0.0.1, puerto 4188. Prioriza Brave en su ruta de Windows, luego Edge y por último Chromium de Playwright. En ese último caso se instala el navegador con `npx playwright install chromium`. Las pruebas actualizan la evidencia de V2. Las mediciones dependen del adaptador real, de la escena y de la frecuencia de presentación.

## Guías

| Para | Documento |
|---|---|
| Recorrer el mundo | [Controles](docs/CONTROLES.md) y [sustentación](docs/SUSTENTACION.md) |
| Revisar el diseño | [Arquitectura y diagramas](docs/ARQUITECTURA.md), [algoritmos](docs/ALGORITMOS.md), [GLSL](docs/SHADERS.md) y [fundamentos](docs/COMPUTACION_GRAFICA.md) |
| Reproducir resultados | [Pruebas](docs/PRUEBAS.md), [rendimiento](docs/RENDIMIENTO.md) y [capturas](docs/capturas/v2/) |
| Rastrear el desarrollo | [Plan](docs/PLAN_V2.md), [progreso](docs/PROGRESO.md), [cambios y límites](docs/CHANGELOG_V2.md) |
| Consultar procedencia | [Análisis de los originales](docs/ANALISIS_ORIGINAL.md), [trazabilidad](docs/TRAZABILIDAD.md) y [licencias](docs/ASSETS_Y_LICENCIAS.md) |

## Restauración de V1

La etiqueta local `aqua-v1` identifica el commit `cf5dd40`. Para consultar aquella versión sin modificar los archivos actuales, usa `git show aqua-v1:README.md` o `git diff aqua-v1:src HEAD:aqua3d/src`. Para recuperar el árbol completo en otra carpeta vacía usa, desde `aqua3d/`, `git clone --branch aqua-v1 --single-branch .. ../../Aqua-V1-recuperada` y reinstala las dependencias allí. Los dos comprimidos originales se conservan por separado en `material/`, en la raíz del repositorio y fuera de Git.
