# Rendimiento de Ocean Exploration

Playwright usó Brave 159.0.8154.59 en Windows, con un lienzo WebGL2 de 1920 × 1080 píxeles. El adaptador expuesto por WEBGL_debug_renderer_info fue NVIDIA GeForce RTX 3050 Laptop GPU, ANGLE Direct3D 11. El renderer solicita high-performance. Cada medición comprueba el adaptador real independientemente de esa preferencia.

| Escena | Perfil | FPS medios | ms medios | p95 ms | Llamadas | Triángulos |
|---|---|---:|---:|---:|---:|---:|
| [Órbita](capturas/v2/medicion-Medio.json) | Medio | 60,01 | 16,664 | 16,8 | 323 | 2 457 510 |
| [Órbita](capturas/v2/medicion-Alto.json) | Alto | 60,01 | 16,665 | 16,8 | 323 | 2 581 558 |
| [Buceo](capturas/v2/medicion-Alto-Buceo.json) | Alto | 60,01 | 16,665 | 16,8 | 228 | 2 316 760 |
| [Observatorio](capturas/v2/medicion-Alto-Túnel.json) | Alto | 60,01 | 16,665 | 16,8 | 80 | 2 132 980 |

Cada JSON registra 120 intervalos de requestAnimationFrame tras estabilizar la cámara y esperar 1,8 s. Los FPS se obtienen dividiendo 1000 por el intervalo medio. Llamadas y triángulos corresponden a un cuadro del panel tras la muestra, con las pasadas acumuladas por renderer.info. Los contadores de partículas del túnel incluyen las del océano exterior.

Son muestras breves a cámara fija, 116 peces y tiempo soleado. La cadencia de presentación ronda 60 Hz. No se pueden inferir FPS máximos, estabilidad térmica, uso de VRAM, rendimiento de Ultra ni mínimos durante todo un recorrido. La compilación inicial de variantes al entrar a otra región puede introducir pausas.

## Presupuestos de config/settings.js

| Perfil | DPR máximo | Sombra | Escala de reflejo | Partículas | Divisiones de agua |
|---|---:|---:|---:|---:|---:|
| Bajo | 0,8 | 512 | 0 | 30 % | 130 |
| Medio | 1 | 1024 | 0,35 | 55 % | 200 |
| Alto | 1,4 | 2048 | 0,50 | 80 % | 288 |
| Ultra | 2 | 4096 | 0,75 | 100 % | 400 |

El ajuste adaptativo opcional considera un cambio de un nivel cada 5,2 s con un promedio suavizado del tiempo de cuadro. Baja por encima de 26 ms y sube por debajo de 15 ms. La banda intermedia evita oscilaciones. El usuario conserva el control sobre la población de peces.

El terreno se descarta por teselas. InstancedMesh agrupa peces, vegetación, arrecifes y estela. Parts fusiona piezas rígidas. Los animales grandes se actualizan cada 1, 3 u 8 cuadros según distancia y los pulpos limitan su animación a proximidad. La capa del arrecife se omite a gran altura en condiciones opacas. El reflejo planar se desactiva bajo la superficie y se omite la composición de inmersión en interiores secos. La escena libera destinos y mapas al desmontarse.

Para repetir, ejecutar desde aqua3d/ `npm run test:e2e -- --grep Muestra`. Guardar los JSON previos si se desea conservar una comparación local.
