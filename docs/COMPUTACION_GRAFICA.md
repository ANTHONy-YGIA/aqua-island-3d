# Fundamentos de computación gráfica en V2

## Espacios y transformaciones

El sistema es diestro con Y vertical y metros como escala. Una posición local pasa por la matriz de modelo M, la inversa de la cámara V y la proyección perspectiva P. Tras calcular P V M p se divide por w para obtener coordenadas normalizadas de dispositivo. La cámara de Three.js observa en −Z. Explorer adapta la orientación del objeto auxiliar de mirada mediante una rotación π alrededor de Y. Interpola posición y campo visual y usa slerp entre cuaterniones para cambiar de modo.

En el molino, el rotor es hijo de la torre y las aspas son hijas del rotor. La rotación dependiente del viento se aplica una sola vez al grupo. En Aurora, p_mundo = M_barco p_cubierta. Para un desplazamiento de marcha se aplica la rotación inversa antes de probar límites locales. La traslación afecta a puntos y no a vectores de dirección.

## Modelado y geometría diferencial

- Los índices de dos triángulos por celda enlazan la rejilla del terreno. El gradiente estimado por diferencias centrales define las normales de sus vértices.
- El túnel barre una sección elíptica sobre una función de X. Las elipses también permiten evaluar interior y exterior sin lanzar rayos por toda la escena.
- El perfil Catmull-Rom de tiburones y delfines interpola radio, centro y eje longitudinal. Girar los radios alrededor del eje forma anillos que se conectan con índices. En las mantarrayas el semiancho normalizado regula el perfil alar.
- Las normales de Gerstner nacen del producto cruz de derivadas paramétricas. Los mapas normales cambian la respuesta local a la iluminación sin aumentar la silueta del terreno.

## Iluminación y materiales

MeshStandardMaterial define una respuesta microfacetada con rugosidad. El mapa de oclusión atenúa luz indirecta en cavidades. El mapa de color se decodifica a espacio lineal, se combina con iluminación y se aplica la transformación tonal en la salida. Para las superficies transparentes, la contribución especular aumenta en ángulos rasantes mediante F ≈ F₀ + (1 − F₀)(1 − N·V)⁵. El vidrio y el agua usan distintos F₀.

La aproximación de Beer-Lambert por canal I(d) = I₀ exp(−σd) atenúa el rojo antes que el azul. Una contribución ambiental simula luz dispersada en el camino. Frente al cristal, la longitud del segmento de agua se estima descontando espacio de aire. El observador seco mantiene una referencia nítida en barandillas y suelo.

## Visibilidad, animación y selección

La prueba de profundidad resuelve opacos. Las capas translúcidas se ordenan y dejan la escritura de profundidad desactivada. El corte realiza una sola proyección del mundo, compuesta por regiones de pantalla. El frustum descarta teselas invisibles y las instancias agrupan organismos con geometría compartida.

El shader de aletas evalúa una deformación dependiente del tiempo y la distancia al eje corporal. Los brazos de pulpo usan mallas con pesos e índices de huesos, clips y AnimationMixer. El movimiento colectivo se calcula en CPU con un paso fijo. Las tres escalas de movimiento son independientes.

En la selección se transforma el puntero a (2x/ancho − 1, 1 − 2y/alto). Raycaster proyecta el rayo y obtiene la primera intersección visible entre objetos registrados. Un identificador de instancia permite recuperar un pez en el lote y seleccionar su velocidad, trayectoria o cardumen.

## Experimentos reproducibles

| Pregunta | Experimento | Resultado que se debe observar |
|---|---|---|
| ¿Qué aporta la normal? | Seleccionar el molino y activar normales y caja | El sentido de los segmentos cambia con la superficie |
| ¿Cómo se comparte el oleaje? | Ver Aurora, activar flotabilidad y modificar dirección y altura | Cuatro apoyos se desplazan en Y y el casco cambia de orientación |
| ¿Cómo distinguir profundidad e inmersión? | Caminar al centro con G y W y luego visitar el arrecife | Puede haber profundidad positiva bajo techo sin filtro de buceo |
| ¿Cómo se organiza un grupo? | En 3, activar fuerzas Boids y desactivar sus reglas | Desaparecen separación, alineación y cohesión. Permanecen hábitat, depredadores y alimento |
| ¿Qué se calcula en GPU? | Alternar deformación y vegetación en T | Se detienen deformaciones de vértices mientras las trayectorias continúan |
| ¿Cómo se reduce el trabajo? | Comparar perfiles en la misma vista | Varían tamaño de destino, sombras, geometría de agua y partículas |
