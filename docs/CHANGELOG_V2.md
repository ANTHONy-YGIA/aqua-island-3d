# Cambios de V1 a V2 · 14 y 15 de diciembre de 2026

| Área | V1 conservada | Evolución |
|---|---|---|
| Mundo | Molino, faro, puerto, viviendas y senderos | Dos islas principales, seis islotes, desfiladero, miradores, cascada, puente y estación |
| Agua | Tres bandas, reflejo y corte | Desplazamiento horizontal Gerstner, inversa CPU, malla móvil, batimetría ampliada y máscara de rampas |
| Infraestructura | Muelle, casas y faro | Casa del piloto transitable, estación con dos puertas, dos atraques y túnel con observatorio |
| Vida marina | Selección, comida, peces, algas, estrellas, medusas y tortugas | Tiburones, mantarrayas, delfines, pulpos con huesos, cangrejos, pez linterna y respuesta a depredadores |
| Exploración | Seis modos, corte y seguimiento | Gruta con dos bocas, pecio con bodega, linterna, carta, puntos visitables y recorrido de 63 s |
| Navegación | Dos veleros pequeños y estela | Aurora, pasarela, timón, cubierta local, cabina, escalera y cuatro muestras del mar |
| Presentación | Seis climas, hora, audio opcional, PNG y HUD | Mapas físicos, exposición, claridad, mezcla ambiental regional, métricas GPU y comparaciones |
| Ingeniería | Vite, Three.js, GLSL, Vitest y Playwright | Regiones comunes, módulos de colisión, carga de mapas, shader de cristal y pruebas de recorridos |

## Correcciones verificables

Se corrigieron rocas negras por color de vértice ausente, encuadre náutico obstruido por el faro, canal de salida del segundo puerto demasiado somero, entrada oriental sin continuidad de suelo y una roca que invadía la rampa occidental. El control de zonas de exclusión ahora cubre ambos accesos y la galería. El caso unitario de recorrido incluye la distribución procedural de obstáculos.

## Límites actuales y trabajo futuro

- La apariencia combina materiales fotografiados y modelos procedurales. Copas, rostros de animales, viviendas y aparejos conservan formas estilizadas. El cielo es procedural. Se podría ampliar la variedad botánica y el detalle de las expresiones y aletas.
- La transmisión del cristal, espuma, iluminación volumétrica y refracción son aproximaciones en tiempo real. La superficie de corte usa una máscara de pantalla. No hay trazado de rayos, simulación de fluidos ni rotura hidrodinámica de olas.
- Las colisiones representan volúmenes y alturas. Los cabos, pequeños elementos ornamentales, coral y algunos matorrales se pueden atravesar. Casa del piloto, estación y cabina ofrecen interiores. El molino, la otra vivienda y el faro se inspeccionan desde fuera.
- La física de Aurora aproxima calado y orientación, sin resolver presión del viento contra las velas. El atraque centra la pose dentro de un margen. Las rutas de animales grandes son patrullas dirigidas y pueden darse cruces entre animales.
- El recorrido automático usa posiciones previstas para la flota inicial. Tras navegar, Aurora puede estar fuera del encuadre y las transiciones de cámara pueden cruzar follaje. R devuelve los barcos a puerto.
- El equipo de referencia se midió con Brave automatizado. No se midió VRAM residente ni se hizo una prueba térmica prolongada. El diseño táctil tiene menos accesos directos que el teclado. Ver [rendimiento](RENDIMIENTO.md).
