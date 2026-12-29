import * as T from 'three'
const sets = {
  sand: 'terrain/sand_01',
  grass: 'terrain/aerial_grass_rock',
  rock: 'terrain/rock_face_03',
  wood: 'structures/weathered_brown_planks',
}
export class Textures {
  maps = {}
  async init() {
    const loader = new T.TextureLoader()
    await Promise.all(
      Object.entries(sets).flatMap(([key, id]) =>
        ['Diffuse', 'nor_gl', 'arm'].map(async (kind, i) => {
          const map = await loader.loadAsync(
            import.meta.env.BASE_URL +
              'assets/textures/' +
              id +
              '_' +
              kind +
              '.jpg',
          )
          if (!i) map.colorSpace = T.SRGBColorSpace
          map.wrapS = map.wrapT = T.RepeatWrapping
          map.anisotropy = 4
          this.maps[key + i] = { value: map }
        }),
      ),
    )
  }
  pbr(kind) {
    const [map, normalMap, arm] = [0, 1, 2].map(
      (i) => this.maps[kind + i].value,
    )
    return {
      map,
      normalMap,
      roughnessMap: arm,
      aoMap: arm,
      normalScale: new T.Vector2(0.54, 0.54),
    }
  }
  dispose() {
    for (const { value } of Object.values(this.maps)) value.dispose()
  }
}
