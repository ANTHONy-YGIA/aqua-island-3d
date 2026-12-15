# Rendimiento medido

## Muestra local del 14 de diciembre de 2026

Playwright ejecutó Edge 159.0.4402.55 sin ventana, Windows, ANGLE Direct3D 11. WEBGL_debug_renderer_info identificó **Intel UHD Graphics 0x00009A68** incluso con preferencia de alto rendimiento. La prueba no utilizó la RTX 3050 indicada como objetivo.

| Condición | Valor |
|---|---|
| Resolución del búfer | 1920 × 1080 |
| Perfil y vista | Medio, orbital, soleado, 116 peces |
| Calentamiento tras seleccionar perfil | 1,8 s |
| Intervalos requestAnimationFrame | 120 |
| Media | 31,44 FPS · 31,80 ms por intervalo |
| Percentil 95 de intervalo | 33,60 ms |
| Lectura posterior del panel | 121 llamadas · 457 896 triángulos · 64 geometrías · 5 texturas |

Datos originales en [medicion.json](capturas/medicion.json). El promedio se obtiene dividiendo 120 entre el tiempo total en segundos. El panel muestra una media móvil de intervalos y los contadores de un único cuadro. Los intervalos miden cadencia observada por el navegador, no tiempo aislado de GPU. Los contadores varían cuando se reutiliza el reflejo. La medición incluye la simulación y el HUD. El panel de depuración se abrió después de la muestra.

La primera ejecución antes de limitar el detalle sumergido y reutilizar el reflejo registró 25,18 FPS y 1 096 642 triángulos en la lectura posterior. Otras muestras tras esos cambios dieron 28,69 y 29,76 FPS. La variación entre ejecuciones impide atribuir una ganancia exacta a una técnica individual. La meta de 60 FPS a 1080p sigue sin verificarse en la RTX 3050.

## Perfiles

| Perfil | DPR máximo | Mapa de sombra | Escala lineal del reflejo | Partículas | Segmentos de mar por eje |
|---|---:|---:|---:|---:|---:|
| Bajo | 0,8 | 512 | desactivado | 30 % | 130 |
| Medio | 1 | 1024 | 0,35 | 55 % | 200 |
| Alto | 1,4 | 2048 | 0,5 | 80 % | 288 |
| Ultra | 2 | 4096 | 0,75 | 100 % | 400 |

Graphics elige Bajo si hay hasta cuatro hilos lógicos o el ancho inicial es menor de 650 px. En otro caso usa Medio por debajo de diez hilos y Alto desde diez. Es una heurística inicial. La adaptación opcional evalúa aproximadamente cada 5,2 s una media exponencial con peso 0,09. Baja un perfil si supera 26 ms y sube si cae por debajo de 15 ms. El usuario puede seleccionar manualmente los cuatro niveles.

## Costes y mitigaciones

- Instancias de peces, vegetación y arrecife. Los cuerpos rígidos se fusionan por nodo animado. El frustum se aplica a grupos estáticos. Peces, superficie y efectos con posiciones dinámicas tienen descarte conservador desactivado.
- Nivel de detalle por visibilidad. Se omite el césped a partir de 45 m del origen. Por encima de 10 m de altura, con opacidad de al menos 0,8, se evita dibujar el grupo submarino salvo en alambre o comparación de materiales. La simulación continúa. En el umbral puede apreciarse la aparición del detalle.
- El agua usa una malla más densa cerca de la isla. Un único mapa direccional cubre su entorno. El reflejo excluye fauna y fondo detallado. En Medio y cámara inmóvil se actualiza en cuadros alternos. Bajo usa color de cielo. La inmersión evita el reflejo y añade un pase a resolución del búfer.
- Hasta 240 peces, ocho grupos, 48 migas y 90 instancias de estela. Los bancos de partículas reservan 1300 motas, 210 burbujas y 2000 gotas. Se usan rangos de dibujo, índices de vecinos y objetos temporales reutilizados. Las ayudas opcionales añaden trabajo de CPU y GPU.
- El delta se limita a 120 ms para evitar saltos tras una pestaña inactiva. A cadencias extremadamente bajas transcurre menos tiempo simulado que real.

Para repetir solo la muestra ejecuta `npm run test:e2e -- -g 1080p`. Comprueba el adaptador en el JSON antes de comparar. Para mejorar la fluidez local prueba Bajo o desactiva reflejos y sombras. Queda pendiente un ensayo prolongado en hardware dedicado y medición separada de tiempos de GPU.
