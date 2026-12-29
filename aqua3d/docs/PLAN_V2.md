# Ocean Exploration · Plan y auditoría

Punto de restauración local aqua-v1, commit cf5dd40. La raíz no tenía repositorio. La etiqueta conserva fuente, notas, configuración, pruebas, archivos públicos y capturas originales. Los comprimidos y referencias permanecen en material/, fuera del control de versiones.

## Diagnóstico

Los 19 casos de Vitest de partida pasan. World posee una sola escena y un paso fijo de peces, con composición explícita. Se conservan Application, bus, ajustes, captura, modos, depuración y modelos del molino y veleros. Los límites detectados se concentran en varias decisiones de escala.

- height.js modela una isla de unos 38 m con falda submarina. El mapa de 112 m y las montañas decorativas de Sky no sirven como segunda isla transitable.
- Explorer coloca al peatón directamente sobre el mapa. Los cilindros de obstáculos no admiten interiores ni suelo móvil. La condición de inmersión depende solo de la altura.
- La malla del océano tiene el centro fijo. Waves comparte tres fases con GLSL y el casco se orienta con una tangente puntual. Conservar la fuente común y añadir desplazamiento horizontal y varias muestras.
- Surface modifica Lambert y Parts descarta UV. Se necesitan textura, normales y rugosidad en coordenadas físicas, junto con materiales distintos para el medio seco y el exterior.
- School y SpatialGrid permiten ampliar estímulos. Los animales mayores de Reef usan trayectorias simples. Faltan límites del cristal y depredadores.
- El HUD, seis modos, corte y Playwright se conservan. El perfil de Edge anterior midió Intel UHD. Verificar adaptador por ejecución.

## Secuencia y aceptación

1. Relieve continuo, materiales locales de 1K, nuevas rutas, hábitats y cuatro presupuestos gráficos.
2. Tránsito entre dos islas por curva con suelo y volumen propios. Verificar la continuidad en ambos sentidos y la ausencia de agua interior.
3. Fauna, depredadores, inmersión, cueva y pecio con entradas físicas. Velero con sistema de coordenadas local, embarque y amarre.
4. Cámaras, mapa, ayudas técnicas, clima, audio y comparaciones de algoritmos. Mantener un único reloj y evitar duplicar destinos de render.
5. Validar marcha, límites, regiones y navegación con Vitest y Playwright, revisar capturas reales, medir en Brave, documentar restricciones y generar dist.

## Cierre

Las etapas se ejecutaron y quedaron registradas en [progreso](PROGRESO.md). Los resultados medidos están en [rendimiento](RENDIMIENTO.md) y el alcance final en [cambios de V2](CHANGELOG_V2.md).
