# Guía para la sustentación

## Demostración de siete minutos

1. **Continuidad del mundo, 45 s.** Abre la cámara orbital y gira el escenario. Pulsa X. Señala cómo los pilotes atraviesan la línea de referencia y la costa continúa bajo el agua. Explica que este modo es un corte gráfico didáctico. Pulsa 3 para cruzar la superficie real.
2. **Geometría, 60 s.** Vuelve a 1, selecciona la torre y abre T. Activa caja, normales y alambre sucesivamente. Localiza el origen del rotor en su buje y describe la composición de transformaciones del molino. Desactiva las ayudas.
3. **Agua y navegación, 75 s.** Selecciona 5 y avanza con W. Aumenta viento y altura de olas. Explica cómo la altura y el gradiente salen de las mismas tres fases. Detén el barco con Espacio. Compara el reflejo planar activado y desactivado en perfil Medio.
4. **Vida marina, 90 s.** En 3, abre el panel técnico. Muestra vectores de velocidad y fuerzas de Boids. Identifica rojo, amarillo y azul. Pulsa F, observa la agrupación y espera la dispersión. Selecciona un pez, sigue su movimiento y vuelve a Buceo.
5. **Ambiente, 60 s.** En Entorno desactiva el ciclo solar. Alterna Día y Ocaso bajo el agua, emerge con E y cambia a Tormenta. Señala el efecto compartido sobre visibilidad, aspas y oleaje. Compara Noche con cielo despejado.
6. **Coste y límites, 60 s.** Restablece con R y abre T. Diferencia tiempo entre cuadros de tiempo puro de GPU. Explica por qué el conteo de llamadas cambia con el pase del reflejo. Muestra el adaptador registrado en capturas/medicion.json.
7. **Cierre, 30 s.** Inicia 6, oculta el HUD con H y describe la trayectoria Catmull-Rom. Si se dispone de más tiempo, deja correr los 63 segundos del circuito.

## Preguntas previsibles

**¿Por qué no reutilizar directamente los motores?** Ambos administraban matrices, cámara, estado y renderizado. La reimplementación comparte el mismo árbol de transformaciones, el mismo reloj y el mismo renderer. Los modelos, ecuaciones y decisiones de diseño recuperados se detallan en [TRAZABILIDAD](TRAZABILIDAD.md).

**¿Cómo se sabe que los barcos siguen las olas?** Enseña Waves.sample y water.vert.glsl. Al derivar el seno aparece el coseno. La prueba de diferencias finitas contrasta ambas componentes de la pendiente. Otra prueba compara la altura del casco y su eje vertical con la muestra. La cubierta rígida no se deforma en cada ola.

**¿Qué hace eficiente a Boids?** En lugar de buscar en todo el conjunto, se examinan las 27 celdas próximas de una cuadrícula. El radio de interacción cabe en una celda de 3,6 m. El coste crece con los vecinos efectivamente consultados. Una concentración extrema mantiene un peor caso cuadrático.

**¿Dónde interviene la GPU?** El procesador principal calcula posiciones, índices y matrices. WebGL2 transforma vértices, rasteriza, interpola, prueba profundidad y ejecuta fragmentos. El shader de las aletas deforma vértices compartidos con una fase por instancia.

**¿Qué se aproxima?** Diferencia el reflejo planar de la refracción por desplazamiento de batimetría, la iluminación local de las cáusticas procedurales y las bandas de luz de una integración volumétrica. La física naval es una tangente local. La simulación representa comportamiento gráfico, no un modelo ecológico predictivo.

**¿Se alcanzaron 60 FPS?** La medición local de 120 intervalos dio 31,44 FPS en la Intel UHD a 1080p y calidad media. El resultado en una RTX 3050 requiere otra medición. No extrapoles a partir del nombre del perfil.

## Antes de exponer

Comprueba que el navegador tiene WebGL2, ejecuta la aplicación desde HTTP local y deja que termine la primera compilación de materiales. Prueba el sonido con el altavoz. Si el equipo de exposición cambia, verifica la cadencia en T y conserva las [capturas](PRUEBAS.md) como evidencia de los estados observados.
