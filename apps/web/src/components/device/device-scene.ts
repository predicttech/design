import * as THREE from "three"
import { createLighting } from "./device-lighting"
import {
  board,
  circuitShot,
  dayEnd,
  dayShot,
  hero,
  layers,
  openingShot,
  wingWeight,
} from "./device-opening"
import { createElectronics } from "./precision-board"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js"
import {
  contraction,
  detailLabels,
  finishes,
  isAnatomy,
  serial,
  tour,
  type ModelState,
  type View,
} from "./device-story"

type Pose = {
  yaw: number
  pitch: number
  roll: number
  span: number
  focus: number
  depth: number
  side: number
  bend: number
  open: number
}

// Dimensions are in mm. Focus follows the part being examined, even when rotated.
const overview: Pose = {
  yaw: -0.48,
  pitch: 0.18,
  roll: 0.26,
  span: 237,
  side: 0,
  focus: 0,
  depth: -11,
  bend: 0.47,
  open: 0,
}
// Where the band rests in the stats section: square to the camera, the
// printed side forward.
const front: Pose = {
  yaw: 0,
  pitch: 0,
  roll: 0,
  span: 237,
  side: 0,
  focus: 0,
  depth: 0,
  bend: 0.3,
  open: 0,
}
const poses: Partial<Record<View, Partial<Pose>>> = {
  hero,
  print: {
    yaw: 0,
    pitch: 0.1,
    roll: -0.864,
    span: 50,
    side: 57,
    focus: 82,
    depth: -3.8,
    bend: 0,
  },
  number: {
    yaw: 0,
    pitch: 0.13,
    roll: -0.864,
    side: 57.5,
    focus: 82.5,
    depth: -3.8,
    span: 41,
    bend: 0,
  },
  layers,
  board,
  electrodes: { yaw: -2.86, pitch: 0.35, roll: -0.18, bend: 0.5, span: 228 },
  sound: {
    yaw: -0.77,
    pitch: 0.55,
    roll: -0.29,
    span: 108,
    focus: 28,
    depth: -4,
  },
  touch: {
    yaw: 0.64,
    pitch: -0.22,
    roll: -0.48,
    span: 123,
    focus: -21,
    depth: -4,
  },
  heat: {
    yaw: -2.86,
    pitch: 0.28,
    roll: 0.47,
    span: 124,
    focus: 61,
    depth: -20,
  },
  fes: { yaw: -3.33, pitch: 0.49, roll: -0.41, span: 225, bend: 0.74 },
  bend: { yaw: -1.15, pitch: -0.26, roll: -0.27, span: 225 },
  bridge: { yaw: -0.38, pitch: -0.38, roll: 0.69, span: 91, depth: -4 },
  contact: {
    yaw: -2.67,
    pitch: 0.84,
    roll: 0.14,
    span: 145,
    focus: -58,
    depth: -22,
  },
  signal: {
    yaw: -2.83,
    pitch: -0.51,
    roll: -0.22,
    span: 154,
    focus: 51,
    depth: -15,
  },
  meal: { yaw: -0.59, pitch: -0.24, roll: 0.18, span: 246, bend: 0.62 },
}
const anatomyPose: Pose = {
  yaw: -0.55,
  pitch: 0.08,
  roll: -0.36,
  span: 480,
  side: 0,
  focus: 0,
  depth: 0,
  bend: 0,
  open: 0,
}

function poseFor(state: ModelState) {
  switch (state.view) {
    case "movement":
      return { ...anatomyPose, yaw: -2.03, span: 535, roll: -0.25 }
    case "recovery":
      return { ...anatomyPose, yaw: -2.89, span: 437, roll: -0.4, focus: 22 }
    case "glucose":
      return { ...anatomyPose, yaw: -2.41, span: 535, roll: -0.3 }
    case "uptake":
      return { ...anatomyPose, yaw: -3.18, span: 409, roll: -0.45, focus: 17 }
  }
  const pose = { ...overview, ...poses[state.view] }
  if (
    state.view === "bend" ||
    state.view === "bridge" ||
    state.view === "contact"
  ) {
    pose.bend = state.bend
  }
  return pose
}

const cueViews = new Set<View>(["sound", "touch", "heat", "fes"])
const poseKeys = Object.keys(overview) as (keyof Pose)[]
const shortTurn = (angle: number) =>
  Math.atan2(Math.sin(angle), Math.cos(angle))

// A reversible camera track. Native scroll determines the shot even when
// stopped between two cards. Arc away from a close-up before orbiting around
// the edge, then move back in to meet the next detail exactly.
function shotAt(
  scroll: number,
  state: ModelState,
  target: Pose,
  boardsReady: boolean
) {
  if (state.view === "print" || state.view === "number") return target
  if (scroll < 0) return openingShot(scroll + 1, boardsReady)
  // Stay on the same board across the caption change, even on reverse scroll.
  if (scroll <= 1 && !isAnatomy(state.view))
    return scroll < dayEnd
      ? dayShot(scroll, boardsReady)
      : circuitShot((scroll - dayEnd) / (1 - dayEnd), boardsReady)
  const index = Math.round(scroll)
  const distance = scroll - index
  const near = index + Math.sign(distance)
  const view = tour[near]?.view
  const centre = tour[index]?.view ?? "hero"
  if (isAnatomy(centre) !== isAnatomy(state.view)) return target
  const base =
    state.view === centre ? target : poseFor({ ...state, view: centre })
  if (!distance || !view)
    return !boardsReady && base.open ? { ...base, open: 0 } : base

  const t = Math.abs(distance)
  const mix = t * t * (3 - 2 * t)
  const arc = Math.sin(Math.PI * scroll)
  const pose = { ...base }
  if (isAnatomy(view) === isAnatomy(centre)) {
    const next = poseFor({ ...state, view })
    for (const key of poseKeys) {
      const delta = next[key] - pose[key]
      pose[key] += (key === "yaw" ? shortTurn(delta) : delta) * mix
    }
    if (!boardsReady) pose.open = 0
    // Seat the stack before the band turns to reveal its underside.
    if (
      boardsReady &&
      ((centre === "board" && view === "electrodes") ||
        (centre === "electrodes" && view === "board"))
    ) {
      const seat = Math.max(0, 1 - (centre === "board" ? t : 1 - t) * 1.85)
      pose.open = Math.max(base.open, next.open) * seat * seat * (3 - 2 * seat)
    }
  } else {
    // The anatomical model and the band are in different coordinate systems.
    // Match the direction and speed of their turns across the dissolve.
    pose.yaw -= distance * 0.82
  }
  pose.yaw += arc * 0.33
  pose.roll += arc * 0.19
  pose.pitch += Math.sin(2 * Math.PI * scroll) * 0.105
  pose.span *= 1 + arc * arc * (0.12 + 0.12 * Math.max(0, 1 - pose.span / 245))
  pose.bend *= Math.max(0, 1 - pose.open * 4)
  return pose
}

type Part = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
function partsOf<T extends string>(group: THREE.Group, names: readonly T[]) {
  const parts: Record<string, Part> = {}
  group.traverse((object) => {
    if (object instanceof THREE.Mesh) parts[object.name] = object as Part
  })
  for (const name of names) {
    if (!parts[name]) throw new Error("Missing 3D component " + name)
  }
  return parts as Record<T, Part>
}

function disposeGroup(group: THREE.Object3D) {
  const materials = new Set<THREE.Material>()
  group.traverse((child) => {
    if (!(child instanceof THREE.Mesh || child instanceof THREE.Points)) return
    child.geometry.dispose()
    materials.add(child.material)
  })
  for (const material of materials) {
    if ("map" in material && material.map instanceof THREE.Texture)
      material.map.dispose()
    material.dispose()
  }
}

function inscription() {
  const canvas = document.createElement("canvas")
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext("2d")!
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  const print = (value: string) => {
    ctx.clearRect(0, 0, 512, 256)
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillStyle = "rgba(255,255,255,.91)"
    ctx.font = "500 170px Arial"
    ctx.fillText(value, 256, 132)
    texture.needsUpdate = true
  }
  return { texture, print }
}

// Three 120 ms pulses in each 1.6 s cycle.
function fesPulse(time: number) {
  const t = time % 1.6
  if (t > 0.6) return 0
  const k = (t % 0.2) / 0.2
  return k < 0.6 ? 1.8 * Math.sin((k / 0.6) * Math.PI) : 0
}

// Haptics: two short buzzes, then a pause. Returns an offset in mm.
function buzzing(time: number) {
  const t = time % 1.4
  return t < 0.16 || (t > 0.26 && t < 0.42)
}
function buzz(time: number) {
  return buzzing(time) ? 1.8 * Math.sin(time * 2 * Math.PI * 40) : 0
}

// These meshes come from the launch film's 213 exterior. The artwork is real
// geometry. The red channel stores the graphite fade in the flat rest pose.
async function loadBand(loader: GLTFLoader) {
  const group = (await loader.loadAsync("/device/x-band.glb")).scene
  const parts = partsOf(group, [
    "Shell",
    "Cap",
    "Logo",
    "Bridge",
    "Electrode",
    "Sensor",
  ])
  const knit = new THREE.TextureLoader().load("/device/knit.webp")
  knit.flipY = false
  knit.colorSpace = THREE.SRGBColorSpace
  knit.wrapS = knit.wrapT = THREE.RepeatWrapping
  knit.anisotropy = 4
  const silicone = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.36,
    metalness: 0.2,
  })
  // The 213 mesh has one relative bend target, zero in the rigid centre.
  // Sample it with a separate weight for each arm, shared by the shell,
  // printed geometry and contacts. This needs no extra vertices or draw calls.
  const flex = new THREE.Vector4()
  const serialMark = inscription()
  silicone.addEventListener("dispose", () => serialMark.texture.dispose())
  function animateArms(material: THREE.MeshStandardMaterial) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.armFlex = { value: flex }
      shader.vertexShader =
        "uniform vec4 armFlex;\n" +
        shader.vertexShader
          .replace(
            "#include <morphnormal_vertex>",
            `
          vec2 pair = position.y > 0.0 ? armFlex.xy : armFlex.zw;
          float amount = position.x < 0.0 ? pair.x : pair.y;
          objectNormal += getMorph(gl_VertexID, 0, 1).xyz * amount;
        `
          )
          .replace(
            "#include <morphtarget_vertex>",
            `
          transformed += getMorph(gl_VertexID, 0, 0).xyz * amount;
        `
          )
      if (material === silicone) {
        // Project the ink in the flat 213 shell's coordinates. The upper-right
        // wordmark begins 8.63 mm inboard of (61, 86.5). Centre the serial
        // 15 mm inboard, on the same baseline, before applying the arm morph.
        shader.uniforms.editionInk = { value: serialMark.texture }
        shader.uniforms.shellScale = { value: parts.Shell.scale.x }
        shader.vertexShader =
          "varying vec3 editionUV; uniform float shellScale;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            `
            #include <begin_vertex>
            vec2 wing = position.xy * shellScale - vec2(61.0, 86.5);
            vec2 along = vec2(cos(0.864), sin(0.864));
            vec2 printMM = vec2(dot(wing, along) + 15.0, dot(wing, vec2(-along.y, along.x)));
            editionUV = vec3(printMM / vec2(10.0, 5.0) + 0.5, normal.z);
          `
          )
        shader.fragmentShader =
          "varying vec3 editionUV; uniform sampler2D editionInk;\n" +
          shader.fragmentShader.replace(
            "#include <color_fragment>",
            `
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.009, .008, .017), vColor.r);
            float ink = texture2D(editionInk, editionUV.xy).a * step(0.7, editionUV.z);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), ink);
          `
          )
      }
    }
  }
  parts.Cap.material = parts.Shell.material = silicone
  parts.Bridge.material = new THREE.MeshStandardMaterial({
    map: knit,
    roughness: 0.87,
  })
  parts.Logo.material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x575665,
    roughness: 0.48,
  })
  parts.Electrode.material = new THREE.MeshStandardMaterial({
    color: 0xd6d9df,
    roughness: 0.27,
    metalness: 0.75,
  })
  parts.Sensor.material = new THREE.MeshStandardMaterial({
    color: 0x101425,
    roughness: 0.18,
    metalness: 0.43,
  })
  for (const material of [
    silicone,
    parts.Logo.material,
    parts.Electrode.material,
    parts.Sensor.material,
  ])
    animateArms(material)
  const offsets = {
    Cap: 42,
    Shell: -29,
    Logo: -29,
    Bridge: -29,
    Electrode: -43,
    Sensor: -39,
  }
  const layers = Object.entries(parts).map(([name, mesh]) => ({
    mesh,
    z: mesh.position.z,
    offset: offsets[name as keyof typeof offsets],
  }))
  const tint = new THREE.Color()
  let lastNumber = -1
  const update = (
    pose: Pose,
    state: ModelState,
    weight: number,
    phase: number,
    amplitude: number,
    upperFlex: number,
    lowerFlex: number,
    cue: number
  ) => {
    // A diagonal travelling wave. Settle to a common bend before separating the layers.
    const lift = amplitude * Math.max(0, 1 - pose.open * 4) * 0.32
    const arm = (delay: number, flexion: number) =>
      THREE.MathUtils.clamp(
        pose.bend + flexion + lift * Math.sin(phase - delay),
        0,
        1
      )
    flex.set(
      arm(0, upperFlex),
      arm(1.18, upperFlex),
      arm(2.7, lowerFlex),
      arm(3.88, lowerFlex)
    )
    // Clear the rear wing from the opening in the PCB before the close-up.
    const separation =
      pose.open *
      Math.max(1, pose.open) *
      (1 + 1.4 * THREE.MathUtils.smoothstep(pose.open, 1, 1.95))
    for (const { mesh, z, offset } of layers) {
      mesh.morphTargetInfluences![0] = pose.bend
      mesh.position.z = z + separation * offset
    }
    if (state.number !== lastNumber) {
      serialMark.print(serial(state.number))
      lastNumber = state.number
    }
    silicone.color.lerp(tint.set(finishes[state.finish].shell), weight)
    parts.Sensor.material.emissive.setHex(0x5917ff)
    parts.Sensor.material.emissiveIntensity =
      state.view === "signal" ? contraction("signal", state.progress) : 0
    // Temperature: the shell warms and cools slowly.
    silicone.emissive.setHex(0xff5a1f)
    silicone.emissiveIntensity =
      state.view === "heat" ? 0.22 + 0.33 * (0.5 - 0.5 * Math.cos(cue * 2.1)) : 0
    // FES: bursts of three sharp pulses through the contacts, then a rest.
    parts.Electrode.material.emissive.setHex(0x8504fe)
    parts.Electrode.material.emissiveIntensity =
      state.view === "fes" ? fesPulse(cue) : 0
  }
  // Contact centres in millimetres, in the same rest and flexed poses as
  // the 213 asset. Follow the respective arm even during the ripple.
  function locate(point: THREE.Vector3, view: View, open: number) {
    switch (view) {
      case "layers":
        return point.set(0, 27, 42 * open * Math.max(1, open))
      case "board":
        return point.set(-2.1, 38, 0.32)
      case "bridge":
        return point.set(0, 0, -3.6)
      case "electrodes":
        return point.set(-58.57, 85.46 - 17.85 * flex.x, -4.34 - 27.44 * flex.x)
      case "contact":
        return point.set(
          -58.57,
          -85.46 + 17.85 * flex.z,
          -4.34 - 27.44 * flex.z
        )
      case "signal":
        return point.set(-31.76, 54.24 - 3.21 * flex.x, -4.26 - 4.81 * flex.x)
      case "bend":
        return point.set(31.76, 54.24 - 3.21 * flex.y, -4.26 - 4.81 * flex.y)
      default:
        return point.set(0, 27, -2)
    }
  }
  // Where each Inputs & cues effect starts, in the band's millimetres: the
  // upper pod for the microphone, haptics and temperature sensor, and the
  // four skin contacts for FES. Contacts follow their arm's flex.
  function cueSources(view: View, out: THREE.Vector3[]) {
    if (view !== "fes") {
      out[0]!.set(0, 27, 0)
      return 1
    }
    const arms = [flex.x, flex.y, flex.z, flex.w]
    const sides = [
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1],
    ] as const
    for (const [i, [x, y]] of sides.entries()) {
      const bend = arms[i]!
      out[i]!.set(x * 58.57, y * (85.46 - 17.85 * bend), -4.34 - 27.44 * bend)
    }
    return 4
  }
  return { group, update, knit, locate, cueSources }
}

function createCalf(group: THREE.Group) {
  const parts = partsOf(group, [
    "Medial",
    "Lateral",
    "Soleus",
    "Muscle",
    "Bone",
  ])
  const active = [parts.Medial, parts.Lateral, parts.Soleus]
  const base = new THREE.Color("#8653c9"),
    peak = new THREE.Color("#ee8e51")
  for (const part of Object.values(parts)) {
    part.material = new THREE.MeshStandardMaterial({
      color: part === parts.Bone ? "#f3edff" : "#b4accd",
      roughness: 0.52,
      side: THREE.DoubleSide,
    })
  }
  const muscles = active.map((mesh) => ({
    mesh,
    scale: mesh.scale.clone(),
    position: mesh.position.clone(),
  }))
  const points = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1.9, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffb641 }),
    57
  )
  points.frustumCulled = false
  group.add(points)
  const transform = new THREE.Matrix4()
  const update = (state: ModelState) => {
    const power = contraction(state.view, state.progress)
    for (const { mesh, position, scale } of muscles) {
      mesh.scale
        .set(1 + 0.05 * power, 1 - 0.07 * power, 1 + 0.09 * power)
        .multiply(scale)
      mesh.position.copy(position)
      mesh.position.y += 6 * power
      mesh.material.color.copy(base).lerp(peak, power)
      mesh.material.emissive
        .copy(mesh.material.color)
        .multiplyScalar(0.18 * power)
    }
    points.visible = state.view === "uptake"
    if (!points.visible) return
    for (let i = 0; i < points.count; i++) {
      const t = (i * 0.618 + state.progress * 4) % 1
      const side = i % 2 ? 1 : -1
      const size = 1.45 * Math.sin(t * Math.PI)
      transform.makeScale(size, size, size)
      transform.setPosition(
        side * (114 - 100 * t),
        73 * Math.sin(i * 3.74) + 5 + 52 * (1 - t),
        -112 + 68 * t
      )
      points.setMatrixAt(i, transform)
    }
    points.instanceMatrix.needsUpdate = true
  }
  return { group, update }
}

export async function createDeviceScene(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  initial: ModelState,
  onStatus: (status: "band" | "electronics" | "calf" | "fallback") => void,
  anchor: HTMLElement,
  signal: AbortSignal
) {
  let status: Parameters<typeof onStatus>[0] | undefined
  function show(next: Parameters<typeof onStatus>[0]) {
    if (next === status) return
    status = next
    onStatus(next)
  }
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const band = await loadBand(loader)
  if (signal.aborted) {
    disposeGroup(band.group)
    return
  }
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true })
  } catch (error) {
    disposeGroup(band.group)
    throw error
  }
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2400)
  camera.position.z = 980
  const lighting = createLighting(scene)
  const pivot = new THREE.Group()
  scene.add(pivot)
  pivot.add(band.group)
  // Rings for the Inputs & cues concepts. They face the camera and draw over
  // the shell so each cue reads on the band from any angle.
  const cueRings = Array.from({ length: 12 }, () => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.86, 1, 64),
      new THREE.MeshBasicMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    )
    ring.renderOrder = 10
    ring.visible = false
    scene.add(ring)
    return ring
  })
  const cueSources = Array.from({ length: 4 }, () => new THREE.Vector3())
  // Per concept: colour, rings per source, cycle in seconds, start and end
  // radius in mm, and peak opacity.
  const cueLooks: Partial<
    Record<View, [number, number, number, number, number, number]>
  > = {
    sound: [0x8504fe, 3, 1.8, 6, 46, 0.8],
    touch: [0x8504fe, 2, 0.7, 8, 22, 0.9],
    heat: [0xff6a2a, 2, 3.2, 8, 34, 0.55],
    fes: [0xb98cff, 1, 0.4, 2, 12, 1],
  }
  function placeCues(view: View, on: boolean) {
    const look = on ? cueLooks[view] : undefined
    let used = 0
    if (look) {
      const [colour, perSource, cycle, from, to, peak] = look
      band.group.updateWorldMatrix(true, false)
      const sources = band.cueSources(view, cueSources)
      for (let s = 0; s < sources; s++) {
        const origin = cueSources[s]!.applyMatrix4(band.group.matrixWorld)
        for (let k = 0; k < perSource; k++) {
          const ring = cueRings[used++]!
          let t = (cue / cycle + k / perSource) % 1
          let strength = 1
          // Haptics rings only during each buzz; FES sparks only on a pulse.
          if (view === "touch") strength = Number(buzzing(cue))
          if (view === "fes") {
            const pulse = fesPulse(cue)
            strength = pulse / 1.8
            t = 1 - strength
          }
          ring.visible = strength > 0.01
          ring.position.copy(origin)
          ring.quaternion.copy(camera.quaternion)
          ring.scale.setScalar(from + (to - from) * t)
          ring.material.color.setHex(colour)
          ring.material.opacity = peak * strength * (1 - t) ** 1.4
        }
      }
    }
    for (let i = used; i < cueRings.length; i++) cueRings[i]!.visible = false
  }
  let calf: ReturnType<typeof createCalf> | undefined
  let loadingCalf = false,
    calfFailed = false
  let electronics: ReturnType<typeof createElectronics> | undefined
  let loadingElectronics = false,
    electronicsFailed = false
  let lost = false
  let state = initial
  let current = poseFor(initial)
  let target = { ...current }
  let active = false,
    frame = 0,
    lastTime = 0,
    width = 1,
    height = 1
  let zoom = 1,
    targetZoom = 1,
    spin = 0,
    pitch = 0,
    velocity = 0,
    scroll = -1,
    smoothScroll = -1,
    axis = 0.5,
    framing = initial.view === "hero" ? 1 : 0,
    wingPhase = 0,
    // Runs only while an Inputs & cues concept is on screen.
    cue = 0,
    idleFrame = false,
    drive = 0,
    amplitude = 0,
    offset = window.scrollY,
    direction = 1,
    fade = 1,
    // 0 in the story, 1 once the band has come to rest in the stats section.
    dock = 0,
    docked = 0
  let outgoing: HTMLCanvasElement | undefined
  let pointer: { x: number; y: number; time: number; id: number } | null = null
  let recolour = 0
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
  const mark = new THREE.Vector3()
  function request() {
    if (!frame && active && !document.hidden && !signal.aborted)
      frame = requestAnimationFrame(draw)
  }

  function draw(now: number) {
    frame = 0
    if (!active || document.hidden || signal.aborted || lost) return
    // Reserve full-rate rendering for interaction. At rest only the opening
    // runs, in step with the 30 fps signal field.
    if (
      idleFrame &&
      !pointer &&
      !motion.matches &&
      !state.paused &&
      smoothScroll === scroll &&
      now - lastTime < 1000 / 30 - 1
    ) {
      request()
      return
    }
    const dt = Math.min(0.05, (now - lastTime) / 1000)
    lastTime = now
    const weight = motion.matches ? 1 : 1 - Math.exp(-dt * 10)
    const wantCalf = isAnatomy(state.view)
    // A slow board download shouldn't freeze the pullback. Keep the shell
    // turning and let the layers separate when the boards become available.
    if (
      (wantCalf && !calf) ||
      (target.open && !electronics && (electronicsFailed || motion.matches))
    )
      return
    if (wantCalf !== !!calf?.group.visible) {
      // Crossfade the last rendered frame over the incoming live model. The
      // second model uses a different scale, so never tween their dimensions.
      if (!motion.matches && status && status !== "fallback") {
        outgoing ??= document.createElement("canvas")
        outgoing.width = canvas.width
        outgoing.height = canvas.height
        outgoing.setAttribute("aria-hidden", "true")
        renderer.render(scene, camera)
        outgoing.getContext("2d")?.drawImage(canvas, 0, 0)
        canvas.before(outgoing)
        fade = 0
      }
      band.group.visible = !wantCalf
      if (calf) calf.group.visible = wantCalf
      current = { ...target, yaw: target.yaw - 0.3, span: target.span * 1.08 }
    }
    if (outgoing) {
      fade = motion.matches ? 1 : Math.min(1, fade + dt * 2.4)
      outgoing.style.opacity = String(1 - fade)
      canvas.style.opacity = String(fade)
      if (fade === 1) {
        outgoing.remove()
        outgoing = undefined
        canvas.style.removeProperty("opacity")
      }
    }
    let moving = fade < 1
    // Filter the playhead before sampling. Wheel notches follow the same arc
    // as a touch drag. Chapter jumps skip the intervening orbits.
    // Don't zoom into a closed shell on slow connections. Wait at the
    // first card's framing until the actual board can travel with us.
    const destination = !electronics && target.open && scroll > 0 ? 0 : scroll
    const remaining = destination - smoothScroll
    if (
      !motion.matches &&
      Math.abs(remaining) > 0.0001 &&
      Math.abs(remaining) <= 1.05
    ) {
      smoothScroll += remaining * (1 - Math.exp(-dt * 15))
      moving = true
    } else smoothScroll = destination
    const overviewOnly = state.view === "hero" && scroll >= -0.7
    const story = motion.matches
      ? overviewOnly
        ? overview
        : target
      : shotAt(smoothScroll, state, target, !!electronics)
    if (Math.abs(dock - docked) > 0.0005) {
      docked += (dock - docked) * (motion.matches ? 1 : weight)
      moving = true
    } else docked = dock
    // Leaving the story, turn to the front view whatever detail was last.
    let shot = story
    if (docked > 0) {
      shot = { ...story }
      for (const key of poseKeys) {
        const delta = front[key] - story[key]
        shot[key] += (key === "yaw" ? shortTurn(delta) : delta) * docked
      }
    }
    for (const property of poseKeys) {
      let delta = shot[property] - current[property]
      if (property === "yaw") delta = shortTurn(delta)
      if (Math.abs(delta) > 0.0004) {
        current[property] += delta * weight
        moving = true
      } else current[property] = shot[property]
    }
    // The wave travels along the four arms in scroll space. A small amount
    // of additional flex trails the input and damps out without an idle loop.
    if (motion.matches) amplitude = drive = 0
    if (amplitude > 0.003 || drive > 0.003) {
      amplitude += (drive - amplitude) * (1 - Math.exp(-dt * 12))
      drive *= Math.exp(-dt * 4.5)
      moving = true
    } else amplitude = 0
    const detail = state.view === "print" || state.view === "number"
    const arrival = Math.min(1, smoothScroll + 1)
    const travel =
      motion.matches || detail || smoothScroll < 0
        ? 0
        : Math.sin(Math.PI * smoothScroll)
    const phase = smoothScroll * 4.9 + direction * amplitude * 0.62
    const ripple = Math.min(1, Math.abs(travel) * 0.81 + amplitude * 0.53)
    if (!pointer && !motion.matches && Math.abs(velocity) > 0.005) {
      spin += velocity * dt
      velocity *= Math.exp(-dt * 7)
      moving = true
    }
    // A locked camera at rest. Each wing mirrors its opposite, with the
    // nearer pair following the far pair by just under a second.
    const breath = motion.matches || detail ? 0 : wingWeight(arrival)
    const floating = breath > 0 && !state.paused && !pointer
    if (floating)
      wingPhase = (wingPhase + (dt * 2 * Math.PI) / 24) % (2 * Math.PI)
    // Scroll adds a single undulation to the same mirrored wing pairs.
    // Pausing the clock still leaves the pose directly controllable by scroll.
    const wave = wingPhase + arrival * 2 * Math.PI
    const upperFlex = breath * 0.095 * Math.sin(wave)
    const lowerFlex = breath * 0.075 * Math.sin(wave - 0.24)
    const turn = amplitude * Math.sin(phase - 1.2) * 0.28
    pivot.rotation.set(
      current.pitch + pitch + turn * 0.13,
      current.yaw + spin - turn * 0.46,
      current.roll + turn * 0.19,
      "ZXY"
    )
    const cueing =
      !motion.matches &&
      !state.paused &&
      band.group.visible &&
      cueViews.has(state.view)
    if (cueing) cue += dt
    const model = band.group.visible ? band.group : calf!.group
    model.position.set(
      -current.side + (cueing && state.view === "touch" ? buzz(cue) : 0),
      -current.focus,
      -current.depth
    )
    if (band.group.visible) {
      band.update(
        current,
        state,
        recolour > 0 ? weight : 1,
        phase,
        ripple,
        upperFlex,
        lowerFlex,
        cue
      )
      if (
        electronics?.update(
          current.open,
          smoothScroll,
          weight,
          state.paused ? 0 : dt,
          motion.matches,
          canvas.height
        )
      ) {
        moving = true
      }
      recolour = Math.max(0, recolour - dt)
    } else {
      calf!.update(state)
      recolour = 0
    }
    if (Math.abs(zoom - targetZoom) > 0.001) {
      zoom += (targetZoom - zoom) * weight
      moving = true
    } else zoom = targetZoom
    const span = (current.span / zoom) * (1 - turn * 0.07)
    const intro = detail
      ? 0
      : motion.matches
        ? Number(state.view === "hero" && !overviewOnly)
        : Math.max(0, 1 - arrival / 0.55)
    const placement = intro * intro * (3 - 2 * intro)
    const previousFraming = framing
    if (Math.abs(framing - placement) > 0.0001) {
      framing += (placement - framing) * weight
      moving = true
    } else framing = placement
    // Follow the actual camera, not the raw wheel position. Otherwise the
    // left wing can be masked away before a fast scroll moves it clear.
    if (framing !== previousFraming)
      canvas.style.setProperty("--mask-shift", String(1 - framing))
    // Fit both moving tips in the opening, including portrait screens.
    const room =
      width *
      THREE.MathUtils.lerp(
        THREE.MathUtils.lerp((1 - axis) * 2, 0.5, framing),
        0.42,
        docked
      )
    const wide = THREE.MathUtils.smoothstep(width / height, 2, 2.8)
    const half =
      Math.max(
        span * (1 - 0.12 * wide * framing),
        (span * 0.93 * height) / room
      ) / 2
    const full = (2 * half * width) / height
    const sway = smoothScroll > 1 ? travel * travel * 0.28 : 0
    let centre = axis - (axis - 0.5) * (framing + (1 - framing) * sway)
    // Come to the middle of the screen while docking.
    centre += (0.5 - centre) * docked
    const portrait = THREE.MathUtils.smoothstep(height / width, 0.75, 1.15)
    // In the hero the band sits below the heading, high enough that its
    // lower arms clear the fade at the bottom of the canvas.
    camera.top = half * (1 + (0.3 - portrait * 0.14) * framing)
    camera.bottom = camera.top - 2 * half
    camera.right = full * (1 - centre)
    camera.left = -full * centre
    camera.updateProjectionMatrix()
    lighting.update(
      pivot.rotation.y,
      pivot.rotation.x,
      smoothScroll,
      !band.group.visible,
      framing
    )
    placeCues(state.view, cueing)
    renderer.render(scene, camera)
    show(!band.group.visible ? "calf" : electronics ? "electronics" : "band")
    if (state.view === "hero" || detailLabels[state.view]) {
      band
        .locate(mark, state.view, current.open)
        .applyMatrix4(band.group.matrixWorld)
        .project(camera)
      const side = mark.x > 2 * centre - 1 ? "left" : "right"
      // Fade the callout while the detail turns away from the viewer.
      anchor.style.opacity =
        state.view === "hero"
          ? ""
          : String(Math.max(0, 1 - travel * travel * 1.6))
      if (anchor.dataset.side !== side) anchor.dataset.side = side
      anchor.style.transform =
        "translate(" +
        ((mark.x + 1) * width) / 2 +
        "px," +
        ((1 - mark.y) * height) / 2 +
        "px)"
    }
    idleFrame = !moving && recolour <= 0 && (floating || cueing)
    if (moving || recolour > 0 || floating || cueing) request()
  }

  function resize() {
    axis = Number(getComputedStyle(canvas).getPropertyValue("--axis")) || 0.5
    width = Math.max(1, canvas.clientWidth)
    height = Math.max(1, canvas.clientHeight)
    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        2,
        Math.sqrt(1550000 / (width * height))
      )
    )
    renderer.setSize(width, height, false)
    request()
  }
  function reset() {
    spin = pitch = velocity = 0
    targetZoom = 1
    request()
  }
  function setState(next: ModelState) {
    if (state.view !== next.view) {
      if (next.view !== "board") electronics?.endReplay()
      // Carry the drag orientation into the new pose before releasing the input.
      current.yaw += spin
      current.pitch += pitch
      reset()
    }
    if (state.finish !== next.finish) recolour = 0.6
    state = next
    target = poseFor(state)
    if (!target.open) electronicsFailed = false
    if (!isAnatomy(state.view)) calfFailed = false
    if (target.open) loadElectronics()
    if (isAnatomy(state.view)) loadCalf()
    request()
  }

  function loadElectronics() {
    if (!electronics && !loadingElectronics && !electronicsFailed) {
      loadingElectronics = true
      loader
        .loadAsync("/device/electronics.glb")
        .then(({ scene: model }) => {
          if (signal.aborted) {
            disposeGroup(model)
            return
          }
          electronics = createElectronics(model)
          band.group.add(model)
          request()
        })
        .catch(() => {
          loadingElectronics = false
          electronicsFailed = !!target.open
          if (target.open && !signal.aborted) show("fallback")
        })
    }
  }

  function loadCalf() {
    if (!calf && !loadingCalf && !calfFailed) {
      loadingCalf = true
      loader
        .loadAsync("/device/calf.glb")
        .then(({ scene: model }) => {
          if (signal.aborted) {
            disposeGroup(model)
            return
          }
          calf = createCalf(model)
          calf.group.visible = false
          pivot.add(calf.group)
          request()
        })
        .catch(() => {
          loadingCalf = false
          calfFailed = isAnatomy(state.view)
          if (!signal.aborted && isAnatomy(state.view)) show("fallback")
        })
    }
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const visibility = new IntersectionObserver((entries) => {
    active = !!entries.at(-1)?.isIntersecting
    request()
  })
  visibility.observe(canvas)
  document.addEventListener("visibilitychange", request, { signal })
  motion.addEventListener("change", request, { signal })
  canvas.addEventListener(
    "webglcontextlost",
    (event) => {
      event.preventDefault()
      lost = true
      show("fallback")
    },
    { signal }
  )
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      lost = false
      request()
    },
    { signal }
  )
  canvas.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary || event.button !== 0) return
      canvas.setPointerCapture(event.pointerId)
      pointer = {
        x: event.clientX,
        y: event.clientY,
        time: event.timeStamp,
        id: event.pointerId,
      }
      velocity = 0
    },
    { signal }
  )
  canvas.addEventListener(
    "pointermove",
    (event) => {
      if (!pointer || pointer.id !== event.pointerId) return
      const dx = ((event.clientX - pointer.x) * 5) / width
      spin += dx
      if (dx && !motion.matches) {
        direction = Math.sign(dx)
        drive = Math.min(0.72, drive + Math.abs(dx) * 0.56)
      }
      pitch = THREE.MathUtils.clamp(
        pitch + ((event.clientY - pointer.y) * 3) / height,
        -1.22,
        1.22
      )
      velocity = THREE.MathUtils.clamp(
        (dx * 1000) / Math.max(8, event.timeStamp - pointer.time),
        -5,
        5
      )
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.time = event.timeStamp
      request()
    },
    { signal }
  )
  canvas.addEventListener(
    "lostpointercapture",
    (event) => {
      if (!pointer || pointer.id !== event.pointerId) return
      if (event.timeStamp - pointer.time > 70) velocity = 0
      pointer = null
      request()
    },
    { signal }
  )
  signal.addEventListener(
    "abort",
    () => {
      observer.disconnect()
      visibility.disconnect()
      cancelAnimationFrame(frame)
      outgoing?.remove()
      disposeGroup(pivot)
      lighting.dispose()
      renderer.dispose()
    },
    { once: true }
  )
  band.knit.onUpdate = request
  resize()
  return {
    setState,
    reset,
    replayBoard() {
      electronics?.replay()
      reset()
    },
    scroll(value: number) {
      const delta = window.scrollY - offset
      offset = window.scrollY
      if (value !== scroll || (delta && value === -1)) {
        // Avoid wheel impulses throughout the opening and the macro push-in.
        if (delta && !motion.matches && value > 1 && scroll >= 1) {
          direction = Math.sign(delta)
          drive = Math.min(1, drive + Math.abs(delta) * 0.0075)
        }
        if (Math.abs(value - 1) > 0.004) electronics?.endReplay()
        scroll = value
        if (value > -1 && value < 2) loadElectronics()
        if (value > 10 && value < 11) loadCalf()
        request()
      }
    },
    dock(value: number) {
      const next = THREE.MathUtils.clamp(value, 0, 1)
      if (next !== dock) {
        dock = next
        request()
      }
    },
    zoom(by: number) {
      targetZoom = THREE.MathUtils.clamp(targetZoom + by, 0.65, 2.35)
      request()
    },
    rotate(by: number) {
      spin += by
      request()
    },
  }
}
