# Recursos y licencias de V2

## Mapas físicos empaquetados

Los cuatro materiales se obtuvieron de fichas de Poly Haven. Sus recursos se distribuyen bajo [CC0 1.0](https://polyhaven.com/license). Se revisó la licencia de los assets y se contrastaron las descargas con los MD5 del catálogo de archivos. Las condiciones de uso del sitio y su API se distinguen de la licencia de los mapas. La aplicación no descarga archivos del proveedor en ejecución.

| Ficha original | Autoría de la ficha | Ruta desde public/assets/textures | Aplicación |
|---|---|---|---|
| [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) | Rob Tuytel | terrain/aerial_grass_rock | Césped y tierra entre zonas de roca |
| [Sand 01](https://polyhaven.com/a/sand_01) | Rob Tuytel | terrain/sand_01 | Playa, arena sumergida y senderos teñidos |
| [Rock Face 03](https://polyhaven.com/a/rock_face_03) | Dario Barresi, fotografía. Rico Cilliers, procesamiento | terrain/rock_face_03 | Acantilado, roca, zócalo y gruta |
| [Weathered Brown Planks](https://polyhaven.com/a/weathered_brown_planks) | Dimitrios Savva, fotografía. Rico Cilliers, procesamiento | structures/weathered_brown_planks | Casco, cubierta, pecio y estructuras de madera |

Cada ruta es un prefijo de tres JPEG de 1K. Los sufijos locales son `_Diffuse.jpg`, `_nor_gl.jpg` y `_arm.jpg`. Se seleccionó una resolución del catálogo y se renombraron los archivos. El tinte, la mezcla, orientación UV y repetición se aplican durante el render. ARM empaqueta oclusión ambiental en rojo, rugosidad en verde y metalicidad en azul. La roca, arena y madera se tratan como dieléctricos. El canal azul no controla su metalicidad. Los doce JPEG ocupan 6 803 248 bytes en disco. La memoria descomprimida es mayor.

## Código y producción propia

- [Three.js](https://threejs.org/) y sus complementos oficiales se distribuyen bajo MIT. Se conserva [el aviso de licencia](../public/THREE-LICENSE.txt) también en la compilación. Las versiones exactas de las dependencias se registran en package-lock.json.
- Vite compila la aplicación. Vitest y Playwright validan la simulación y el navegador. Prettier da formato a JavaScript y estilos. Estas herramientas de desarrollo no se sirven como recursos del simulador.
- El modelo de los animales, los esqueletos de los brazos de pulpo, la fragata, los edificios, la galería y las plantas se construyen en JavaScript. El cielo, agua, efectos, carteles, carta y paisaje se calculan localmente. El audio usa síntesis Web Audio. No se distribuyen modelos GLB, HDRI, grabaciones externas ni fuentes remotas.
- Las aportaciones de los dos proyectos originales suministrados por el usuario están descritas en [trazabilidad](TRAZABILIDAD.md). La licencia CC0 de los mapas no cambia la titularidad de esos proyectos ni otorga una licencia general sobre el código.

## Reproducción

La estructura de archivos corresponde a las claves de [Textures.js](../src/assets/Textures.js). Si se sustituye un material hay que conservar resolución razonable, normales OpenGL y canales de ARM, documentar los nuevos permisos y volver a probar el build sin conexiones externas.
