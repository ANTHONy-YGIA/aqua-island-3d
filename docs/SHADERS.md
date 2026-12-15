# Shaders y pasos de renderizado

Vite importa los archivos GLSL con el sufijo ?raw. Three.js aporta matrices, atributos, funciones de conversión y las declaraciones de su pipeline. Las extensiones de MeshLambertMaterial conservan luces y sombras y se distinguen por customProgramCacheKey.

| Fuente | Entradas principales | Resultado |
|---|---|---|
| src/shaders/noise.glsl | Coordenadas 2D | Hash, ruido interpolado y cinco octavas con rotación y escala. Se concatena con cielo y mar. |
| sky.frag.glsl y Sky.js | Dirección, sol, luna, hora, nubosidad, horizonte y destello | Gradiente vertical, discos celestes, halos, campo de estrellas por celdas esféricas y nubes animadas. |
| water.vert.glsl | bands[3], mirrorVP y posición | Suma de alturas, derivadas XZ, posición de clip y coordenada proyectiva del reflejo. |
| water.frag.glsl | Normal, batimetría, reflejo, tinte, viento, atmósfera y cámara | Rugosidad fina, color por profundidad, transparencia, reflejo, brillo y espuma costera y de crestas. |
| caustic.glsl y Surface.js | Posición mundial, tiempo, luz y orientación del viento | Ondulaciones de arena, red luminosa animada sobre geometría sumergida y absorción por canal. |
| Surface.js, etapa de vértices | Posición local, matriz de instancia y gl_InstanceID | Flexión de frondas y algas, nado con amplitud creciente hacia la cola y fases individuales. |
| Particles.js | Coordenadas sembradas, tiempo, tipo e intensidad | Reciclaje vertical y tamaño en perspectiva. gl_PointCoord define círculos, anillos y trazos de lluvia. |
| dive.frag.glsl y Graphics.js | Textura de color, grado de inmersión, profundidad, luz y tiempo | Distorsión de UV, absorción RGB, haces, viñeta y línea de agua del modo de corte. |

## Recorrido de un píxel de agua

1. El vértice calcula la suma de tres ondas. El fragmento normaliza la pendiente interpolada y agrega una perturbación multiescala. Se invierte la normal al ver la cara posterior.
2. La máscara del lecho indica cuán cerca está la arena. El vector obtenido con refract desplaza una segunda consulta a esa máscara. El fondo real se ve por mezcla alfa. Esta aproximación no deforma la silueta de cada objeto sumergido.
3. Si hay reflejo planar se invierte la posición vertical de la cámara y su dirección de mirada, se excluyen el agua y el grupo submarino y se recorta la escena cerca de Y = 0. La proyección divide XY entre W y remapea a UV. Se distorsiona la muestra con la normal. Sin ese pase se usa la aproximación del cielo.
4. Fresnel aproxima la reflectancia mediante 0,035 + 0,94(1 − max(N·V,0))^3,7. Una potencia de 164 concentra el reflejo solar. Un segundo lóbulo estilizado aporta destellos. Dos máscaras generan espuma en poca profundidad y en las crestas altas.
5. La cámara sumergida renderiza primero en una textura lineal y compone con FullScreenQuad. La conversión de salida a sRGB se realiza al escribir en pantalla. La absorción reduce el rojo antes que el azul.

## Alcance

Las cáusticas combinan senos y deformaciones de dominio. Los haces son bandas angulares en pantalla. No se resuelve transporte volumétrico, trazado de rayos ni conservación física de energía. La orientación de las bandas depende del sol y su intensidad de clima y profundidad. La línea de corte es ilustrativa. La detección de inmersión normal usa las ondas en coordenadas mundiales.
