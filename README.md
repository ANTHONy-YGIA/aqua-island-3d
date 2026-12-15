# AQUA ISLAND 3D

Simulador interactivo de una isla y su entorno submarino para Computación Gráfica. Una sola escena WebGL2 reúne un molino, un puerto navegable, vegetación, cardúmenes, arrecife y ciclo ambiental. Las texturas, los modelos y los sonidos se generan en el equipo. No hay servicios remotos en ejecución.

![Panorámica del simulador](docs/capturas/panorama.png)

## Ejecutar en local

Se probaron Node.js 26.13.0 y npm 11.20.0 en Windows con Microsoft Edge. Para una instalación nueva utiliza Node 22.12+ de la rama 22, Node 24 o Node 26 y un navegador con WebGL2 y aceleración gráfica.

Desde la raíz del proyecto ejecuta

```bash
npm install
npm run dev
```

Abre la dirección local que imprima Vite, habitualmente [localhost en el puerto 5173](http://localhost:5173/). Con las dependencias ya presentes basta con el segundo comando. Para reproducir las versiones bloqueadas en una instalación limpia se puede usar `npm ci`.

### Producción

```bash
npm run build
npm run preview
```

Vite sirve la carpeta [dist](dist/) en [localhost en el puerto 4173](http://localhost:4173/) si está libre. El contenido de dist es estático y requiere un servidor HTTP para cargar los módulos. El build no incluye referencias, pruebas ni comprimidos. Para detener el servidor pulsa Ctrl+C en su terminal.

### Pruebas

```bash
npm run test
npm run test:e2e
```

Playwright usa Edge si lo encuentra en su ruta estándar de Windows. En equipos sin ese ejecutable instala su navegador con `npx playwright install chromium`. La suite funcional compila y levanta su propia vista previa en 127.0.0.1:4188. Debe estar libre ese puerto. Sobrescribe las capturas de validación y la muestra local de rendimiento.

## Explorar

- **1 a 6** alternan Orbital, A pie, Buceo, Libre, Velero y Cine.
- **X** permite ver tierra y mar en una sección. **3** lleva al arrecife. Alimenta con **F** o pulsa un pez para seguirlo.
- **WASD** desplaza la cámara manual o gobierna el velero. **E/Q** suben y bajan en Buceo o Libre. **V** alterna la cámara del barco y **Espacio** lo detiene.
- **T** abre el modo académico. **P** pausa, **R** restablece y **H** alterna el HUD.
- El reloj abre el ambiente. El altavoz habilita el audio sintetizado y la cámara descarga una imagen PNG del render. El icono de ayuda muestra todos los controles.

![Vista de corte con el arrecife y el molino](docs/capturas/corte.png)

## Organización

- [src](src/) contiene módulos ES. Application compone World, Graphics, Explorer, Input, Hud, Debug y Ambience. Los efectos submarinos y atmosféricos comparten Environment.
- [src/shaders](src/shaders/) contiene GLSL. Surface y Particles también incluyen código de GPU. Three.js es la única dependencia de ejecución.
- [referencias](referencias/) conserva las fuentes extraídas sin repositorios internos. Los dos comprimidos permanecen en la raíz y no se modificaron.
- [tests](tests/) incluye unidades y navegación automatizada. [docs/capturas](docs/capturas/) contiene 15 PNG reales y la medición de cadencia.
- [public](public/) incluye un icono propio y la [licencia de Three.js](public/THREE-LICENSE.txt). No se necesitan modelos, fuentes o pistas de terceros.

## Resultados y alcance

19 pruebas unitarias y 4 funcionales aprobadas. Se obtuvieron 31,44 FPS de media en calidad media a 1920 × 1080 con Intel UHD en Edge sin ventana. La meta de 60 FPS en la RTX 3050 requiere medición en esa GPU. Para hardware limitado usa Bajo o el ajuste adaptativo.

El reflejo es planar con resolución reducida. Refracción, cáusticas, haces de luz, flotación y corte son aproximaciones gráficas. La cámara libre puede cruzar estructuras y la marcha usa colisiones básicas. El sonido está silenciado hasta una acción del usuario.

## Documentación

| Tema | Lecturas |
|---|---|
| Origen | [Análisis](docs/ANALISIS_ORIGINAL.md) · [Trazabilidad](docs/TRAZABILIDAD.md) |
| Diseño | [Arquitectura y diagramas](docs/ARQUITECTURA.md) · [Algoritmos](docs/ALGORITMOS.md) |
| Curso | [Computación gráfica](docs/COMPUTACION_GRAFICA.md) · [Shaders](docs/SHADERS.md) · [Sustentación](docs/SUSTENTACION.md) |
| Uso | [Controles](docs/CONTROLES.md) · [Pruebas y capturas](docs/PRUEBAS.md) · [Rendimiento](docs/RENDIMIENTO.md) |
| Continuidad | [Progreso, decisiones y pendientes](docs/PROGRESO.md) |
