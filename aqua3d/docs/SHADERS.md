# Pipeline y shaders GLSL

## Materiales y luz

Three.js trabaja en espacio lineal. [Textures](../src/assets/Textures.js) marca el color difuso como sRGB y deja los datos de normales y ARM sin conversión de color. Hay repetición de UV y anisotropía solicitada de 4. La exposición se aplica mediante ACES Filmic en el render final. La luz direccional cambia de posición y color con el sol o la luna y recibe ayuda de una luz hemisférica. El faro, el molino, los paneles, las lámparas de los muelles y los vanos complementan el ciclo. La linterna es un SpotLight orientado por la cámara.

[Surface](../src/materials/Surface.js) amplía MeshStandardMaterial mediante onBeforeCompile. La clave de programa diferencia variantes. Las piezas fusionadas usan UV proyectadas según el eje dominante de la cara. Madera y roca leen el difuso, la normal OpenGL y la rugosidad y oclusión del ARM. En terreno, [ground.js](../src/materials/ground.js) mezcla tres juegos de mapas a dos escalas, pondera arena, camino, roca y vegetación, modula el albedo por oclusión y limita la rugosidad. [ground.glsl](../src/shaders/ground.glsl) reconstruye un marco tangente con derivadas de posición y UV.

El viento mueve frondas, copas y velas. Las algas ondulan con la altura. La deformación de los peces usa la fase de instancia. En tiburones aumenta con la distancia al hocico, en mantarrayas con la distancia al eje y en delfines predomina el desplazamiento vertical. La cascada usa coordenadas de superficie y tiempo para combinar flujo y espuma.

## Pasadas

1. Sobre el mar y con reflejo activado, Ocean refleja la cámara sobre Y = 0, excluye agua y capa submarina, activa el plano de recorte y evita regenerar sombras en esa pasada. Proyecta el resultado en el agua. En Medio puede reutilizarlo un cuadro con cámara inmóvil.
2. La escena principal dibuja la geometría opaca y las superficies transparentes. El agua tiene orden 1, el cristal 2, la estela 3 y las partículas 4. El agua y el cristal prueban profundidad sin escribirla.
3. En inmersión o corte, la escena pasa por un destino intermedio y un cuadrilátero de pantalla completa. En aire seco se omite ese paso. La captura PNG extrae solo el lienzo WebGL.

## Archivos de src/shaders

| Fuente | Operación |
|---|---|
| water.vert.glsl | Tres bandas compartidas, desplaza XYZ y deriva tangentes. La normal resulta de tz × tx. Calcula las coordenadas proyectadas del reflejo. |
| water.frag.glsl | Perturba la normal con ruido a varias escalas. Combina absorción por batimetría, reflexión, vector refractado para consultar el fondo, brillo especular, lacing costero y crestas. Invierte la normal por debajo y recorta el volumen de rampa que atraviesa la superficie. |
| glass.frag.glsl | Orienta la normal a la cámara y usa Fresnel de Schlick con F₀ = 0,04. El vector refractado con razón 0,668 modula el tinte. Una dirección de luz aproximada aporta brillo. La transparencia transmite la imagen de fondo. |
| caustic.glsl | Patrón móvil sobre superficies exteriores sumergidas y variación espacial de terreno. La contribución se atenúa con profundidad y nubosidad. |
| dive.frag.glsl | Atenuación exponencial por canal, rayos angulares desde la dirección del sol, viñeta y distorsión UV. El corte interpola la mitad inferior con una línea de agua oscilante. |
| sky.frag.glsl y noise.glsl | Gradiente celeste, bandas cálidas, nubes por ruido acumulado, discos, estrellas, relámpagos y transición al color de niebla. |

## Separación aire y agua

El interior de la galería utiliza un material con fog desactivado y trazos luminosos independientes. Con el observador bajo la superficie, la bóveda lejana y la niebla exterior adquieren el color del mar. El uniform airway aplica transmisión exp(−d σ / claridad) sobre materiales de objetos sumergidos tras descontar los primeros dos metros. El brillo de las cáusticas sigue activo en rocas y animales. Particles recorta un volumen conservador para mantener burbujas fuera del tubo y suspende la lluvia interior.

El cristal aproxima transmisión y reflexión. No traza rayos ni desplaza una segunda imagen refractada. El reflejo se calcula sobre el plano medio y la vista de corte es una composición ilustrativa de la escena real. El cielo procedural sustituye la necesidad de cargar mapas de entorno fijos para cada hora.
