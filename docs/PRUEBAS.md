# Verificación local

El 14 de diciembre de 2026 se utilizó Windows con Node 26.13.0, npm 11.20.0, Three.js 0.187.0, Vite 8.4.3, Vitest 5.1.2 y Playwright 1.66.0.

| Comando | Resultado observado |
|---|---|
| npm run test | 19 pruebas aprobadas en dos archivos |
| npm run build | Producción generada en dist |
| npm run test:e2e | 4 casos aprobados en 59,7 s, sin errores de página ni mensajes de consola de tipo error |

## Vitest

tests/unit/simulation.test.js verifica suma de fases, gradiente por diferencias centrales, orientación del casco, amplitud cero, costa y muelle, profundidad, reloj de 24 horas, interpolación, clima y pausa, configuraciones, tres reglas de grupo, celdas adyacentes, estímulos, fondo y superficie. Incluye 180 pasos con 240 peces y ocho grupos.

tests/unit/exploration.test.js recorre 630 pasos de 0,1 s de cine y comprueba cierre, inmersión y distancia al lecho. También verifica altura y bloqueo a pie, ascenso manual durante la pausa y restauración de las fases y del clima.

## Playwright

La configuración compila y sirve el build mediante Vite en 127.0.0.1, puerto 4188. Usa Edge instalado en la ruta estándar de Windows o Chromium de Playwright si esa ruta no existe. Un único trabajador evita competencia entre pruebas gráficas. Cada prueba registra pageerror y console.error y comprueba que la pantalla de carga desaparece.

| Caso | Evidencia visual y alcance |
|---|---|
| Arranque, pausa, hora, meteorología y reinicio | [Panorama](capturas/panorama.png), [entorno](capturas/entorno.png), [amanecer](capturas/amanecer.png), [atardecer](capturas/atardecer.png), [noche](capturas/noche.png) y [tormenta](capturas/tormenta.png). También comprueba el nombre de la descarga PNG. |
| Inspección, cámaras e interacción | [Corte](capturas/corte.png), [sendero](capturas/sendero.png), [arrecife](capturas/arrecife.png), [reglas Boids](capturas/boids.png), [ficha](capturas/especie.png), [velero](capturas/velero.png) y [cine](capturas/cine.png). Inspecciona el molino, activa comida, selecciona un pez, sigue individuo y grupo, modifica la población, emerge y prueba aceleración y parada. |
| Calidad y depuración | [Académico](capturas/academico.png) y [pantalla estrecha](capturas/movil.png). Prueba perfiles, ayudas, alternancia de audio y pantalla completa cuando está disponible. |
| Muestra de rendimiento | [Registro de 120 intervalos](capturas/medicion.json) y [metodología](RENDIMIENTO.md). |

Las capturas se obtienen del navegador y se revisan visualmente. No se emplea igualdad píxel a píxel porque las olas, el rotor y los peces avanzan en tiempo real. Repetir la suite sustituye las imágenes y el registro. La captura móvil corresponde a una ventana de 390 × 844 en Edge de escritorio. No prueba gestos sobre un teléfono físico. Se verificó la activación de audio en el navegador, sin evaluación auditiva de su mezcla. El bloqueo del puntero y la compatibilidad con navegadores distintos de Edge requieren comprobación manual.

## Incidencias resueltas

La extracción nativa del RAR funcionó sin WinRAR. Para instalar dependencias y probar el navegador fue necesario salir del aislamiento que impedía resolver npm y arrancar Edge. En el primer arranque faltaba pasar la geometría del casco al combinador. La revisión visual reveló algas demasiado altas, una zona de buceo saturada, niebla excesiva y solapamiento de la luna con la interfaz. Se ajustaron tamaños según profundidad, encuadre, niebla y posición lunar. Las pruebas de producción se repitieron después de los cambios.
