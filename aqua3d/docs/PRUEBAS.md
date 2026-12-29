# Validación de V2

Los comandos se ejecutan desde aqua3d/.

| Comando | Resultado de cierre |
|---|---|
| npm run test | 33 casos pasaron en tres archivos de Vitest |
| npm run test:e2e | 10 casos pasaron con un trabajador de Playwright en Brave, aproximadamente 3,2 min |
| npm run build | Compilación de producción correcta en dist |
| Vista previa | HTTP 200 en el puerto 4173. El título y el nombre de bundle corresponden al build V2 |

## Cobertura automatizada

Se conservaron los casos de exploración y simulación originales. La fase de onda se comprueba sobre la coordenada paramétrica inicial y se añadió una prueba de inversión del desplazamiento horizontal. [ocean.test.js](../tests/unit/ocean.test.js) incorpora el paso real entre ambas islas con la generación de obstáculos, dimensiones del túnel y regiones, paredes, cámaras, techo de la gruta, bodega, flotación, navegación, amarre, cubierta móvil y depredadores.

[island.spec.js](../tests/e2e/island.spec.js) construye el proyecto y lo sirve temporalmente en 4188. Verifica errores de página y consola, ciclo solar, seis climas, pausa, descarga, reinicio, selección, alimento, cámaras, sonido, pantalla completa cuando está disponible, cuatro perfiles, controles académicos y vista móvil. Cuatro casos miden el rendimiento. Los restantes recorridos ejercitan teclado y ratón en la escena real.

- Recorrido a pie desde G hasta el observatorio, comprobación de wet = 0 y profundidad, mirada al tiburón, estación y regreso por la galería.
- Desde B, pasarela, timón, salida navegando, parada, atraque, cubierta y desembarque.
- Carta, mirador, casa, acceso por la gruta y salida opuesta, linterna, entrada al pecio y ascenso por la escotilla.

Una primera ejecución con la nueva flora detectó una roca a X = 20,65 en la rampa. Se amplió la exclusión y se añadió una regresión con Landmarks e IslandFlora antes de repetir la batería completa. Los puertos se prueban matemáticamente. El recorrido automatizado de la fragata maniobra en el primer puerto y no cubre una travesía completa de puerto a puerto.

## Evidencia visual

La carpeta [capturas/v2](capturas/v2/) contiene 33 PNG y cuatro mediciones JSON. Los PNG de V1 siguen en el nivel superior.

- [Archipiélago](capturas/v2/archipielago.png), [isla principal](capturas/v2/panorama.png), [molino](capturas/v2/molino.png), [segunda isla](capturas/v2/segunda-isla.png) y [carta](capturas/v2/mapa.png).
- [Puerto](capturas/v2/puerto.png), [fragata](capturas/v2/fragata.png), [cubierta](capturas/v2/cubierta.png) y [velero](capturas/v2/velero.png).
- [Acceso](capturas/v2/entrada-tunel.png), [interior](capturas/v2/interior-tunel.png), [tiburón](capturas/v2/tiburones.png), [salida](capturas/v2/salida-tunel.png) y [estación](capturas/v2/estacion.png).
- [Arrecife](capturas/v2/arrecife.png), [gruta](capturas/v2/gruta.png), [cueva](capturas/v2/cueva.png), [pecio](capturas/v2/pecio.png), [bodega](capturas/v2/bodega.png) y [corte](capturas/v2/corte.png).
- [Amanecer](capturas/v2/amanecer.png), [atardecer](capturas/v2/atardecer.png), [noche](capturas/v2/noche.png), [tormenta](capturas/v2/tormenta.png), [panel](capturas/v2/academico.png) y [fuerzas](capturas/v2/boids.png).

Las capturas se revisan visualmente. No hay comparación automática píxel a píxel ni evaluación perceptual de audio. Ver [método y GPU](RENDIMIENTO.md).
