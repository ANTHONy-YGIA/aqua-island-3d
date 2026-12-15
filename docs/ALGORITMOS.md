# Algoritmos y supuestos

## Simulación ambiental

```mermaid
flowchart LR
 Reloj --> Hora
 Hora --> Sol
 Hora --> Luna
 Sol --> Iluminacion
 Luna --> Iluminacion
 Clima --> Nubes
 Clima --> Lluvia
 Clima --> Niebla
 Clima --> Viento
 Viento --> Palmeras
 Viento --> Molino
 Viento --> Ondas
 Ondas --> Cascos
 Ondas --> Inmersion
 Iluminacion --> Mar
 Iluminacion --> Fondo
 Inmersion --> Audio
 Lluvia --> Audio
```

En systems/Environment.js, el reloj solar avanza dt × rate / 60 horas módulo 24. A velocidad 1× transcurre un minuto simulado por segundo. La fase solar es 2π(hora − 6)/24. Se suaviza el seno en el intervalo [−0,16, 0,24] para obtener un factor diurno. Los recorridos del sol y la luna se estilizan para el encuadre. No se calculan efemérides.

El vector climático converge a su destino por x + (objetivo − x)(1 − exp(−1,25 dt)). Dos senos a 0,7 y 1,9 rad/s modulan el viento. Con lluvia suficientemente intensa se producen pulsos de luz y ruido grave. No hay predicción meteorológica.

## Batimetría y costa

world/island/height.js deforma la distancia elíptica con ruido de valores interpolado y un seno. Suma elevaciones gaussianas, una pendiente rocosa al norte y funciones smoothstep para playa, plataforma y descenso hasta unos 18 m. La misma consulta coloca árboles y estructuras y restringe la marcha, el nado y la navegación. Terrain toma muestras en 232 × 232 celdas, estira la periferia para cubrir el horizonte y almacena una profundidad normalizada en un canal. El color varía con altura, ruido y pendiente estimada. La huella sinuosa del camino se reutiliza para excluir vegetación y colocar las cercas.

La textura usa una codificación suavizada de altura. Es una máscara visual, no una medición lineal en metros. La malla interpola entre muestras y puede diferir ligeramente de la función continua.

## Oleaje y cascos

Para cada dirección unitaria d, longitud λ y frecuencia relativa f, k = 2πf/λ. Se integra la fase φ con incremento sqrt(9,81 k) × velocidad × dt y reducción módulo 2π. La amplitud resulta de multiplicar la base por el control de altura y por (0,26 + 0,93 viento).

- θᵢ = kᵢ dᵢ · (x,z) − φᵢ
- h = Σ Aᵢ sen(θᵢ)
- ∇h = Σ Aᵢ kᵢ dᵢ cos(θᵢ)
- N = normalizar(−∂h/∂x, 1, −∂h/∂z)

CPU y GLSL reciben los mismos vectores de cuatro componentes (kx, kz, amplitud, fase). Fleet coloca el centro en h y premultiplica el giro de rumbo por el cuaternión que alinea +Y con N. Esto produce cabeceo y balanceo. El modelo es tangente en un punto, por lo que los extremos del casco pueden cortar una cresta corta. Se comprueba el siguiente centro y un punto adelantado en el sentido de avance. Se excluyen fondo superior a −1,25 m, el muelle y el exterior del radio de 79 m.

## Comportamiento de peces

```mermaid
flowchart TD
 P[Estado común al inicio del paso] --> Hash[Reconstruir índice 3D]
 Hash --> Near[Consultar 27 celdas]
 Near --> S[Separación]
 Near --> A[Alineación]
 Near --> C[Cohesión]
 S --> F[Suma ponderada]
 A --> F
 C --> F
 Home[Hábitat y profundidad] --> F
 Food[Alimento, cámara y rocas] --> F
 F --> Cap[Limitar aceleración]
 Cap --> V[Integrar y limitar velocidad]
 V --> B[Corregir fondo y superficie]
 B --> M[Matriz de instancia y aletas]
```

entities/fish/Boids.js usa celdas cúbicas de 3,6 m. El índice entero linealiza coordenadas con separación de 256 por eje dentro del dominio acotado. Se consulta la celda propia y sus 26 vecinas. Para distancias al cuadrado inferiores a 0,95 se acumula 1,6(p − vecino)/(d² + 0,013). Hasta d² < 12 y dentro del mismo grupo se añaden 0,88(velocidad media − v) y 0,54(centro − p).

La fuerza de hábitat oscila alrededor de un centro por grupo. Se suman evasión del usuario a menos de 2,5 m, obstáculos indexados, corrección anticipada de fondo y atracción por comida a menos de 12 m durante ocho segundos. Las reglas base se conservan por separado para la visualización. La fuerza total se limita a 4,8 antes del paso semimplícito de 1/45 s. Primero se calculan todas las fuerzas, después se integra la población. Las cinco variantes tienen talla y velocidad distintas. Se acota la posición vertical con relación al nivel medio y al lecho.

El coste esperado es O(N + pares cercanos) para una densidad moderada. Si todos los agentes se concentran en una sola celda, el peor caso vuelve a ser cuadrático. No se modelan metabolismo, reproducción ni relaciones tróficas.

## Inmersión y corte

```mermaid
flowchart LR
 XZ[Posición de cámara] --> H[Evaluar olas]
 H --> D[Altura local menos Y]
 D --> M[Profundidad positiva]
 D --> W[Smoothstep de transición]
 W --> Fog[Niebla y partículas]
 W --> Mix[Mezcla de audio]
 W --> Post[Distorsión y rayos]
 M --> Post
 M --> HUD
```

La transición usa un intervalo de −0,22 a 0,32 m. El render sigue activo durante la pausa para inspeccionar el mundo. El modo X coloca la cámara a nivel medio con campo de 65°, esconde la malla del agua y dibuja la separación ondulada en coordenadas de pantalla. Es una sección didáctica con niebla aproximada por distancia en la mitad inferior. El recorrido normal mantiene activa la superficie física.
