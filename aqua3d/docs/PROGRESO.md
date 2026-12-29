# Plan y progreso

## V2 · Ocean Exploration

Completadas la preservación en aqua-v1 y la auditoría de [PLAN_V2](PLAN_V2.md). Se cerraron las nueve fases con la compilación en dist, 33 casos unitarios y diez casos de navegador aprobados. El registro inferior corresponde a V1.

- Se ampliaron el terreno y los materiales. Se integraron las dos islas, la estación, la galería seca, el puerto y la segunda dársena.
- Se implementaron la observación de depredadores, la gruta, el pecio y Aurora con plataforma móvil. Se incorporaron la carta, audio por región, demostraciones gráficas y cine.
- Tras detectar una roca invasora en la rampa se verificó la generación de obstáculos en la prueba unitaria. Se repitieron los recorridos de ida y vuelta en Brave con la RTX 3050.

Consultar [pruebas](PRUEBAS.md), [mediciones](RENDIMIENTO.md) y [límites de V2](CHANGELOG_V2.md).

## Registro V1

- [x] Extraer, verificar fuentes, identificar migraciones y riesgos. Windows, Node 26.13.0, npm 11.20.0 y Edge disponibles.
- [x] Configurar Vite, WebGL2, ciclo y cámaras.
- [x] Integrar relieve, molino, agua y arrecife en una escena.
- [x] Añadir simulación, sombreado, sonido, exploración, interfaz y depuración.
- [x] Medir, ajustar y verificar con Vitest, Playwright, capturas y build.
- [x] Completar documentación y registrar limitaciones.

Criterios de salida: inmersión sin recarga, oleaje coherente con cascos, fauna reactiva, controles con efectos comprobables, continuidad de luz y clima, ausencia de errores críticos en las pruebas. Arquitectura implementada por composición con estado ambiental y reloj compartidos, generación procedural local y sistemas bajo un único bucle.

## Estado al 14 de diciembre de 2026

- El código, el bloqueo npm y el build están en aqua3d/. Las referencias están en material/. Se volvió a comprobar el SHA-256 de ambos comprimidos.
- La escena procedural tiene una malla terrestre y submarina continua, tres bandas de oleaje, un puerto navegable, cinco variantes de peces, clima, día y noche, controles manuales y recorrido automático. El modo X permite mostrar una sección y T expone los fundamentos gráficos.
- Se corrigió la diferencia de fase de los originales, el argumento de geometría del casco, la altura de algas, la densidad del arrecife y el contraste del cielo. El detalle por altura y la reutilización parcial de reflejos redujeron el trabajo de dibujo.
- La comprobación más reciente dio 19 pruebas unitarias y cuatro de navegador aprobadas. Hay 15 capturas y una muestra de 120 intervalos en [capturas](capturas/). La vista previa en 127.0.0.1:4173 respondió HTTP 200.
- Las decisiones de migración están en [TRAZABILIDAD](TRAZABILIDAD.md). Para revisar el resultado lee [PRUEBAS](PRUEBAS.md), [RENDIMIENTO](RENDIMIENTO.md) y [SUSTENTACION](SUSTENTACION.md).

## Continuación recomendada

1. Medir el perfil Medio y Alto en la RTX 3050. La prueba disponible identificó Intel UHD y dio 31,44 FPS en Medio a 1080p. No se ha confirmado la meta de 60 FPS.
2. Probar en un teléfono físico, comprobar bloqueo del puntero en una sesión interactiva y escuchar la mezcla en altavoces. Playwright se ejecutó en Edge sin ventana.
3. Si se requiere más fidelidad, evaluar refracción de escena completa, iluminación volumétrica y flotación por varias muestras. La implementación actual usa batimetría desplazada, bandas de luz y tangente central. La colisión a pie es aproximada y la cámara libre permite cruzar construcciones.
4. Para retomar el desarrollo ejecuta, desde aqua3d/, npm run dev y después npm run test y npm run test:e2e. El último comando vuelve a crear el build y sustituye las capturas y el registro de medición.
