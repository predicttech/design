import * as THREE from "three"

// Product film, performance/Precision.blend, before the travelling wave.
// The export batches both KiCad boards by material and motion. UV holds the
// original metalness and roughness, except on Routing where U carries the
// per-vertex Arrival frame. Chips use UV1 for Land and signed approach height.
// Times are in the film's source frames, before the 2x slow-motion edit.
const first = 116
const last = 395

// The parts facing the camera land at film frames 145–248. Reserve most of
// the push-in for that face, then finish the underside and the second pod.
export function assemblyFrame(position: number) {
  const t = THREE.MathUtils.clamp((position - 0.22) / 0.78, 0, 1)
  const back = Math.max(0, (t - 0.88) / 0.12)
  return first + 150 * t + (last - first - 150) * back * back
}

export function createElectronics(group: THREE.Group) {
  function part(name: string) {
    const mesh = group.getObjectByName(name)
    if (!(mesh instanceof THREE.Mesh)) throw new Error("Missing PCB " + name)
    return mesh
  }
  const chips = part("Chips")
  const cell = part("Cell")
  const traces = part("Routing")
  const cellZ = cell.position.z
  const clock = { value: first }
  let replaying = false
  let progress = 0

  // Preserve the film's individual package finishes in a single draw per
  // batch. All component landings run on the GPU, including the back face.
  const surface = (landing: boolean) => {
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      transparent: landing,
      side: landing ? THREE.FrontSide : THREE.DoubleSide,
    })
    material.customProgramCacheKey = () => (landing ? "pcb-parts" : "pcb-base")
    material.onBeforeCompile = (shader) => {
      shader.vertexShader =
        "varying vec2 finish;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nfinish = uv;"
        )
      shader.fragmentShader =
        "varying vec2 finish;\n" +
        shader.fragmentShader
          .replace(
            "#include <metalnessmap_fragment>",
            "float metalnessFactor = finish.x;"
          )
          .replace(
            "#include <roughnessmap_fragment>",
            "float roughnessFactor = finish.y;"
          )
      if (!landing) return
      shader.uniforms.boardFrame = clock
      shader.uniforms.mmPerUnit = { value: chips.scale.z }
      shader.vertexShader =
        `
        attribute vec2 uv1;
        uniform float boardFrame, mmPerUnit;
        varying float presence;
      ` +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
        #include <begin_vertex>
        float age = boardFrame - uv1.x * 512.;
        float lift = smoothstep(0., 22., -age);
        transformed.z += (uv1.y - .5) * 18. * lift / mmPerUnit;
        presence = smoothstep(-24., -17., age);
      `
        )
      shader.fragmentShader =
        "varying float presence;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `
        #include <color_fragment>
        if (presence < .001) discard;
        diffuseColor.a *= presence;
      `
        )
    }
    return material
  }
  const substrate = surface(false)
  for (const mesh of [part("Flex"), part("Lands"), part("Vias"), cell])
    mesh.material = substrate
  chips.material = surface(true)

  // Interpolate the recorded arrival along each trace. Branches light up
  // from the pads that feed them, including when scrolling backwards.
  const copper = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0.95, 0.38, 0.072),
    roughness: 0.26,
    metalness: 0.78,
    side: THREE.DoubleSide,
  })
  copper.onBeforeCompile = (shader) => {
    shader.uniforms.boardFrame = clock
    shader.vertexShader =
      "varying float arrival;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\narrival = uv.x * 512.;"
      )
    shader.fragmentShader =
      `
      uniform float boardFrame;
      varying float arrival;
    ` +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
      float age = boardFrame + 12. - arrival;
      if (age < 0.) discard;
      float pulse = 1. - smoothstep(0., 6., age);
      float tail = 1. - smoothstep(0., 23., age);
      totalEmissiveRadiance += vec3(1., .36, .035) * (.24 + 2.8 * tail);
      totalEmissiveRadiance += vec3(1., .76, .32) * 5.2 * pulse;
    `
      )
  }
  traces.material = copper

  // Share the trace buffers without their triangle indices. Local halos at
  // the wavefront keep the copper legible without a full-screen bloom pass.
  const vertices = new THREE.BufferGeometry()
  vertices.setAttribute("position", traces.geometry.getAttribute("position"))
  vertices.setAttribute("uv", traces.geometry.getAttribute("uv"))
  const viewport = { value: 1 }
  const glow = new THREE.Points(
    vertices,
    new THREE.ShaderMaterial({
      uniforms: { boardFrame: clock, viewportHeight: viewport },
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        uniform float boardFrame, viewportHeight;
        varying float intensity;
        void main() {
          float age = boardFrame + 12. - uv.x * 512.;
          if (age < 0. || age > 22.) {
            gl_Position = vec4(2., 2., 2., 1.);
            gl_PointSize = 1.;
            return;
          }
          intensity = 1. - smoothstep(0., 22., age);
          vec4 p = modelViewMatrix * vec4(position, 1.);
          p.z += .07;
          gl_Position = projectionMatrix * p;
          gl_PointSize = clamp(.72 * viewportHeight * projectionMatrix[1][1], 4., 28.);
        }
      `,
      fragmentShader: `
        varying float intensity;
        void main() {
          vec2 d = gl_PointCoord - .5;
          float halo = exp(-18. * dot(d, d));
          gl_FragColor = vec4(1., .51, .12, .044 * halo * intensity);
        }
      `,
    })
  )
  traces.add(glow)

  function update(
    open: number,
    scroll: number,
    weight: number,
    dt: number,
    reduced: boolean,
    height: number
  ) {
    // Sample the same filtered position as the camera. Never restart or run
    // a timer when React switches the caption halfway through the shot.
    const target = THREE.MathUtils.clamp(scroll, 0, 1)
    if (reduced) {
      replaying = false
      progress = 1
    } else if (replaying) {
      progress = Math.min(1, progress + dt / 8)
      if (progress === 1) replaying = false
    } else {
      progress += (target - progress) * weight
      if (Math.abs(target - progress) < 0.00001) progress = target
    }
    group.visible = open > 0.055
    if (!group.visible) return false
    cell.position.z = cellZ + 22 * open ** 2
    viewport.value = height
    clock.value = assemblyFrame(progress)
    glow.visible = clock.value > 133 && clock.value < 388
    return replaying ? dt > 0 : !reduced && progress !== target
  }
  return {
    group,
    update,
    replay: () => {
      progress = 0.25
      replaying = true
    },
    endReplay: () => {
      replaying = false
    },
  }
}
