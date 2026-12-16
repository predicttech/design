// The three.js scene for task figures: capsule meshes with an outline hull,
// contact shadows, lights and props. One stage draws every figure on a page.

import {
  BackSide,
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type Material,
} from "three"

import {
  PRIMS,
  fitCamera,
  focusFov,
  propParts,
  supportHeight,
  type Pose,
  type PreparedMotion,
  type RoomProp,
} from "./rig"

export type FigureTheme = {
  body: string
  limb: string
  joint: string
  line: string
  prop: string
  floor: string
  assist: string
}

const TORSO = /^(pelvis|abdomen|chest|head)$/
const JOINT_PART = /^(neck|deltoid_[lr])$/
const FINGERS = /^(fing|index|thumb)/
const SHADOWED = /^(pelvis|abdomen|chest|head|thigh|shin|foot|toes|palm|forearm|upper_arm|deltoid)/
/** Width of the outline hull, in metres. */
const OUTLINE = 0.0055
const JOINT_BALLS = (["l", "r"] as const).flatMap((side) =>
  (
    [
      ["elbow", 0.043],
      ["wrist", 0.029],
      ["hip", 0.074],
      ["knee", 0.057],
      ["ankle", 0.043],
    ] as const
  ).map(([joint, radius]) => [`${joint}_${side}`, radius] as const)
)
const BLOBS = 40
/** Height above a support under which a part casts a contact shadow. */
const BLOB_REACH = 0.07
export const FIGURE_FOV = 28
const UP = new Vector3(0, 1, 0)
const SUN = new Vector3(0.55, 1.25, 0.9).normalize()

/** A soft round texture for contact shadows and the floor disc. */
export function radialTexture() {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 128
  const context = canvas.getContext("2d")!
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, "rgba(255,255,255,1)")
  gradient.addColorStop(0.55, "rgba(255,255,255,0.55)")
  gradient.addColorStop(1, "rgba(255,255,255,0)")
  context.fillStyle = gradient
  context.fillRect(0, 0, 128, 128)
  return new CanvasTexture(canvas)
}

export type StageMaterials = {
  body: MeshStandardMaterial
  limb: MeshStandardMaterial
  joint: MeshStandardMaterial
  line: MeshBasicMaterial
  prop: MeshStandardMaterial
  wall: MeshStandardMaterial
  mark: MeshBasicMaterial
  assist: MeshStandardMaterial
  disc: MeshBasicMaterial
}

type Fit = { target: Vector3; dist: number; fov: number }

export class FigureStage {
  scene = new Scene()
  camera = new PerspectiveCamera(FIGURE_FOV, 1, 0.05, 60)
  mat: StageMaterials = {
    body: new MeshStandardMaterial({ roughness: 0.6, metalness: 0 }),
    limb: new MeshStandardMaterial({ roughness: 0.6, metalness: 0 }),
    joint: new MeshStandardMaterial({ roughness: 0.5, metalness: 0 }),
    line: new MeshBasicMaterial({ side: BackSide }),
    prop: new MeshStandardMaterial({ roughness: 0.92, metalness: 0 }),
    wall: new MeshStandardMaterial({
      roughness: 0.9,
      metalness: 0,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
    mark: new MeshBasicMaterial({ transparent: true, opacity: 0.7 }),
    assist: new MeshStandardMaterial({
      roughness: 0.5,
      metalness: 0,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    }),
    disc: new MeshBasicMaterial({ transparent: true, depthWrite: false }),
  }
  private parts: { mesh: Mesh; so: Matrix4; i: number }[] = []
  private balls: { mesh: Mesh; frame: string; so: Matrix4 }[] = []
  private blobs: Mesh<PlaneGeometry, MeshBasicMaterial>[] = []
  private sun = new DirectionalLight(0xffffff, 2.1)
  private hemi = new HemisphereLight(0xffffff, 0x444444, 1.35)
  private disc: Mesh
  private fits = new WeakMap<PreparedMotion, Map<number, Fit>>()
  private texture = radialTexture()

  constructor() {
    const capsules = new Map<string, CapsuleGeometry>()
    const capsule = (length: number) => {
      const key = length.toFixed(4)
      let geometry = capsules.get(key)
      if (!geometry) {
        geometry = new CapsuleGeometry(1, length, 6, 16)
        capsules.set(key, geometry)
      }
      return geometry
    }
    PRIMS.forEach((def, i) => {
      const radius = def.r[def.axis]
      const turn =
        def.axis === "y"
          ? new Matrix4()
          : def.axis === "x"
            ? new Matrix4().makeRotationZ(-Math.PI / 2)
            : new Matrix4().makeRotationX(Math.PI / 2)
      const material = TORSO.test(def.name)
        ? this.mat.body
        : JOINT_PART.test(def.name)
          ? this.mat.joint
          : this.mat.limb
      const mesh = new Mesh(capsule((2 * def.L) / radius), material)
      mesh.matrixAutoUpdate = false
      mesh.castShadow = mesh.receiveShadow = true
      this.parts.push({
        mesh,
        so: new Matrix4().makeScale(def.r.x, def.r.y, def.r.z).multiply(turn),
        i,
      })
      this.scene.add(mesh)
      if (FINGERS.test(def.name)) return
      // An inverted hull a little larger than the part draws its outline.
      const hull = new Mesh(capsule((2 * def.L) / (radius + OUTLINE)), this.mat.line)
      hull.matrixAutoUpdate = false
      this.parts.push({
        mesh: hull,
        so: new Matrix4()
          .makeScale(def.r.x + OUTLINE, def.r.y + OUTLINE, def.r.z + OUTLINE)
          .multiply(turn),
        i,
      })
      this.scene.add(hull)
    })
    const sphere = new SphereGeometry(1, 16, 12)
    for (const [frame, radius] of JOINT_BALLS) {
      const mesh = new Mesh(sphere, this.mat.joint)
      mesh.matrixAutoUpdate = false
      mesh.castShadow = mesh.receiveShadow = true
      this.balls.push({ mesh, frame, so: new Matrix4().makeScale(radius, radius, radius) })
      this.scene.add(mesh)
    }
    const flat = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
    for (let i = 0; i < BLOBS; i++) {
      const blob = new Mesh(
        flat,
        new MeshBasicMaterial({
          color: 0x000000,
          map: this.texture,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        })
      )
      blob.renderOrder = 1
      blob.visible = false
      this.blobs.push(blob)
      this.scene.add(blob)
    }
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(1024, 1024)
    this.sun.shadow.radius = 5
    this.sun.shadow.bias = -4e-4
    this.sun.shadow.normalBias = 0.015
    this.scene.add(this.sun, this.sun.target, this.hemi)
    const shadowFloor = new Mesh(
      new PlaneGeometry(40, 40).rotateX(-Math.PI / 2),
      new ShadowMaterial({ opacity: 0.32 })
    )
    shadowFloor.receiveShadow = true
    this.disc = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), this.mat.disc)
    this.disc.position.y = 0.001
    this.disc.renderOrder = -1
    this.mat.disc.map = this.texture
    this.scene.add(shadowFloor, this.disc)
  }

  setTheme(theme: FigureTheme) {
    this.mat.body.color.set(theme.body)
    this.mat.limb.color.set(theme.limb)
    this.mat.joint.color.set(theme.joint)
    this.mat.line.color.set(theme.line)
    this.mat.prop.color.set(theme.prop)
    this.mat.wall.color.set(new Color(theme.prop).lerp(new Color(theme.floor), 0.3))
    this.mat.mark.color.set(theme.body)
    this.mat.assist.color.set(theme.assist)
    this.mat.disc.color.set(theme.floor)
    this.mat.disc.opacity = 0.09
    this.hemi.groundColor.set(new Color(theme.prop).multiplyScalar(0.6))
  }

  /** Poses the meshes and frames the camera for one figure at one moment. */
  setup(prepared: PreparedMotion, props: FigureProps, pose: Pose, aspect: number) {
    for (const { mesh, so, i } of this.parts) {
      mesh.matrix.multiplyMatrices(pose.prims[i]!.M, so)
      mesh.matrixWorldNeedsUpdate = true
    }
    for (const { mesh, frame, so } of this.balls) {
      mesh.matrix.multiplyMatrices(pose.F[frame]!, so)
      mesh.matrixWorldNeedsUpdate = true
    }
    this.contactShadows(prepared, pose)
    props.update(pose)

    const bucket = Math.round(aspect * 100)
    let fits = this.fits.get(prepared)
    if (!fits) this.fits.set(prepared, (fits = new Map()))
    let fit = fits.get(bucket)
    if (!fit) {
      const whole = fitCamera(prepared.box, prepared.dir, FIGURE_FOV, aspect)
      fit = { ...whole, fov: FIGURE_FOV }
      if (prepared.focusBox) {
        const close = focusFov(prepared.focusBox, prepared.dir, whole.dist, aspect)
        fit = { ...whole, target: close.target, fov: close.fov }
      }
      fits.set(bucket, fit)
    }
    const target = fit.target.clone()
    const pelvis = pose.P.pelvis!
    if (prepared.travel) {
      target.x += pelvis.x
      target.z += pelvis.z
    }
    const camera = this.camera
    camera.aspect = aspect
    camera.fov = fit.fov
    camera.position.copy(target).addScaledVector(prepared.dir, fit.dist)
    camera.up.copy(Math.abs(prepared.dir.y) > 0.99 ? new Vector3(0, 0, -1) : UP)
    camera.lookAt(target)
    camera.near = Math.max(0.02, fit.dist * 0.05)
    camera.far = fit.dist * 4 + 10
    camera.updateProjectionMatrix()

    const size = prepared.box.getSize(new Vector3())
    const reachShadow = Math.max(size.x, size.y, size.z) * 0.75 + 0.4
    const floor = prepared.travel
      ? new Vector3(pelvis.x, 0, pelvis.z)
      : new Vector3(target.x, 0, target.z)
    this.sun.target.position.copy(floor)
    this.sun.position.copy(floor).addScaledVector(SUN, 6)
    const shadow = this.sun.shadow.camera
    shadow.left = shadow.bottom = -reachShadow
    shadow.right = shadow.top = reachShadow
    shadow.near = 0.5
    shadow.far = 14
    shadow.updateProjectionMatrix()
    const disc = Math.max(size.x, size.z) * 1.25 + 0.7
    this.disc.position.set(floor.x, 0.001, floor.z)
    this.disc.scale.set(disc, 1, disc)
    this.disc.visible = !prepared.motion.focus
  }

  private contactShadows(prepared: PreparedMotion, pose: Pose) {
    let used = 0
    for (const p of pose.prims) {
      if (!SHADOWED.test(p.def.name)) continue
      const radius = Math.max(p.def.r.x, p.def.r.z)
      for (const end of p.def.L > 0.02 ? [p.a, p.b] : [p.a]) {
        if (used >= this.blobs.length) break
        const support = supportHeight(prepared.sup, end.x, end.z)
        const gap = end.y - radius - support
        if (gap > BLOB_REACH || gap < -0.05) continue
        const near = 1 - Math.max(0, gap) / BLOB_REACH
        const blob = this.blobs[used++]!
        blob.position.set(end.x, support + 0.0015, end.z)
        blob.scale.setScalar(radius * (2.6 + 1.2 * (1 - near)))
        blob.material.opacity = 0.32 * near * near
        blob.visible = true
      }
    }
    for (let i = used; i < this.blobs.length; i++) this.blobs[i]!.visible = false
  }
}

/* -------------------------------------------------------------------------- */
/* Props                                                                      */
/* -------------------------------------------------------------------------- */

const box = (w: number, h: number, d: number, material: Material, x = 0, y = 0, z = 0) => {
  const mesh = new Mesh(new BoxGeometry(w, h, d), material)
  mesh.position.set(x, y, z)
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}
const rod = (r: number, h: number, material: Material, x = 0, y = 0, z = 0, segments = 14) => {
  const mesh = new Mesh(new CylinderGeometry(r, r, h, segments), material)
  mesh.position.set(x, y, z)
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

function roomProp(prop: RoomProp, mat: StageMaterials, texture: CanvasTexture) {
  const group = new Group()
  const center = prop.box.getCenter(new Vector3())
  const size = prop.box.getSize(new Vector3())
  for (const part of propParts(prop)) {
    const c = part.box.getCenter(new Vector3())
    const s = part.box.getSize(new Vector3())
    const material = part.deco ? mat.mark : prop.type === "wall" ? mat.wall : mat.prop
    let mesh: Mesh
    if (part.shape === "sphere") mesh = new Mesh(new SphereGeometry(s.x / 2, 20, 14), material)
    else if (part.shape === "cyl") {
      const axis =
        s.x > 1.5 * Math.max(s.y, s.z) ? "x" : s.z > 1.5 * Math.max(s.x, s.y) ? "z" : "y"
      const length = axis === "x" ? s.x : axis === "z" ? s.z : s.y
      const radius = (axis === "y" ? Math.min(s.x, s.z) : s.y) / 2
      mesh = new Mesh(
        new CylinderGeometry(radius, radius, length, axis === "y" && radius > 0.05 ? 24 : 10),
        material
      )
      if (axis === "x") mesh.rotation.z = Math.PI / 2
      else if (axis === "z") mesh.rotation.x = Math.PI / 2
    } else mesh = new Mesh(new BoxGeometry(s.x, s.y, s.z), material)
    mesh.position.copy(c).sub(center)
    if (part.tiltX) mesh.rotation.x = part.tiltX
    mesh.castShadow = prop.type !== "wall"
    mesh.receiveShadow = true
    group.add(mesh)
  }
  if (prop.type !== "wall" && prop.box.min.y < 0.01) {
    const shade = new Mesh(
      new PlaneGeometry(size.x * 1.25 + 0.12, size.z * 1.25 + 0.12).rotateX(-Math.PI / 2),
      new MeshBasicMaterial({
        color: 0x000000,
        map: texture,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    )
    shade.position.set(0, 0.001 - center.y, 0)
    shade.renderOrder = -1
    group.add(shade)
  }
  group.position.copy(center)
  group.rotation.y = prop.yaw ?? 0
  return group
}

type Mount = {
  frame: string
  from: Vector3
  to?: Vector3
  r: number
  axis: "x" | "y" | "z"
  side: number
  leg: boolean
  pad?: Vector3
}

// Where on the body an attached prop sits: a frame, a point along the limb
// and the limb's radius.
function mountFor(at: string): Mount {
  const s = at.endsWith("_l") ? "l" : "r"
  const side = s === "l" ? 1 : -1
  const part = at.replace(/_[lr]$/, "")
  const m = (
    frame: string,
    from: [number, number, number],
    r: number,
    axis: Mount["axis"] = "y",
    leg = false,
    to?: [number, number, number]
  ): Mount => ({
    frame,
    from: new Vector3(...from),
    to: to && new Vector3(...to),
    r,
    axis,
    side,
    leg,
  })
  switch (part) {
    case "forearm":
      return m(`elbow_${s}`, [0, 0, 0], 0.042, "y", false, [0, -0.25, 0])
    case "upper_arm":
      return m(`shoulder_${s}`, [0, 0, 0], 0.052, "y", false, [0, -0.3, 0])
    case "thigh":
      return m(`hip_${s}`, [0, 0, 0], 0.076, "y", true, [0, -0.43, 0])
    case "shin":
      return m(`knee_${s}`, [0, 0, 0], 0.055, "y", true, [0, -0.42, 0])
    case "hand":
      return m(`wrist_${s}`, [0, -0.055, 0], 0.045)
    case "elbow":
      return m(`elbow_${s}`, [0, 0, 0], 0.046)
    case "shoulder":
      return m(`shoulder_${s}`, [0, 0, 0], 0.06)
    case "knee":
      return m(`knee_${s}`, [0, 0, 0], 0.06, "y", true)
    case "hip":
      return m(`hip_${s}`, [0, 0, 0], 0.08, "y", true)
    case "foot":
      return { ...m(`ankle_${s}`, [0, -0.035, 0.05], 0.048, "z", true), pad: new Vector3(0, 1, 0) }
    case "heel":
      return m(`ankle_${s}`, [0, -0.02, -0.01], 0.055, "y", true)
    case "toe":
      return m(`toes_${s}`, [0, -0.005, 0.02], 0.042, "z", true)
    case "chest":
      return m("thorax", [0, 0.12, 0], 0.16)
    case "head":
      return m("head", [0, 0.11, 0.01], 0.12)
    default:
      return m("pelvis", [0, -0.01, 0], 0.17)
  }
}

/** How far along its limb a ring-shaped prop sits. */
const ALONG: Record<string, number> = { tape: 0.5, strap: 0.72, sandbag: 0.88, hhd: 0.85, assist: 0.6 }

export type FigureProps = {
  group: Group
  update: (pose: Pose) => void
  dispose: () => void
}

/** Builds a motion's props and a function that moves attached ones with the body. */
export function buildProps(prepared: PreparedMotion, mat: StageMaterials): FigureProps {
  const group = new Group()
  const movers: ((pose: Pose) => void)[] = []
  const offset = new Matrix4()
  const turn = new Quaternion()
  const texture = radialTexture()
  for (const prop of prepared.props) {
    if (prop.kind === "room") {
      group.add(roomProp(prop, mat, texture))
      continue
    }
    if (prop.kind === "marks") {
      for (const spot of prop.spots) {
        const mesh =
          prop.type === "lines"
            ? new Mesh(new PlaneGeometry(1.2, 0.05).rotateX(-Math.PI / 2), mat.mark)
            : new Mesh(new ConeGeometry(0.09, 0.26, 16), mat.prop)
        mesh.position.set(spot.x, prop.type === "lines" ? 0.003 : 0.13, spot.z)
        mesh.rotation.y = prop.type === "lines" ? spot.ang : 0
        mesh.castShadow = prop.type === "cones"
        group.add(mesh)
      }
      continue
    }
    const holder = new Group()
    holder.matrixAutoUpdate = false
    group.add(holder)
    // A stick or wand spans both hands, or a stick reaches the floor.
    if (
      prop.type === "wand" ||
      prop.type === "stick" ||
      (prop.type === "bar" && /^hand_/.test(prop.at))
    ) {
      const stick = prop.type === "stick"
      const pole = rod(stick ? 0.012 : 0.014, 1, mat.prop)
      group.remove(holder)
      group.add(pole)
      movers.push((pose) => {
        const from = stick ? (pose.P[prop.at] ?? pose.P.hand_r!) : pose.P.hand_l!
        const to = stick ? new Vector3(from.x, 0, from.z + 0.04) : pose.P.hand_r!
        const span = to.clone().sub(from)
        const length = span.length()
        const overhang = stick ? 0 : prop.type === "bar" ? 0.35 : 0.18
        pole.position.copy(from).add(to).multiplyScalar(0.5)
        pole.scale.set(1, Math.max(0.05, length + 2 * overhang), 1)
        pole.quaternion.copy(turn.setFromUnitVectors(UP, span.normalize()))
      })
      continue
    }
    const mount = mountFor(prop.at)
    const side = mount.side
    const r = mount.r
    const ring = (thick: number, material: Material) => {
      const mesh = new Mesh(new TorusGeometry(r + thick, thick, 8, 28), material)
      if (mount.axis === "y") mesh.rotation.x = Math.PI / 2
      mesh.castShadow = true
      return mesh
    }
    const outward = mount.pad ?? (mount.leg ? new Vector3(0, 0, 1) : new Vector3(-side, 0, 0))
    switch (prop.type) {
      case "strap":
        holder.add(ring(0.012, mat.prop))
        break
      case "tape":
        holder.add(ring(0.004, mat.mark))
        break
      case "sandbag":
        holder.add(ring(0.028, mat.prop))
        break
      case "assist": {
        // A see-through glove for the examiner's hand.
        const glove = new Mesh(new SphereGeometry(r + 0.035, 20, 14), mat.assist)
        glove.renderOrder = 2
        holder.add(glove)
        break
      }
      case "hhd": {
        const pad = rod(0.036, 0.024, mat.prop)
        const handle = rod(0.017, 0.1, mat.prop)
        const facing = new Quaternion().setFromUnitVectors(UP, outward)
        pad.quaternion.copy(facing)
        handle.quaternion.copy(facing)
        pad.position.copy(outward).multiplyScalar(r + 0.012)
        handle.position.copy(outward).multiplyScalar(r + 0.07)
        holder.add(pad, handle)
        break
      }
      case "dynamometer":
        holder.add(
          box(0.024, 0.026, 0.12, mat.prop, -side * 0.024, -0.025, 0),
          box(0.03, 0.07, 0.05, mat.prop, -side * 0.024, -0.035, 0.085)
        )
        break
      case "pinch_gauge":
        holder.add(box(0.016, 0.025, 0.075, mat.prop, -side * 0.025, -0.07, 0.05))
        break
      case "dumbbell": {
        const grip = rod(0.013, 0.15, mat.prop, -side * 0.024, -0.025, 0)
        grip.rotation.x = Math.PI / 2
        const front = rod(0.045, 0.035, mat.prop, -side * 0.024, -0.025, 0.085)
        front.rotation.x = Math.PI / 2
        const back = rod(0.045, 0.035, mat.prop, -side * 0.024, -0.025, -0.085)
        back.rotation.x = Math.PI / 2
        holder.add(grip, front, back)
        break
      }
      case "ball": {
        const ball = new Mesh(new SphereGeometry(0.1, 20, 14), mat.prop)
        ball.position.set(-side * (r + 0.1), 0, 0)
        ball.castShadow = true
        holder.add(ball)
        break
      }
      case "tablet":
        holder.add(box(0.012, 0.17, 0.24, mat.prop, -side * (r + 0.02), 0, 0.03))
        break
      case "bar": {
        const rail = rod(0.016, 1.5, mat.prop)
        rail.rotation.z = Math.PI / 2
        holder.add(rail)
        for (const end of [-1, 1]) {
          const plate = rod(0.12, 0.03, mat.prop, end * 0.62, 0, 0, 20)
          plate.rotation.z = Math.PI / 2
          holder.add(plate)
        }
        break
      }
      default:
        holder.add(box(0.05, 0.05, 0.05, mat.prop))
    }
    const shoulders = prop.type === "bar"
    movers.push((pose) => {
      const frame = shoulders ? pose.F.thorax! : pose.F[mount.frame]!
      const at = shoulders
        ? new Vector3(0, 0.21, -0.11)
        : mount.to
          ? mount.from.clone().lerp(mount.to, ALONG[prop.type] ?? 0.6)
          : mount.from
      holder.matrix.copy(frame).multiply(offset.makeTranslation(at.x, at.y, at.z))
      holder.matrixWorldNeedsUpdate = true
    })
  }
  return {
    group,
    update: (pose) => {
      for (const move of movers) move(pose)
    },
    dispose: () => {
      group.traverse((object) => {
        if (object instanceof Mesh) object.geometry.dispose()
      })
      texture.dispose()
    },
  }
}
