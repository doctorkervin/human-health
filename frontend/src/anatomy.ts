import {
  CatmullRomCurve3,
  Group,
  Float32BufferAttribute,
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { geometry } from './geometry'
import type { Id } from './knowledge'

// Coordinates follow the 2D atlas, with positive depth toward the viewer.
type Point = [number, number, number]
export const point = ([x, y, z]: Point) => new Vector3(x - 300, 300 - y, z)
export const anchors: Record<Id, Point> = {
  liver: [217, 177, 38],
  stomach: [374, 201, 24],
  pancreas: [346, 265, -16],
  gallbladder: [230, 242, 36],
  duct: [270, 249, 24],
  large: [190, 371, 18],
  small: [306, 370, 5],
}
// A seeded pattern makes the fine surface detail stable across renders.
function tissueMap(repeats: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, 512, 512)
  let seed = 45
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function branch(x: number, y: number, angle: number, length: number, level: number) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    for (let i = 0; i < 5; i++) {
      angle += (rand() - 0.5) * 0.7
      x += (Math.cos(angle) * length) / 5
      y += (Math.sin(angle) * length) / 5
      ctx.lineTo(x, y)
    }
    ctx.lineWidth = 0.35 + level * 0.38
    ctx.strokeStyle = 'rgba(142, 45, 63, .22)'
    ctx.stroke()
    if (level > 0) {
      branch(x, y, angle + rand() * 0.85, length * 0.76, level - 1)
      branch(x, y, angle - rand() * 0.85, length * 0.68, level - 1)
    }
  }
  for (let i = 0; i < 24; i++)
    branch(rand() * 512, rand() * 512, rand() * Math.PI * 2, 35 + rand() * 36, 3)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.wrapS = RepeatWrapping
  map.repeat.x = repeats
  map.anisotropy = 4
  return map
}
export function anatomy() {
  const model = new Group()
  const materials = new Map<Id, MeshStandardMaterial>()
  function add(id: Id, shape: SphereGeometry | TubeGeometry) {
    let material = materials.get(id)
    if (!material) {
      material = new MeshStandardMaterial({
        color: geometry[id].color,
        roughness: 0.39,
        vertexColors: true,
      })
      if (id === 'small' || id === 'large' || id === 'stomach')
        material.map = tissueMap(id === 'stomach' ? 1 : 7)
      materials.set(id, material)
    }
    const mesh = new Mesh(shape, material)
    mesh.name = id
    mesh.castShadow = mesh.receiveShadow = true
    const pos = shape.attributes.position
    const colors = []
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i)
      const grain = Math.sin(x * 0.57 + y * 0.32) * Math.cos(z * 0.83 - y * 0.46) * 0.035
      const tone = 1 + grain + 0.055 * Math.sin(y * 0.16 + Math.sin(x * 0.21) + z * 0.1)
      colors.push(tone, tone + grain, tone + grain)
    }
    shape.setAttribute('color', new Float32BufferAttribute(colors, 3))
    model.add(mesh)
  }
  // Each cross section joins two silhouette edges with an elliptical depth profile.
  // The paired curves let the centerline bend without pinching the inner wall.
  type Slice = [number, number, number, number, number, number]
  function loft(id: Id, slices: Slice[]) {
    const edge = (side: 0 | 2) =>
      new CatmullRomCurve3(slices.map((row) => point([row[side], row[side + 1], row[4]])))
    const left = edge(0),
      right = edge(2)
    const thickness = new CatmullRomCurve3(slices.map((row, i) => new Vector3(i * 15, row[5], 0)))
    const rings = 96,
      sides = 64
    const shape = new SphereGeometry(1, sides, rings)
    const pos = shape.attributes.position
    for (let i = 0; i <= rings; i++) {
      const t = i / rings,
        a = left.getPoint(t),
        b = right.getPoint(t),
        depth = thickness.getPoint(t).y
      for (let j = 0; j <= sides; j++) {
        const angle = (j / sides) * Math.PI * 2
        const v = a.clone().lerp(b, (1 - Math.cos(angle)) / 2)
        v.z += depth * Math.sin(angle)
        if (id === 'liver') {
          const groove = Math.exp(-(((v.x + 29 + 0.12 * v.y) / 3.8) ** 2))
          v.z -= groove * 3 * Math.sin(angle)
          v.y += groove * 1.5 + Math.pow(t, 3) * (9 * Math.sin((v.x + 130) * 0.052) + 7)
        }
        if (id === 'pancreas') {
          const lobules = Math.sin(v.x * 0.64 + v.z * 0.28) * Math.sin(v.y * 0.8 + v.x * 0.2)
          v.y += lobules * 1.75
          v.z += lobules * 1.6
        }
        pos.setXYZ(i * (sides + 1) + j, v.x, v.y, v.z)
      }
    }
    finish(id, shape, sides)
  }
  function finish(id: Id, shape: SphereGeometry | TubeGeometry, sides: number) {
    shape.computeVertexNormals()
    // The duplicated UV seam needs one shared normal on both edges.
    const normals = shape.attributes.normal
    for (let i = 0; i < normals.count; i += sides + 1) {
      const n = new Vector3()
        .fromBufferAttribute(normals, i)
        .add(new Vector3().fromBufferAttribute(normals, i + sides))
        .normalize()
      normals.setXYZ(i, n.x, n.y, n.z)
      normals.setXYZ(i + sides, n.x, n.y, n.z)
    }
    add(id, shape)
  }
  // Offset the folds around the circumference to avoid regular circular ridges.
  function tube(id: Id, path: Point[], radius: (t: number) => number) {
    const curve = new CatmullRomCurve3(path.map(point))
    const steps = Math.ceil(curve.getLength() / 1.15)
    const shape = new TubeGeometry(curve, steps, 1, 32, false)
    const pos = shape.attributes.position
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        c = curve.getPointAt(t)
      for (let j = 0; j <= 32; j++) {
        const k = i * 33 + j,
          angle = (j / 32) * Math.PI * 2,
          phase = 37 * t + 0.26 * Math.sin(26 * t) + 0.12 * Math.sin(3 * angle + 13 * t),
          fold =
            id === 'large'
              ? 1 -
                0.16 * Math.pow(0.5 + 0.5 * Math.cos(phase * Math.PI * 2), 4) +
                0.043 * Math.sin(3 * angle + 13 * t)
              : 1,
          v = new Vector3()
            .fromBufferAttribute(pos, k)
            .sub(c)
            .multiplyScalar(radius(t) * fold)
            .add(c)
        pos.setXYZ(k, v.x, v.y, v.z)
      }
    }
    finish(id, shape, 32)
  }
  loft('liver', [
    [230, 120, 230, 120, 15, 0],
    [198, 126, 269, 126, 17, 23],
    [177, 148, 312, 138, 20, 37],
    [168, 177, 345, 149, 22, 44],
    [167, 207, 336, 165, 23, 42],
    [171, 226, 302, 192, 21, 31],
    [183, 237, 270, 212, 18, 19],
    [202, 231, 244, 211, 15, 10],
    [224, 217, 224, 217, 12, 0],
  ])
  loft('stomach', [
    [312, 94, 312, 94, -14, 0],
    [303, 97, 322, 97, -14, 9],
    [304, 132, 324, 132, -13, 10],
    [313, 154, 349, 136, -11, 18],
    [330, 172, 388, 135, -9, 29],
    [341, 191, 411, 161, -7, 35],
    [337, 211, 414, 198, -5, 36],
    [319, 224, 395, 234, -4, 30],
    [296, 231, 359, 252, -2, 22],
    [285, 238, 316, 256, 0, 15],
    [282, 242, 287, 258, 0, 9],
    [279, 250, 279, 250, 0, 0],
  ])
  loft('gallbladder', [
    [251, 213, 251, 213, 30, 0],
    [242, 213, 250, 220, 33, 5],
    [228, 216, 245, 234, 37, 10],
    [216, 232, 239, 251, 42, 13],
    [217, 250, 229, 256, 44, 7],
    [221, 255, 221, 255, 43, 0],
  ])
  tube(
    'duct',
    [
      [230, 237, 36],
      [246, 218, 31],
      [270, 224, 25],
      [270, 250, 24],
      [267, 275, 11],
    ],
    () => 4,
  )
  tube(
    'duct',
    [
      [270, 225, 25],
      [269, 205, 20],
      [253, 192, 15],
    ],
    () => 4,
  )
  tube(
    'duct',
    [
      [269, 205, 20],
      [290, 189, 15],
    ],
    () => 3,
  )
  loft('pancreas', [
    [394, 248, 394, 248, -29, 0],
    [378, 242, 390, 257, -26, 7],
    [353, 250, 366, 270, -22, 10],
    [325, 256, 334, 280, -19, 13],
    [291, 249, 306, 285, -16, 16],
    [275, 257, 285, 292, -15, 14],
    [269, 274, 275, 289, -15, 7],
    [270, 284, 270, 284, -15, 0],
  ])
  tube(
    'small',
    [
      [286, 250, 0],
      [258, 254, 1],
      [254, 282, 0],
      [278, 297, -8],
      [316, 284, -14],
      [355, 293, -12],
      [375, 323, -10],
      [355, 343, -5],
      [308, 324, 2],
      [277, 342, 4],
      [240, 320, 0],
      [216, 335, 1],
      [228, 359, 5],
      [263, 363, 10],
      [285, 389, 13],
      [311, 378, 14],
      [302, 351, 10],
      [332, 351, 8],
      [368, 371, 5],
      [374, 397, 2],
      [352, 411, 3],
      [332, 387, 5],
      [320, 413, 4],
      [291, 425, 1],
      [264, 407, 4],
      [253, 385, 6],
      [227, 388, 7],
      [236, 418, 5],
      [266, 426, -12],
      [246, 397, -24],
      [195, 407, -4],
    ],
    (t) => 12.6 + 0.65 * Math.sin(51 * t) + 0.22 * Math.sin(485 * t),
  )
  tube(
    'large',
    [
      [192, 432, 6],
      [192, 411, 6],
      [189, 360, 10],
      [188, 309, 1],
      [207, 293, 4],
      [290, 311, 36],
      [393, 287, 2],
      [408, 325, -6],
      [398, 409, 0],
      [370, 436, 14],
      [308, 450, 7],
      [302, 493, -12],
    ],
    (t) =>
      (19.5 + 1.2 * Math.sin(17 * t)) *
      Math.min(1, Math.sqrt(t * 48)) *
      (1 - 0.32 * Math.max(0, (t - 0.89) / 0.11)),
  )
  tube(
    'large',
    [
      [185, 423, 4],
      [179, 438, 1],
      [188, 450, 0],
      [195, 445, -4],
    ],
    (t) => 4 * (1 - t * 0.7),
  )
  return { model, materials }
}
