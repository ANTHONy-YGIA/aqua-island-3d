# Algoritmos y simulación

## Relieve continuo

[height.js](../src/world/island/height.js) combina la plataforma del molino con dos dorsales, la cresta oriental, seis islotes y un canal profundo. La función radial incluye perturbación por ruido de valor a varias frecuencias. Un máximo une los relieves y los pesos suaves rebajan el fondo en la gruta, los accesos, la dársena y el pecio. Las planicies de puertas, puentes, senderos y miradores reducen pendientes imposibles.

[Terrain.js](../src/world/island/Terrain.js) divide 288 × 192 m en 54 teselas de 32 m con 48 divisiones por lado. Consulta h a ambos lados de cada vértice con δ = 0,38 m. La normal es la normalización de (h(x−δ,z)−h(x+δ,z), 2δ, h(x,z−δ)−h(x,z+δ)). La consulta fuera de los límites de una tesela evita saltos de normal en las costuras. Los colores guardan pesos de césped, roca y camino. Otra evaluación llena la batimetría de 576 × 384 con un byte por muestra entre −16 y 2 m. Las profundidades mayores se saturan solo en esa textura.

## Ondas Gerstner

[Environment.js](../src/systems/Environment.js) conserva tres bandas de longitudes base 11, 5,5 y 2,8 m y amplitudes 0,18, 0,09 y 0,045 m. La condición meteorológica, las ráfagas y los mandos ajustan la amplitud y dirección. Para una coordenada inicial u = (x,z), sea k el vector de onda, D su dirección unitaria y θ = k·u − fase. La fase avanza con Δt √(9,81 |k|) por el control de velocidad.

- Desplazamiento horizontal acumulado Σ Q A D cos θ.
- Desplazamiento vertical acumulado Σ A sin θ.
- Q = min(0,65, 0,52 / max(0,01, Σ A |k|)). La cota evita pliegues al aumentar viento y frecuencia.
- Para una consulta física en XZ ya desplazado, Waves.sample resta el error horizontal de cada aproximación al parámetro, hasta diez pasos o un residuo menor de 10⁻¹⁰. Waves.parametric proporciona la posición y, si se solicita, la normal derivada de dos tangentes.

El shader recibe los mismos cuatro valores por banda y Q. La malla finita interpola los vértices. La prueba de inversión usa el modelo continuo, de modo que la tolerancia no constituye una medición del error de rasterización.

## Galería y medios

La variable de avance es x entre 14 y 86. El eje lateral sigue 2 + 4,3 sen²(π saturar((x−30)/40)). Con d = min(x−14, 86−x), la cota vale 1,8 − 10,55 smoothstep(0,22,d) − 0,9 smoothstep(23,36,d). El piso central llega a −9,65 m. La señal indica los 72 m proyectados en X. La longitud sobre las rampas es superior.

[Tunnel.js](../src/world/tunnel/Tunnel.js) barre 144 tramos con una media elipse de 32 divisiones sobre paredes de 1,45 m. La elevación del arco es 2,35 m. El semiancho aumenta de 2,32 a 3,4 m junto a los bancos. El eje Catmull-Rom de inspección interpola muestras de esta función a la altura de los ojos. Las comprobaciones de volumen evalúan la elipse y el piso, sin consultar triángulos.

- En marcha la diferencia entre dos valores consecutivos del eje acompaña la curva. Los márgenes bloquean el cristal y la posición lateral sigue siendo controlable.
- En buceo se ensancha el volumen 0,29 m. Para peces se añade margen por cuerpo y se invierte la velocidad de penetración.
- region calcula primero la profundidad física. El estado seco fuerza wet a cero en el interior. El gráfico, el audio, las partículas y el HUD consultan ese resultado.

## Movimiento, exploración y embarcaciones

[Collision.js](../src/physics/Collision.js) divide desplazamientos en pasos de hasta 0,16 m. Evalúa cilindros para vegetación y edificios sólidos, vanos en casa y estación y superficies específicas de marcha. La altura ocular es 1,65 m. Las caídas terrestres se integran con g = 9,81 m/s² y límite de velocidad. La cueva usa una sección dependiente de Z. El pecio permite las aberturas de proa, popa y cubierta.

[Frigate.js](../src/entities/boats/Frigate.js) transforma cuatro puntos de casco al mundo. Promedia sus alturas para la traslación vertical. El cabeceo usa atan2 de la diferencia longitudinal sobre 14 m y el balanceo de la diferencia transversal sobre 5,08 m. Se aplica la orientación en orden YXZ. Los barcos pequeños alinean su eje vertical con la normal local mediante cuaternión.

La aceleración de Aurora es 3 m/s² antes del amortiguamiento, con límites de −3 y 10 m/s y giro suavizado hacia ±0,47 rad/s. Se prueban seis muestras de calado, límites, accesos y muelles, más la proximidad a los barcos pequeños en avance. Un amarre válido corrige la pose y habilita la pasarela. El peatón se expresa en el marco del barco, transforma el incremento por el cuaternión inverso y comprueba la cubierta antes de aplicar localToWorld. Esto evita acumular la deriva de las olas en los pies.

## Cardúmenes y depredadores

[Boids.js](../src/entities/fish/Boids.js) reconstruye celdas de 3,6 m y examina la celda propia y sus 26 vecinas. Para d² menor de 0,95, la separación aporta 1,6 Δp / (d² + 0,013). Dentro del mismo cardumen y con d² menor de 12, se suman 0,88 (velocidad media − velocidad actual) y 0,54 (centro − posición). Se agregan hogar móvil, profundidad, roca, alimento, cámara, suelo y galería.

Cada tiburón a menos de 6,2 m aporta el vector unitario de alejamiento multiplicado por 8,2 (1 − d/6,2). Después se limita la fuerza total a 4,8. El paso de 1/45 s calcula todas las fuerzas antes de mover a los peces. El coste esperado es proporcional al número de peces y sus vecinos locales, con peor caso cuadrático si todos ocupan la misma celda.

[Pelagic.js](../src/entities/fish/Pelagic.js) genera perfiles interpolados por anillos y patrullas elípticas con fases, cotas y velocidades distintas. Ajusta la altura por el fondo y el techo de la galería. Las diferencias sucesivas orientan los cuerpos. Los delfines ascienden al respirar y las rayas ondulan lateralmente. En [Benthos.js](../src/entities/fish/Benthos.js) cada brazo del pulpo tiene tres huesos y un mezclador. Cangrejos y medusas animan traslación y escala respectivamente.

## Tiempo y cine

Environment avanza la hora en Δt × tasa / 60 y amortigua cuatro valores de clima. Tour concatena una aproximación Catmull-Rom, el tramo analítico sobre el suelo y una salida Catmull-Rom. En los 63 segundos del ciclo se interpolan objetivos visuales y se aproxima la hora a 17,86 para el cierre. Al abandonar el modo se recupera la referencia temporal anterior.
