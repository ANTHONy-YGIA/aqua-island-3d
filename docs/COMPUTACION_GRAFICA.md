# Fundamentos de computación gráfica

La simulación utiliza la rasterización WebGL2 de Three.js. Los ejemplos se pueden comprobar modificando el proyecto o activando T durante la ejecución.

| Fundamento | Implementación | Comprobación |
|---|---|---|
| Vectores y productos | Boids calcula diferencias, medias y longitudes. Explorer obtiene la dirección lateral con producto vectorial. El agua usa productos escalares. | Activa velocidades y fuerzas en buceo. |
| Traslación, escala y rotación | geometries/kit.js transforma geometrías locales y construye matrices para InstancedMesh. | Observa palmeras que comparten geometría con distintas proporciones. |
| Jerarquía y marcos | Landmarks coloca el molino sobre el terreno, el rotor en la torre y los brazos en el rotor. | El buje mantiene su centro cuando giran las aspas. |
| Coordenadas homogéneas | El vértice del agua forma vec4(pos,1). Un punto incorpora la traslación. Una dirección homogénea con w = 0 la omite. | Compara el desplazamiento de posición con la orientación de la normal. |
| Modelo, vista y proyección | Surface calcula modelMatrix × instanceMatrix × posición local. water.vert.glsl ya trabaja en espacio mundial, con modelo identidad. Aplica projectionMatrix × viewMatrix. | Cambia la órbita sin alterar las distancias entre objetos. |
| Perspectiva | Explorer usa planos 0,055 y 420, campo vertical normal de 45° y aspecto de la ventana. La GPU divide por w antes de pasar a coordenadas de pantalla. | Compara el tamaño aparente de la puerta y el faro al acercarte. |
| Indexación | Terrain edita los vértices de PlaneGeometry conservando índices. Las hojas conectan columnas de tres vértices. Parts convierte a triángulos independientes para fusionar piezas rígidas. | Activa la malla de alambre. |
| Normales | computeVertexNormals reconstruye el relieve. La derivada de las ondas genera la normal del mar. Los materiales Lambert de Three.js aplican sus transformaciones de normales. | Selecciona la torre y activa Normales. |
| Interpolación | Mezcla exponencial del clima, curva Catmull-Rom de cine, slerp de orientaciones y atributos interpolados entre vértices. | Cambia a Tormenta y mira la transición. |
| Iluminación ambiental, difusa y especular | Luz hemisférica de cielo y suelo, términos Lambert, luz direccional solar o lunar, dos luces puntuales nocturnas y reflejo especular del océano. | Alterna Día, Ocaso y Noche. |
| Materiales y textura | Colores por vértice, color de instancia, batimetría de un canal, color reflejado y trama procedural de arena. | Cambia color y opacidad. Compara el material de normales. |
| Transparencia | El agua prueba profundidad, no escribe profundidad y compone con alfa. La estela y los puntos se ordenan después. | Reduce opacidad para ver los pilotes. |
| Reflexión y refracción | Cámara simétrica, proyección al mapa de reflejo, Fresnel y muestreo de batimetría desplazado por refract. | Alterna reflejos en calidad Media o superior. |
| Rasterización y profundidad | La GPU convierte triángulos en fragmentos, interpola atributos y oculta superficies posteriores mediante el búfer de profundidad. | Rodea el molino para ver qué piezas tapa. |
| Descarte de caras | El suelo utiliza FrontSide, la esfera del cielo BackSide y el océano DoubleSide. | Mira el agua desde abajo. |
| Programas de GPU | Los vértices desplazan olas, hojas y aletas. Los fragmentos calculan cielo, brillo, espuma, absorción, cáusticas y composición. | Véase [SHADERS](SHADERS.md). |
| Generación y animación procedurales | Ruido interpolado, semillas deterministas, ramificación recursiva, jerarquía de alas, variación temporal sinusoidal y reglas de grupo. | Compara el paisaje al recargar y al dejar transcurrir tiempo. |
| Partículas y tiempo real | Buffers de puntos con movimiento modular para lluvia, burbujas y suspensión. Mallas instanciadas para alimento y estela. | Alterna partículas y revisa el contador. |
| Presupuesto de GPU | Geometrías fusionadas, instancias, visibilidad por distancia, límites de resolución, pases condicionados y perfil adaptativo. | Compara llamadas y triángulos entre vistas. |

## Límites de las ayudas

Los vectores de las normales y la caja se calculan sobre la geometría de CPU y la matriz de la pieza elegida. El aleteo y el viento se aplican después, en GPU. El material de normales sustituye temporalmente los materiales del mundo, por lo que tampoco aplica esas deformaciones. La malla de alambre afecta a los materiales Lambert de geometría, no a los efectos de pantalla.
