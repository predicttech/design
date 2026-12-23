import * as THREE from "three"

// A feathered rectangular light, in equirectangular coordinates. Keeping the
// spaces between lights dark gives the curved graphite and metal crisp edges.
function panel(x: number, y: number) {
  const xx = x * x * x * x
  const yy = y * y * y * y
  return 1 / (1 + xx * xx + yy * yy)
}

function studioMap() {
  const width = 256
  const height = 128
  const pixels = new Float32Array(width * height * 4)
  let i = 0
  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height
    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width
      const ceiling = 2.8 * panel((u - 0.8) / 0.115, (v - 0.745) / 0.06)
      const strip =
        2.6 * panel((u - 0.916 + (v - 0.5) * 0.09) / 0.015, (v - 0.52) / 0.215)
      const rim =
        3.9 * panel((u - 0.551) / 0.018, (v - 0.55) / 0.255) +
        4.2 * panel((u - 0.245) / 0.155, (v - 0.66) / 0.05)
      const bounce = 1.15 * panel((u - 0.735) / 0.1, (v - 0.265) / 0.055)
      // Long overhead softbox. As the arms bend their normals sweep across
      // its narrow edge, leaving the graphite dark between reflections.
      const softbox = 1.25 * panel((u - 0.25) / 0.14, (v - 0.824) / 0.024)
      const neutral = 0.034 + 0.1 * v + ceiling + strip + softbox
      pixels[i++] = neutral + rim * 0.67 + bounce
      pixels[i++] = neutral + rim * 0.76 + bounce * 0.86
      pixels[i++] = neutral + rim + bounce * 0.81
      pixels[i++] = 1
    }
  }
  const texture = new THREE.DataTexture(
    pixels,
    width,
    height,
    THREE.RGBAFormat,
    THREE.FloatType
  )
  texture.mapping = THREE.EquirectangularReflectionMapping
  texture.needsUpdate = true
  return texture
}

export function createLighting(scene: THREE.Scene) {
  const environment = studioMap()
  scene.environment = environment
  const key = new THREE.DirectionalLight(0xfff9f3, 1.85)
  const edge = new THREE.DirectionalLight(0xd4dfff, 2.55)
  const fill = new THREE.HemisphereLight(0xf3f6ff, 0xb7a2d6, 0.53)
  key.position.set(-4, 5, 5)
  edge.position.set(4, 2, -4)
  scene.add(key, edge, fill)

  // Move the reflections across the surface without regenerating the map.
  // Both the lighting and camera come to rest when the viewer stops drawing.
  function update(
    yaw: number,
    pitch: number,
    scroll: number,
    anatomy: boolean,
    opening: number
  ) {
    const sweep = Math.sin((scroll + 1) * 0.82)
    const turn = Math.sin(yaw)
    const tilt = Math.sin(pitch)
    scene.environmentRotation.set(
      0.12 * tilt,
      0.16 * turn + 0.14 * sweep,
      -0.08 * turn
    )
    key.position.set(
      -4 + 0.9 * sweep - opening,
      5 - 1.3 * tilt,
      5 - opening * 2
    )
    edge.position.set(4, 2 + 1.2 * turn + 1.4 * opening, -4)
    edge.intensity = 2.55 + 1.1 * opening
    scene.environmentIntensity = anatomy ? 0.83 : 1 + 0.12 * opening
    fill.intensity = anatomy ? 0.75 : 0.53
  }

  function dispose() {
    scene.remove(key, edge, fill)
    scene.environment = null
    environment.dispose()
  }

  return { update, dispose }
}
