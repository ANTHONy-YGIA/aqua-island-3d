# Análisis de las referencias

Se inspeccionaron las listas de entradas y se extrajeron con bsdtar 3.8.9 de Windows, excluyendo .git y marcadores vacíos, quitando en el ZIP un nivel envolvente. Los originales se conservan en material/, en la raíz del repositorio.

| Entrada | SHA-256 | Raíz efectiva |
|---|---|---|
| ACUARIO-3D.zip | 65DB8857F4B6D224B914B156B32D55D77FF6FE874C69B01873F026CFF6E678B4 | material/referencias/ACUARIO-3D |
| Isla del Molino.rar | 2BA1F4329730F718D10C62757FB545EBE34D9223ECDA241658F9681B84422862 | material/referencias/Isla del Molino |

## Acuario

En js/main.js la escena de 16 × 9 × 10 usa un motor WebGL2 propio. core/Renderer.js compila GLSL ES 300 con profundidad, mezcla alfa, matrices de modelo, vista, proyección y normales, lámpara cenital con atenuación cuadrática, Lambert y Blinn-Phong. FishGeometry genera una esfera indexada por latitud y longitud. crearPez escala el cuerpo y compone ojos, dorsal, pectorales, pedúnculo y cola con muesca (FinGeometry). Hay cinco peces con colores, radios y velocidades diferentes. Las elipses se orientan por la derivada, con desfase de 0,7 rad entre pedúnculo y cola. Hay diez cadenas de seis segmentos de alga, 22 burbujas recicladas y controles orbitales, C para seguir al líder y L para la lámpara.

Se pueden adaptar el perfil, las fases de nado, el seguimiento, la paleta y el reciclaje. El ascenso por cuadro depende de FPS. Las órbitas no responden entre sí ni al terreno. Sustituir límites de vidrio y lámpara por relieve, profundidad local y sol compartido.

## Isla

js/app/IslaDelMolinoApp.js coordina Engine, Scene, materiales, geometrías reutilizadas y sistemas temporales. geometry/IslandGeometry.js usa anillos con falda y tapa inferior. PalmFrondGeometry construye bandas indexadas con nervadura central, anchura senoidal elevada a 0,65 y caída cuadrática. Windmill agrupa torre troncocónica, puerta, ventana, techo cónico y rotor con cuatro lonas desplazadas y travesaños. Se verificaron también Dock, Path, Boat, Buoy y vegetación. Hay dos PNG de cielo, shaders separados para cielo, cuerpos, follaje, agua y posprocesado. DayNightCycle alterna luz solar y lunar. WindSystem combina ráfagas a 0,7 y 1,9 rad/s. El período configurado del día es de 90 s.

WaveSystem suma tres senos y estima normales con diferencias centrales. Buoyancy interpola dos ángulos. La fase CPU resta sqrt(g/k)·t mientras water.vert resta k·sqrt(g/k)·t y desplaza además XZ. Esto puede desalinear el casco. water.frag usa Fresnel cúbico, brillo de exponente 64 y alfa 0,92. Conviene compartir una única parametrización, derivar pendientes analíticas, incorporar batimetría y evitar una tapa bajo la isla.

## Decisión de integración

Reescribir los dos motores sobre Three.js, preservando los algoritmos indicados con sus adaptaciones. Una malla de altura sigue bajo el agua, un mismo reloj alimenta oleaje, clima y fauna. Los módulos de referencia quedan aislados del grafo de importación. Este análisis se basa en lectura de fuentes, sin atribuir rendimiento a las versiones originales.
