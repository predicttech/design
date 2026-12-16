// The figure's rig: a capsule mannequin, its forward kinematics, keyframed
// motions, foot locking, the furniture a motion needs and the camera framing.
// Ported from the Predict doctor demo's task figures.

import { Box3, Matrix4, Vector3 } from "three"

/* -------------------------------------------------------------------------- */
/* Vocabulary                                                                 */
/* -------------------------------------------------------------------------- */

const DEG = Math.PI / 180

const AXIAL_JOINTS = [
  "trunk_flex",
  "trunk_side",
  "trunk_rot",
  "neck_flex",
  "neck_rot",
] as const

const LIMB_JOINTS = [
  "scap_elev",
  "shoulder_flex",
  "shoulder_abd",
  "shoulder_rot",
  "elbow_flex",
  "forearm_pron",
  "wrist_flex",
  "wrist_dev",
  "grip",
  "pinch",
  "finger_tap",
  "hip_flex",
  "hip_abd",
  "hip_rot",
  "knee_flex",
  "ankle_df",
  "ankle_inv",
  "toe_flex",
] as const

const SIDES = ["l", "r"] as const
type Side = (typeof SIDES)[number]

/** Starting postures. Lying ones rotate the whole body. */
export const FIGURE_BASES = [
  "stand",
  "sit",
  "long_sit",
  "supine",
  "prone",
  "side_l",
  "side_r",
  "kneel",
  "half_kneel_r",
  "half_kneel_l",
] as const
export type FigureBase = (typeof FIGURE_BASES)[number]

/** Camera directions, relative to the body's posture. */
export const FIGURE_VIEWS = [
  "front",
  "side",
  "three_quarter",
  "back",
  "top",
  "foot_end",
  "head_end",
] as const
export type FigureView = (typeof FIGURE_VIEWS)[number]

/** Every joint a key can set, in degrees (grip, pinch and finger_tap are 0 to 1). */
export const FIGURE_JOINTS: readonly string[] = [
  ...AXIAL_JOINTS,
  ...LIMB_JOINTS.flatMap((joint) => [`${joint}_r`, `${joint}_l`]),
]
const JOINTS = new Set(FIGURE_JOINTS)

/** Named body points: props attach to them, keys stand on them and focus frames them. */
export const FIGURE_POINTS: readonly string[] = [
  "pelvis",
  "chest",
  "head",
  ...["hand", "elbow", "shoulder", "foot", "heel", "toe", "knee", "hip"].flatMap(
    (point) => [`${point}_r`, `${point}_l`]
  ),
]
const POINTS = new Set(FIGURE_POINTS)

const LIMB_SEGMENTS = new Set([
  "forearm_r",
  "forearm_l",
  "upper_arm_r",
  "upper_arm_l",
  "thigh_r",
  "thigh_l",
  "shin_r",
  "shin_l",
])

export const FIGURE_PROPS = [
  "chair",
  "stool",
  "plinth",
  "mat",
  "table",
  "wall",
  "step",
  "box",
  "foam",
  "bench",
  "bar",
  "dynamometer",
  "pinch_gauge",
  "hhd",
  "strap",
  "ball",
  "sandbag",
  "stick",
  "wand",
  "dumbbell",
  "blocks",
  "pegboard",
  "tablet",
  "tape",
  "lines",
  "cones",
  "assist",
] as const
export type FigurePropType = (typeof FIGURE_PROPS)[number]
const PROP_TYPES = new Set<string>(FIGURE_PROPS)

/* -------------------------------------------------------------------------- */
/* Motion format                                                              */
/* -------------------------------------------------------------------------- */

export type FigureKey = {
  /** Seconds from the start of the loop. */
  t: number
  /** Joint angles from this key on; unset joints carry over from earlier keys. */
  joints?: Readonly<Record<string, number>>
  caption?: string
  /** Body position on the floor, in metres; carries over. */
  x?: number
  z?: number
  /** Whole-body yaw, pitch and roll in degrees; carry over. */
  turn?: number
  tilt?: number
  lean?: number
  /** Raises the body, in metres, for this key only (a hop). */
  lift?: number
  /** The point that stands on `surface`, or "lowest". */
  ground?: string
  surface?: number
  /** How the move into this key eases. */
  ease?: "inout" | "linear" | "step"
}

export type FigureProp = {
  type: FigurePropType | (string & {})
  /** A body point or limb segment the prop attaches to or sits under. */
  at?: string
  /** Which side of the body a free-standing prop goes. */
  side?: "front" | "back" | "left" | "right" | (string & {})
  /** Distance from the body, in metres. */
  d?: number
  /** Height, in metres. */
  h?: number
}

export type FigureTremor = { joint: string; amp: number; hz: number }

export type FigureMotion = {
  base?: FigureBase | (string & {})
  /** Loop length in seconds. */
  duration?: number
  view?: FigureView | (string & {})
  /** A body point the camera frames closely, such as "hand_r". */
  focus?: string
  props?: readonly FigureProp[]
  keys?: readonly FigureKey[]
  tremor?: readonly FigureTremor[]
  /** The body walks: the camera follows instead of the feet locking. */
  travel?: boolean
  /** What the animation simplifies, for people reading it. */
  note?: string
}

/** A motion that copies another by id and overrides some fields. */
export type FigureMotionSource = FigureMotion & { like?: string }

/* -------------------------------------------------------------------------- */
/* Skeleton                                                                   */
/* -------------------------------------------------------------------------- */

type Joints = Record<string, number>
type FrameDef = {
  name: string
  parent: string
  off: Vector3
  rot: (joints: Joints, matrix: Matrix4) => void
}
export type PrimDef = {
  name: string
  frame: string
  c: Vector3
  axis: "x" | "y" | "z"
  /** Half length of the capsule's straight part. */
  L: number
  /** Radii of the capsule. */
  r: Vector3
}
type PointDef = { frame: string; off: Vector3; pad: number }

const scratch = new Matrix4()
function rotate(matrix: Matrix4, axis: "x" | "y" | "z", degrees: number) {
  if (!degrees) return
  matrix.multiply(
    axis === "x"
      ? scratch.makeRotationX(degrees * DEG)
      : axis === "y"
        ? scratch.makeRotationY(degrees * DEG)
        : scratch.makeRotationZ(degrees * DEG)
  )
}
const angle = (joints: Joints, name: string) => joints[name] ?? 0
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const v3 = (x: number, y: number, z: number) => new Vector3(x, y, z)

const FRAMES: FrameDef[] = []
export const PRIMS: PrimDef[] = []
const POINT_DEFS: Record<string, PointDef> = {}
const frame = (name: string, parent: string, off: Vector3, rot: FrameDef["rot"]) =>
  FRAMES.push({ name, parent, off, rot })
const prim = (
  name: string,
  frameName: string,
  c: Vector3,
  axis: PrimDef["axis"],
  L: number,
  r: Vector3
) => PRIMS.push({ name, frame: frameName, c, axis, L, r })

const trunk: FrameDef["rot"] = (joints, matrix) => {
  rotate(matrix, "x", angle(joints, "trunk_flex") / 2)
  rotate(matrix, "z", -angle(joints, "trunk_side") / 2)
  rotate(matrix, "y", angle(joints, "trunk_rot") / 2)
}
const neck: FrameDef["rot"] = (joints, matrix) => {
  rotate(matrix, "x", angle(joints, "neck_flex") / 2)
  rotate(matrix, "y", angle(joints, "neck_rot") / 2)
}
frame("lumbar", "pelvis", v3(0, 0.08, 0), trunk)
frame("thorax", "lumbar", v3(0, 0.16, 0), trunk)
frame("neck", "thorax", v3(0, 0.22, 0), neck)
frame("head", "neck", v3(0, 0.09, 0), neck)
prim("pelvis", "pelvis", v3(0, -0.02, -0.005), "x", 0.07, v3(0.095, 0.095, 0.1))
prim("abdomen", "lumbar", v3(0, 0.08, 0), "y", 0.03, v3(0.125, 0.09, 0.095))
prim("chest", "thorax", v3(0, 0.12, 0.005), "y", 0.05, v3(0.15, 0.1, 0.105))
prim("neck", "neck", v3(0, 0.05, 0), "y", 0.03, v3(0.045, 0.045, 0.045))
prim("head", "head", v3(0, 0.11, 0.012), "y", 0, v3(0.088, 0.11, 0.098))
POINT_DEFS.pelvis = { frame: "pelvis", off: v3(0, 0, 0), pad: 0.115 }
POINT_DEFS.chest = { frame: "thorax", off: v3(0, 0.12, 0), pad: 0.105 }
POINT_DEFS.head = { frame: "head", off: v3(0, 0.11, 0.012), pad: 0.1 }

// Finger curl from grip, pinch and finger tap, each 0 to 1.
function hand(joints: Joints, side: Side) {
  const grip = clamp01(angle(joints, `grip_${side}`))
  const pinch = clamp01(angle(joints, `pinch_${side}`))
  const tap = clamp01(angle(joints, `finger_tap_${side}`))
  return {
    block: 80 * Math.max(grip, 0.3 * pinch, 0.15 * tap),
    index: Math.max(85 * grip, 48 * pinch, 52 * tap),
    thumb: Math.max(0.8 * grip, pinch, tap),
  }
}

for (const side of SIDES) {
  const e = side === "l" ? 1 : -1
  const n = (name: string) => `${name}_${side}`
  frame(n("clav"), "thorax", v3(0.03 * e, 0.18, 0), (j, m) =>
    rotate(m, "z", e * angle(j, n("scap_elev")))
  )
  frame(n("shoulder"), n("clav"), v3(0.165 * e, 0.02, -0.01), (j, m) => {
    rotate(m, "x", -angle(j, n("shoulder_flex")))
    rotate(m, "z", e * (angle(j, n("shoulder_abd")) + 3))
    rotate(m, "y", e * angle(j, n("shoulder_rot")))
  })
  frame(n("elbow"), n("shoulder"), v3(0, -0.3, 0), (j, m) => {
    rotate(m, "x", -angle(j, n("elbow_flex")))
    rotate(m, "y", -e * angle(j, n("forearm_pron")))
  })
  frame(n("wrist"), n("elbow"), v3(0, -0.25, 0), (j, m) => {
    rotate(m, "z", -e * angle(j, n("wrist_flex")))
    rotate(m, "x", -angle(j, n("wrist_dev")))
  })
  frame(n("fing1"), n("wrist"), v3(0, -0.085, -0.012), (j, m) =>
    rotate(m, "z", -e * hand(j, side).block)
  )
  frame(n("fing2"), n("fing1"), v3(0, -0.045, 0), (j, m) =>
    rotate(m, "z", -e * hand(j, side).block * 1.1)
  )
  frame(n("index1"), n("wrist"), v3(0, -0.085, 0.026), (j, m) =>
    rotate(m, "z", -e * hand(j, side).index)
  )
  frame(n("index2"), n("index1"), v3(0, -0.042, 0), (j, m) =>
    rotate(m, "z", -e * hand(j, side).index * 1.1)
  )
  frame(n("thumb1"), n("wrist"), v3(0, -0.02, 0.03), (j, m) => {
    const thumb = hand(j, side).thumb
    rotate(m, "x", -35 + 12 * thumb)
    rotate(m, "z", -e * 45 * thumb)
  })
  frame(n("thumb2"), n("thumb1"), v3(0, -0.04, 0), (j, m) =>
    rotate(m, "z", -e * 25 * hand(j, side).thumb)
  )
  frame(n("hip"), "pelvis", v3(0.085 * e, -0.05, 0), (j, m) => {
    rotate(m, "x", -angle(j, n("hip_flex")))
    rotate(m, "z", e * angle(j, n("hip_abd")))
    rotate(m, "y", e * angle(j, n("hip_rot")))
  })
  frame(n("knee"), n("hip"), v3(0, -0.43, 0), (j, m) =>
    rotate(m, "x", angle(j, n("knee_flex")))
  )
  frame(n("ankle"), n("knee"), v3(0, -0.42, 0), (j, m) => {
    rotate(m, "x", -angle(j, n("ankle_df")))
    rotate(m, "z", -e * angle(j, n("ankle_inv")))
  })
  frame(n("toes"), n("ankle"), v3(0, -0.045, 0.125), (j, m) =>
    rotate(m, "x", 40 * clamp01(angle(j, n("toe_flex"))))
  )
  prim(n("deltoid"), n("shoulder"), v3(0, 0, 0), "y", 0, v3(0.056, 0.056, 0.056))
  prim(n("upper_arm"), n("shoulder"), v3(0, -0.15, 0), "y", 0.13, v3(0.047, 0.047, 0.05))
  prim(n("forearm"), n("elbow"), v3(0, -0.125, 0), "y", 0.11, v3(0.036, 0.036, 0.04))
  prim(n("palm"), n("wrist"), v3(0, -0.048, 0.005), "y", 0.022, v3(0.016, 0.028, 0.041))
  prim(n("fing1"), n("fing1"), v3(0, -0.022, 0), "y", 0.012, v3(0.012, 0.012, 0.026))
  prim(n("fing2"), n("fing2"), v3(0, -0.02, 0), "y", 0.008, v3(0.011, 0.011, 0.024))
  prim(n("index1"), n("index1"), v3(0, -0.021, 0), "y", 0.011, v3(0.0105, 0.0105, 0.0105))
  prim(n("index2"), n("index2"), v3(0, -0.019, 0), "y", 0.008, v3(0.0095, 0.0095, 0.0095))
  prim(n("thumb1"), n("thumb1"), v3(0, -0.02, 0), "y", 0.012, v3(0.012, 0.012, 0.012))
  prim(n("thumb2"), n("thumb2"), v3(0, -0.017, 0), "y", 0.008, v3(0.0105, 0.0105, 0.0105))
  prim(n("thigh"), n("hip"), v3(0, -0.215, 0), "y", 0.17, v3(0.07, 0.07, 0.074))
  prim(n("shin"), n("knee"), v3(0, -0.21, 0), "y", 0.17, v3(0.05, 0.05, 0.053))
  prim(n("foot"), n("ankle"), v3(0, -0.04, 0.04), "z", 0.085, v3(0.042, 0.035, 0.03))
  prim(n("toes"), n("toes"), v3(0, -0.005, 0.02), "z", 0.01, v3(0.04, 0.022, 0.022))
  POINT_DEFS[n("shoulder")] = { frame: n("shoulder"), off: v3(0, 0, 0), pad: 0.056 }
  POINT_DEFS[n("elbow")] = { frame: n("elbow"), off: v3(0, 0, 0), pad: 0.04 }
  POINT_DEFS[n("hand")] = { frame: n("wrist"), off: v3(0, -0.06, 0), pad: 0.02 }
  POINT_DEFS[n("hip")] = { frame: n("hip"), off: v3(0, 0, 0), pad: 0.07 }
  POINT_DEFS[n("knee")] = { frame: n("knee"), off: v3(0, 0, 0), pad: 0.05 }
  POINT_DEFS[n("foot")] = { frame: n("ankle"), off: v3(0, -0.075, 0.04), pad: 0 }
  POINT_DEFS[n("heel")] = { frame: n("ankle"), off: v3(0, -0.075, -0.05), pad: 0 }
  POINT_DEFS[n("toe")] = { frame: n("toes"), off: v3(0, -0.027, 0.03), pad: 0 }
}

const BASE_JOINTS: Record<FigureBase, Joints> = {
  stand: {},
  supine: {},
  prone: {},
  side_l: {},
  side_r: {},
  sit: { hip_flex_r: 90, hip_flex_l: 90, knee_flex_r: 90, knee_flex_l: 90 },
  long_sit: { hip_flex_r: 90, hip_flex_l: 90 },
  kneel: { knee_flex_r: 90, knee_flex_l: 90, ankle_df_r: -80, ankle_df_l: -80 },
  half_kneel_r: { knee_flex_r: 90, ankle_df_r: -80, hip_flex_l: 90, knee_flex_l: 90 },
  half_kneel_l: { knee_flex_l: 90, ankle_df_l: -80, hip_flex_r: 90, knee_flex_r: 90 },
}

const basis = (x: Vector3, y: Vector3, z: Vector3) => new Matrix4().makeBasis(x, y, z)
const BASE_ORIENT: Record<FigureBase, Matrix4> = {
  stand: new Matrix4(),
  sit: new Matrix4(),
  long_sit: new Matrix4(),
  kneel: new Matrix4(),
  half_kneel_r: new Matrix4(),
  half_kneel_l: new Matrix4(),
  supine: basis(v3(0, 0, -1), v3(-1, 0, 0), v3(0, 1, 0)),
  prone: basis(v3(0, 0, -1), v3(1, 0, 0), v3(0, -1, 0)),
  side_l: basis(v3(0, -1, 0), v3(1, 0, 0), v3(0, 0, 1)),
  side_r: basis(v3(0, 1, 0), v3(-1, 0, 0), v3(0, 0, 1)),
}
const LYING: readonly string[] = ["supine", "prone", "side_l", "side_r"]

/* -------------------------------------------------------------------------- */
/* Pose                                                                       */
/* -------------------------------------------------------------------------- */

export type PosedPrim = { def: PrimDef; M: Matrix4; a: Vector3; b: Vector3 }
export type Pose = {
  /** World matrix of every frame. */
  F: Record<string, Matrix4>
  /** World position of every named point. */
  P: Record<string, Vector3>
  prims: PosedPrim[]
}

function solve(joints: Joints, root: Matrix4): Pose {
  const F: Record<string, Matrix4> = { pelvis: root.clone() }
  for (const def of FRAMES) {
    const matrix = F[def.parent]!.clone().multiply(
      scratch.makeTranslation(def.off.x, def.off.y, def.off.z)
    )
    def.rot(joints, matrix)
    F[def.name] = matrix
  }
  const P: Record<string, Vector3> = {}
  for (const name of FIGURE_POINTS) {
    const def = POINT_DEFS[name]!
    P[name] = def.off.clone().applyMatrix4(F[def.frame]!)
  }
  const prims = PRIMS.map((def) => {
    const M = F[def.frame]!.clone().multiply(
      scratch.makeTranslation(def.c.x, def.c.y, def.c.z)
    )
    const half = v3(
      def.axis === "x" ? def.L : 0,
      def.axis === "y" ? def.L : 0,
      def.axis === "z" ? def.L : 0
    )
    return {
      def,
      M,
      a: half.clone().negate().applyMatrix4(M),
      b: half.applyMatrix4(M),
    }
  })
  return { F, P, prims }
}

/** How far a capsule's surface reaches past its axis along a world direction. */
export function reach(prim: PosedPrim, direction: Vector3) {
  const m = prim.M.elements
  const r = prim.def.r
  const x = m[0]! * direction.x + m[1]! * direction.y + m[2]! * direction.z
  const y = m[4]! * direction.x + m[5]! * direction.y + m[6]! * direction.z
  const z = m[8]! * direction.x + m[9]! * direction.y + m[10]! * direction.z
  return Math.hypot(r.x * x, r.y * y, r.z * z)
}

const DOWN = v3(0, -1, 0)
const UP = v3(0, 1, 0)
const AXES = [v3(1, 0, 0), v3(-1, 0, 0), v3(0, 1, 0), v3(0, -1, 0), v3(0, 0, 1), v3(0, 0, -1)]

function bounds(pose: Pose, box = new Box3()) {
  box.makeEmpty()
  for (const p of pose.prims) {
    const r = AXES.map((axis) => reach(p, axis))
    box.expandByPoint(
      v3(
        Math.max(p.a.x, p.b.x) + r[0]!,
        Math.max(p.a.y, p.b.y) + r[2]!,
        Math.max(p.a.z, p.b.z) + r[4]!
      )
    )
    box.expandByPoint(
      v3(
        Math.min(p.a.x, p.b.x) - r[1]!,
        Math.min(p.a.y, p.b.y) - r[3]!,
        Math.min(p.a.z, p.b.z) - r[5]!
      )
    )
  }
  return box
}

const bottomOf = (p: PosedPrim) => Math.min(p.a.y, p.b.y) - reach(p, DOWN)
const topOf = (p: PosedPrim) => Math.max(p.a.y, p.b.y) + reach(p, UP)
const lowest = (pose: Pose) => Math.min(...pose.prims.map(bottomOf))

const FOOT_PARTS: Record<string, (name: string, side: string) => boolean> = {
  toe: (name, side) => name === `toes_${side}`,
  heel: () => false,
  foot: (name, side) => name === `foot_${side}` || name === `toes_${side}`,
}

function pointBottom(pose: Pose, point: string) {
  let bottom = pose.P[point]!.y - POINT_DEFS[point]!.pad
  const [kind, side] = point.split("_") as [string, string | undefined]
  const match = side ? FOOT_PARTS[kind] : undefined
  if (!match || !side) return bottom
  for (const p of pose.prims) {
    if (match(p.def.name, side))
      bottom = Math.min(
        bottom,
        p.a.y - reach(p, DOWN),
        p.b.y - reach(p, DOWN)
      )
    else if (kind === "heel" && p.def.name === `foot_${side}`)
      bottom = Math.min(bottom, p.a.y - reach(p, DOWN))
  }
  return bottom
}

function shiftY(pose: Pose, dy: number) {
  for (const name in pose.F) pose.F[name]!.elements[13]! += dy
  for (const name in pose.P) pose.P[name]!.y += dy
  for (const p of pose.prims) {
    p.M.elements[13]! += dy
    p.a.y += dy
    p.b.y += dy
  }
}

/* -------------------------------------------------------------------------- */
/* Supports                                                                   */
/* -------------------------------------------------------------------------- */

export type SupportRect = {
  x0: number
  x1: number
  z0: number
  z1: number
  top: number
  cx: number
  cz: number
  yaw: number
}

/** The height of the highest support under a floor point, or 0. */
export function supportHeight(rects: readonly SupportRect[], x: number, z: number) {
  let height = 0
  for (const rect of rects) {
    let px = x
    let pz = z
    if (rect.yaw) {
      const cos = Math.cos(rect.yaw)
      const sin = Math.sin(rect.yaw)
      const dx = x - rect.cx
      const dz = z - rect.cz
      px = rect.cx + dx * cos - dz * sin
      pz = rect.cz + dx * sin + dz * cos
    }
    if (px >= rect.x0 && px <= rect.x1 && pz >= rect.z0 && pz <= rect.z1 && rect.top > height)
      height = rect.top
  }
  return height
}

const ARM = /^(deltoid|upper_arm|forearm|palm|fing|index|thumb)/
const TORSO = /^(pelvis|abdomen|chest|neck|head)$/

// Arms only rest on low supports, such as the floor, unless the body is lying.
const armSupports = (base: string, rects: readonly SupportRect[]) =>
  LYING.includes(base) ? rects : rects.filter((rect) => rect.top < 0.1)

function groundOffset(
  pose: Pose,
  key: CompiledKey,
  rects: readonly SupportRect[],
  armRects: readonly SupportRect[] = rects.filter((rect) => rect.top < 0.1),
  previous?: Float64Array
) {
  if (key.ground && key.ground !== "lowest" && POINT_DEFS[key.ground])
    return (key.surface ?? 0) - pointBottom(pose, key.ground)
  if (key.surface !== undefined) return key.surface - lowest(pose)
  let offset = -Infinity
  let index = 0
  for (const p of pose.prims) {
    const down = reach(p, DOWN)
    const under = ARM.test(p.def.name) ? armRects : rects
    for (const end of [p.a, p.b]) {
      let height = supportHeight(under, end.x, end.z)
      // An end that was below this support last frame does not jump onto it.
      if (previous && previous[index]! < height - 0.01) height = 0
      offset = Math.max(offset, height - (end.y - down))
      index++
    }
  }
  return offset
}

function bottoms(pose: Pose, dy: number, out: Float64Array = new Float64Array(2 * pose.prims.length)) {
  pose.prims.forEach((p, i) => {
    const down = reach(p, DOWN)
    out[2 * i] = p.a.y - down + dy
    out[2 * i + 1] = p.b.y - down + dy
  })
  return out
}

/* -------------------------------------------------------------------------- */
/* Keys                                                                       */
/* -------------------------------------------------------------------------- */

const num = (value: unknown, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback

type NormalMotion = Omit<FigureMotion, "keys" | "props" | "tremor"> & {
  base: FigureBase
  duration: number
  view: FigureView
  keys: FigureKey[]
  props: FigureProp[]
  tremor: FigureTremor[]
}

function normalize(motion: FigureMotion): NormalMotion {
  const keys = (Array.isArray(motion.keys) ? motion.keys : [])
    .filter((key) => !!key && typeof key === "object")
    .map((key) => ({ ...key, t: Math.max(0, num(key.t, 0)) }))
    .sort((a, b) => a.t - b.t)
  if (!keys.length) keys.push({ t: 0 })
  const last = keys[keys.length - 1]!.t
  const duration = Math.min(60, Math.max(0.5, num(motion.duration, Math.max(last, 4))))
  return {
    ...motion,
    base: (FIGURE_BASES as readonly string[]).includes(motion.base ?? "")
      ? (motion.base as FigureBase)
      : "stand",
    duration: Math.max(duration, last),
    keys,
    props: (Array.isArray(motion.props) ? motion.props : []).filter(
      (prop) => prop && PROP_TYPES.has(prop.type)
    ),
    tremor: (Array.isArray(motion.tremor) ? motion.tremor : []).filter(
      (t) => t && JOINTS.has(t.joint) && Number.isFinite(t.amp) && Number.isFinite(t.hz)
    ),
    view: (FIGURE_VIEWS as readonly string[]).includes(motion.view ?? "")
      ? (motion.view as FigureView)
      : "three_quarter",
    focus: motion.focus && POINTS.has(motion.focus) ? motion.focus : undefined,
  }
}

type CompiledKey = {
  t: number
  j: Joints
  x: number
  z: number
  turn: number
  tilt: number
  lean: number
  ground?: string
  surface?: number
  lift: number
  ease: "inout" | "linear" | "step"
  caption?: string
}

function compile(motion: NormalMotion): CompiledKey[] {
  let joints: Joints = { ...BASE_JOINTS[motion.base] }
  let x = 0
  let z = 0
  let turn = 0
  let tilt = 0
  let lean = 0
  let caption: string | undefined
  return motion.keys.map((key) => {
    joints = { ...joints }
    for (const [name, value] of Object.entries(key.joints ?? {}))
      if (JOINTS.has(name) && Number.isFinite(value)) joints[name] = value
    x = num(key.x, x)
    z = num(key.z, z)
    turn = num(key.turn, turn)
    tilt = num(key.tilt, tilt)
    lean = num(key.lean, lean)
    if (typeof key.caption === "string") caption = key.caption
    return {
      t: key.t,
      j: joints,
      x,
      z,
      turn,
      tilt,
      lean,
      ground:
        key.ground === "lowest" || (key.ground && POINTS.has(key.ground))
          ? key.ground
          : undefined,
      surface: Number.isFinite(key.surface) ? key.surface : undefined,
      lift: num(key.lift, 0),
      ease: key.ease === "linear" || key.ease === "step" ? key.ease : "inout",
      caption,
    }
  })
}

const ease = (kind: CompiledKey["ease"], t: number) =>
  kind === "step" ? 0 : kind === "linear" ? t : t * t * (3 - 2 * t)
const wrap = (value: number, length: number) => ((value % length) + length) % length

type Sample = {
  j: Joints
  x: number
  z: number
  turn: number
  tilt: number
  lean: number
  lift: number
  A: CompiledKey
  B: CompiledKey
  a: number
  caption?: string
}

function sample(
  keys: CompiledKey[],
  duration: number,
  time: number,
  tremor?: readonly FigureTremor[]
): Sample {
  const t = wrap(time, duration)
  let i = 0
  while (i + 1 < keys.length && keys[i + 1]!.t <= t) i++
  const A = keys[i]!
  const B = i + 1 < keys.length && t >= A.t ? keys[i + 1]! : A
  const a = B === A ? 0 : ease(B.ease, (t - A.t) / Math.max(1e-6, B.t - A.t))
  const mix = (from: number, to: number) => from + (to - from) * a
  const j: Joints = {}
  for (const name in A.j) j[name] = mix(A.j[name]!, B.j[name] ?? A.j[name]!)
  for (const name in B.j) if (!(name in j)) j[name] = mix(0, B.j[name]!)
  for (const wave of tremor ?? [])
    j[wave.joint] = (j[wave.joint] ?? 0) + wave.amp * Math.sin(2 * Math.PI * wave.hz * time)
  return {
    j,
    x: mix(A.x, B.x),
    z: mix(A.z, B.z),
    turn: mix(A.turn, B.turn),
    tilt: mix(A.tilt, B.tilt),
    lean: mix(A.lean, B.lean),
    lift: mix(A.lift, B.lift),
    A,
    B,
    a,
    caption: A.caption,
  }
}

function rootMatrix(
  base: FigureBase,
  x: number,
  z: number,
  turn: number,
  tilt: number,
  lean: number
) {
  const matrix = new Matrix4().makeTranslation(x, 0, z)
  rotate(matrix, "y", turn)
  matrix.multiply(BASE_ORIENT[base])
  rotate(matrix, "x", tilt)
  rotate(matrix, "z", -lean)
  return matrix
}

function groundAt(
  base: FigureBase,
  s: Sample,
  pose: Pose,
  rects: readonly SupportRect[],
  previous?: Float64Array
) {
  const arms = armSupports(base, rects)
  const from = groundOffset(pose, s.A, rects, arms, previous)
  return s.B === s.A ? from : from + (groundOffset(pose, s.B, rects, arms, previous) - from) * s.a
}

function placed(
  base: FigureBase,
  s: Sample,
  rects: readonly SupportRect[],
  dx = 0,
  dz = 0,
  ground?: number
) {
  const pose = solve(s.j, rootMatrix(base, s.x + dx, s.z + dz, s.turn, s.tilt, s.lean))
  shiftY(pose, (ground ?? groundAt(base, s, pose, rects)) + s.lift)
  return pose
}

/* -------------------------------------------------------------------------- */
/* Props                                                                      */
/* -------------------------------------------------------------------------- */

export type RoomProp = {
  type: string
  kind: "room"
  box: Box3
  /** The body can sit, lie or stand on it. */
  support: boolean
  along: "x" | "z"
  yaw?: number
  /** Unit floor direction from the body to the prop. */
  face?: [number, number]
}
export type AttachedProp = { type: string; kind: "attach"; at: string }
export type MarkProp = {
  type: string
  kind: "marks"
  spots: { x: number; z: number; ang: number }[]
}
export type LaidProp = RoomProp | AttachedProp | MarkProp

const SIDE_DIR: Record<string, [number, number]> = {
  front: [0, 1],
  back: [0, -1],
  left: [1, 0],
  right: [-1, 0],
}
const DEFAULT_ATTACH: Record<string, string> = {
  dynamometer: "hand_r",
  pinch_gauge: "hand_r",
  hhd: "shin_r",
  strap: "thigh_r",
  sandbag: "shin_r",
  tape: "thigh_r",
  dumbbell: "hand_r",
  stick: "hand_r",
  wand: "hand_r",
  assist: "pelvis",
}
const ATTACHED = new Set(Object.keys(DEFAULT_ATTACH))
const FREE_SIZE: Record<string, [number, number, number]> = {
  step: [0.6, 0.34, 0.2],
  box: [0.5, 0.45, 0.3],
  foam: [0.5, 0.42, 0.06],
  bench: [1.2, 0.36, 0.45],
  chair: [0.38, 0.44, 0.46],
  stool: [0.38, 0.38, 0.46],
  plinth: [1.9, 0.66, 0.62],
  mat: [1.8, 0.6, 0.012],
}

function boxAt(
  cx: number,
  cz: number,
  width: number,
  depth: number,
  y0: number,
  y1: number,
  along: "x" | "z" = "x"
) {
  const [hx, hz] = along === "x" ? [width / 2, depth / 2] : [depth / 2, width / 2]
  return new Box3(v3(cx - hx, y0, cz - hz), v3(cx + hx, y1, cz + hz))
}

function layoutProps(
  motion: NormalMotion,
  first: Pose,
  path: Vector3[],
  poseAtKey: (index: number) => Pose
): LaidProp[] {
  const laid: LaidProp[] = []
  const props = motion.props
  const has = (type: string) => props.some((prop) => prop.type === type)
  const pelvis = first.P.pelvis!
  const lying = LYING.includes(motion.base)
  const yaw = lying ? 0 : num(motion.keys[0]?.turn, 0) * DEG
  const cos = Math.cos(yaw)
  const sin = Math.sin(yaw)
  const turn = (x: number, z: number): [number, number] => [x * cos + z * sin, -x * sin + z * cos]
  const seat = (type: string, x0: number, x1: number, z0: number, z1: number, h: number): RoomProp => {
    const [dx, dz] = turn((x0 + x1) / 2, (z0 + z1) / 2)
    return {
      type,
      kind: "room",
      box: boxAt(pelvis.x + dx, pelvis.z + dz, x1 - x0, z1 - z0, 0, h),
      support: true,
      along: "x",
      yaw,
    }
  }
  const attachPoint = (prop: FigureProp) =>
    prop.at && (POINTS.has(prop.at) || LIMB_SEGMENTS.has(prop.at)) ? prop.at : undefined
  const seatHeight = Math.min(
    0.55,
    Math.max(
      0.35,
      Math.min(...first.prims.filter((p) => /^(pelvis|thigh_)/.test(p.def.name)).map(bottomOf))
    )
  )
  const bodyBottom = Math.min(...first.prims.filter((p) => !ARM.test(p.def.name)).map(bottomOf))
  // An arm hanging lower than the body, such as off the side of a plinth.
  const hanging = (side: string) =>
    first.prims.some(
      (p) =>
        p.def.name.endsWith(`_${side}`) &&
        ARM.test(p.def.name) &&
        bottomOf(p) < bodyBottom - 0.04
    )
  const body = new Box3()
  for (const p of first.prims)
    if (!ARM.test(p.def.name) || !hanging(p.def.name.endsWith("_l") ? "l" : "r"))
      body.expandByPoint(p.a).expandByPoint(p.b)
  const bed = (margin: number, minLong: number, minShort: number) => {
    const c = body.getCenter(v3(0, 0, 0))
    const size = body.getSize(v3(0, 0, 0))
    const along: "x" | "z" = size.x >= size.z ? "x" : "z"
    const long = Math.max(minLong, (along === "x" ? size.x : size.z) + 2 * margin)
    const short = Math.max(minShort, (along === "x" ? size.z : size.x) + 2 * margin)
    const across = along === "x" ? "z" : "x"
    for (const side of SIDES) {
      if (!hanging(side)) continue
      const shoulder = first.P[`shoulder_${side}`]![across]
      c[across] =
        shoulder > c[across]
          ? Math.min(c[across], shoulder - 0.06 - short / 2)
          : Math.max(c[across], shoulder + 0.06 + short / 2)
    }
    return { c, along, long, short }
  }
  const beside = (prop: FigureProp, fallback: { side: string; d: number }) => {
    const side = prop.side && prop.side in SIDE_DIR ? prop.side : fallback.side
    const [sx, sz] = SIDE_DIR[side]!
    const [ux, uz] = turn(sx, sz)
    const d = num(prop.d, fallback.d)
    return {
      x: pelvis.x + ux * d,
      z: pelvis.z + uz * d,
      along: (sx ? "z" : "x") as "x" | "z",
      ux,
      uz,
      d,
    }
  }
  const standOn = (point: string) => {
    const index = motion.keys.findIndex(
      (key) => key.ground === point && (key.surface ?? 0) > 0
    )
    const pose = index >= 0 ? poseAtKey(index) : first
    return {
      x: pose.P[point]!.x,
      z: pose.P[point]!.z,
      surface: index >= 0 ? motion.keys[index]!.surface : undefined,
      body: pose,
    }
  }

  const seatType = ["stool", "plinth", "bench", "chair"].find((type) =>
    props.some((p) => p.type === type && !p.side && !attachPoint(p) && p.d === undefined)
  )
  const plinthHeight = num(props.find((p) => p.type === "plinth")?.h, 0.62)
  if (motion.base === "sit") {
    const type = seatType ?? "chair"
    if (type === "plinth") laid.push(seat("plinth", -0.95, 0.95, -0.43, 0.22, plinthHeight))
    else if (type === "bench") laid.push(seat("bench", -0.6, 0.6, -0.2, 0.16, seatHeight))
    else laid.push(seat(type, -0.18, 0.18, -0.2, 0.24, seatHeight))
  } else if (lying || motion.base === "long_sit") {
    if (has("mat") && !props.some((p) => p.type === "plinth" && !p.side && !attachPoint(p))) {
      const b = bed(0.15, 1.8, 0.6)
      laid.push({
        type: "mat",
        kind: "room",
        box: boxAt(b.c.x, b.c.z, b.long, b.short, 0, 0.012, b.along),
        support: true,
        along: b.along,
      })
    } else {
      const b = bed(0.06, 1.9, 0.66)
      laid.push({
        type: "plinth",
        kind: "room",
        box: boxAt(b.c.x, b.c.z, b.long, b.short, 0, plinthHeight, b.along),
        support: true,
        along: b.along,
      })
    }
  }

  const placedTypes = new Set(laid.map((prop) => prop.type))
  for (const prop of props) {
    const at = attachPoint(prop)
    if (
      ATTACHED.has(prop.type) ||
      (at && (prop.type === "ball" || prop.type === "tablet" || prop.type === "bar"))
    ) {
      laid.push({
        type: prop.type,
        kind: "attach",
        at: at ?? DEFAULT_ATTACH[prop.type] ?? "pelvis",
      })
      continue
    }
    // The seat or bed above already stands for this prop.
    if (placedTypes.has(prop.type) && !prop.side && !at && prop.d === undefined) {
      placedTypes.delete(prop.type)
      continue
    }
    if (prop.type === "mat" && placedTypes.has("plinth")) continue
    switch (prop.type) {
      case "lines":
      case "cones": {
        const spots: MarkProp["spots"] = []
        if (prop.d !== undefined || prop.side) {
          const b = beside(prop, { side: "front", d: 0 })
          spots.push({ x: b.x, z: b.z, ang: Math.atan2(b.ux, b.uz) })
        } else {
          const far = path.reduce(
            (best, point) => (point.distanceTo(pelvis) > best.distanceTo(pelvis) ? point : best),
            pelvis
          )
          const dx = far.x - pelvis.x
          const dz = far.z - pelvis.z
          const ang = Math.atan2(dx, dz)
          const distance = Math.hypot(dx, dz)
          if (distance > 0.4) {
            const past = prop.type === "cones" ? 0.35 : 0.15
            spots.push(
              { x: pelvis.x, z: pelvis.z, ang },
              {
                x: far.x + (dx / distance) * past,
                z: far.z + (dz / distance) * past,
                ang,
              }
            )
          } else
            spots.push({
              x: pelvis.x,
              z: pelvis.z + (prop.type === "cones" ? 1 : 0.2),
              ang: 0,
            })
        }
        laid.push({ type: prop.type, kind: "marks", spots })
        break
      }
      case "wall": {
        const b = beside(prop, { side: "back", d: 0.2 })
        laid.push({
          type: "wall",
          kind: "room",
          box: boxAt(b.x + b.ux * 0.03, b.z + b.uz * 0.03, 2.4, 0.06, 0, 2.3, b.along),
          support: false,
          along: b.along,
          yaw,
          face: [b.ux, b.uz],
        })
        break
      }
      case "table":
      case "blocks":
      case "pegboard":
      case "tablet": {
        const table = prop.type === "table"
        const b = beside(prop, { side: "front", d: table ? 0.45 : 0.32 })
        if (!table && at && POINTS.has(at)) {
          const under = standOn(at)
          const [ax, az] = turn(1, 0)
          const shift =
            prop.type === "blocks"
              ? at.endsWith("_r")
                ? 0.53 / 4
                : at.endsWith("_l")
                  ? -0.53 / 4
                  : 0
              : 0
          b.x = under.x + shift * ax
          b.z = under.z + shift * az
        }
        const height = num(prop.h, prop.type === "tablet" ? 0.7 : 0.72)
        const [w, d, h] = table
          ? [1, 0.6, height]
          : prop.type === "blocks"
            ? [0.53, 0.27, 0.08]
            : prop.type === "pegboard"
              ? [0.3, 0.3, 0.025]
              : [0.24, 0.17, 0.012]
        const desk = laid.find((p): p is RoomProp => p.kind === "room" && p.type === "table")
        const y0 = table ? 0 : desk ? desk.box.max.y : height
        laid.push({
          type: prop.type,
          kind: "room",
          box: boxAt(b.x, b.z, w, d, table ? 0 : y0, table ? h : y0 + h, b.along),
          support: false,
          along: b.along,
          yaw,
          face: [b.ux, b.uz],
        })
        break
      }
      case "ball": {
        const b = beside(prop, { side: "front", d: 0.5 })
        laid.push({
          type: "ball",
          kind: "room",
          box: boxAt(b.x, b.z, 0.22, 0.22, 0, 0.22),
          support: false,
          along: "x",
          yaw,
        })
        break
      }
      case "bar": {
        const b = beside(prop, { side: "front", d: 0.35 })
        laid.push({
          type: "bar",
          kind: "room",
          box: boxAt(b.x, b.z, 1.2, 0.04, 0, num(prop.h, 1), b.along),
          support: false,
          along: b.along,
          yaw,
        })
        break
      }
      default: {
        const size = FREE_SIZE[prop.type]
        if (!size) break
        const [w, d, defaultHeight] = size
        let x: number
        let z: number
        let along: "x" | "z" = "x"
        let height = num(prop.h, defaultHeight)
        if (at && POINTS.has(at)) {
          const under = standOn(at)
          const side = at.endsWith("_r") ? -1 : at.endsWith("_l") ? 1 : 0
          let [pw, pd] = prop.type === "step" ? [0.36, 0.36] : [w, d]
          x = under.x
          z = under.z
          height = num(prop.h, under.surface ?? defaultHeight)
          if (side) {
            // Keep a one-foot step clear of the other foot.
            const [ax, az] = turn(1, 0)
            const feet = under.body.P
            const gap =
              ((feet.foot_l!.x + feet.foot_r!.x) * ax + (feet.foot_l!.z + feet.foot_r!.z) * az) / 2 +
              side * (pw / 2 + 0.01) -
              (x * ax + z * az)
            if (side * gap > 0) {
              x += gap * ax
              z += gap * az
            }
          } else if (TORSO.test(at)) [pw, pd] = [0.3, 0.26]
          laid.push({
            type: prop.type,
            kind: "room",
            box: boxAt(x, z, pw, pd, 0, height),
            support: true,
            along,
            yaw,
          })
          break
        }
        const raised = motion.keys.findIndex((key) => (key.surface ?? 0) > 0)
        const free = !prop.side && prop.d === undefined
        if (prop.type === "foam" && free) {
          x = (first.P.foot_l!.x + first.P.foot_r!.x) / 2
          z = (first.P.foot_l!.z + first.P.foot_r!.z) / 2
        } else if ((prop.type === "box" || prop.type === "step") && free && raised >= 0) {
          const pose = poseAtKey(raised)
          x = (pose.P.foot_l!.x + pose.P.foot_r!.x) / 2
          z = (pose.P.foot_l!.z + pose.P.foot_r!.z) / 2
          height = num(prop.h, motion.keys[raised]!.surface ?? defaultHeight)
        } else if (prop.type === "mat" && free) {
          const b = bed(0.15, 1.8, 0.6)
          laid.push({
            type: "mat",
            kind: "room",
            box: boxAt(b.c.x, b.c.z, b.long, b.short, 0, 0.012, b.along),
            support: true,
            along: b.along,
          })
          break
        } else if (prop.type === "chair" || prop.type === "stool") {
          const b = beside(prop, { side: "back", d: 0.3 })
          const quarter = prop.side === "left" ? 90 : prop.side === "right" ? -90 : 0
          laid.push({
            type: prop.type,
            kind: "room",
            box: boxAt(b.x, b.z, w, d, 0, height),
            support: true,
            along: "x",
            yaw: yaw + quarter * DEG,
          })
          break
        } else {
          const b = beside(prop, { side: "front", d: 0.45 })
          x = b.x
          z = b.z
          along = b.along
        }
        laid.push({
          type: prop.type,
          kind: "room",
          box: boxAt(x, z, w, d, 0, height, along),
          support: true,
          along,
          yaw,
        })
      }
    }
  }
  return laid
}

const supportRects = (props: LaidProp[]): SupportRect[] =>
  props
    .filter((p): p is RoomProp => p.kind === "room" && p.support)
    .map((p) => {
      const c = p.box.getCenter(v3(0, 0, 0))
      return {
        x0: p.box.min.x,
        x1: p.box.max.x,
        z0: p.box.min.z,
        z1: p.box.max.z,
        top: p.box.max.y,
        cx: c.x,
        cz: c.z,
        yaw: p.yaw ?? 0,
      }
    })

export type PropPart = {
  box: Box3
  shape: "box" | "cyl" | "sphere"
  role: string
  deco?: boolean
  tiltX?: number
}

/** The boxes, cylinders and spheres that draw a piece of furniture. */
export function propParts(prop: RoomProp): PropPart[] {
  const box = prop.box
  const c = box.getCenter(v3(0, 0, 0))
  const size = box.getSize(v3(0, 0, 0))
  const top = box.max.y
  const part = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    role: string,
    shape: PropPart["shape"] = "box"
  ): PropPart => ({
    box: new Box3(v3(x - w / 2, y - h / 2, z - d / 2), v3(x + w / 2, y + h / 2, z + d / 2)),
    shape,
    role,
  })
  const legs = (height: number, inset: number, radius: number) =>
    [-1, 1].flatMap((sx) =>
      [-1, 1].map((sz) =>
        part(
          c.x + sx * (size.x / 2 - inset),
          height / 2,
          c.z + sz * (size.z / 2 - inset),
          2 * radius,
          height,
          2 * radius,
          "leg",
          "cyl"
        )
      )
    )
  switch (prop.type) {
    case "chair":
      return [
        part(c.x, top - 0.02, c.z, size.x, 0.04, size.z, "top"),
        ...legs(top - 0.04, 0.03, 0.014),
        part(c.x, top + 0.22, box.min.z + 0.015, size.x, 0.4, 0.03, "back"),
      ]
    case "stool": {
      const r = Math.min(size.x, size.z) / 2
      return [
        part(c.x, top - 0.025, c.z, 2 * r, 0.05, 2 * r, "top", "cyl"),
        part(c.x, (top - 0.05) / 2, c.z, 0.06, top - 0.05, 0.06, "leg", "cyl"),
        part(c.x, 0.01, c.z, 0.32, 0.02, 0.32, "leg", "cyl"),
      ]
    }
    case "plinth":
    case "bench": {
      const thick = prop.type === "plinth" ? 0.09 : 0.05
      return [
        part(c.x, top - thick / 2, c.z, size.x, thick, size.z, "top"),
        ...legs(top - thick, 0.08, prop.type === "plinth" ? 0.03 : 0.02),
      ]
    }
    case "table":
      return [part(c.x, top - 0.0175, c.z, size.x, 0.035, size.z, "top"), ...legs(top - 0.035, 0.05, 0.018)]
    case "wall":
      return [part(c.x, c.y, c.z, size.x, size.y, size.z, "wall")]
    case "bar": {
      const rail =
        prop.along === "x"
          ? part(c.x, top, c.z, 1.2, 0.032, 0.032, "item", "cyl")
          : part(c.x, top, c.z, 0.032, 0.032, 1.2, "item", "cyl")
      const posts = [-1, 1].map((s) =>
        part(
          c.x + (prop.along === "x" ? s * 0.58 : 0),
          top / 2,
          c.z + (prop.along === "z" ? s * 0.58 : 0),
          0.04,
          top,
          0.04,
          "leg",
          "cyl"
        )
      )
      return [rail, ...posts]
    }
    case "blocks":
      return [
        part(c.x, box.min.y + 0.006, c.z, size.x, 0.012, size.z, "item"),
        part(c.x, c.y, c.z, 0.012, size.y, size.z, "item"),
        ...[
          [-0.16, -0.05],
          [-0.1, 0.06],
          [0.12, 0],
        ].map(([dx, dz]) => part(c.x + dx!, box.min.y + 0.025, c.z + dz!, 0.025, 0.025, 0.025, "item")),
      ]
    case "pegboard":
      return [
        part(c.x, c.y, c.z, size.x, size.y, size.z, "item"),
        ...Array.from({ length: 9 }, (_, i) => ({
          ...part(
            c.x + ((i % 3) - 1) * 0.08,
            top + 0.015,
            c.z + (Math.floor(i / 3) - 1) * 0.08,
            0.012,
            0.03,
            0.012,
            "item",
            "cyl"
          ),
          deco: true,
        })),
      ]
    case "tablet":
      return [{ ...part(c.x, c.y, c.z, size.x, 0.012, size.z, "item"), tiltX: 0.35 }]
    case "ball":
      return [part(c.x, 0.11, c.z, 0.22, 0.22, 0.22, "item", "sphere")]
    default:
      return [part(c.x, c.y, c.z, size.x, size.y, size.z, prop.support ? "top" : "item")]
  }
}

/* -------------------------------------------------------------------------- */
/* Camera                                                                     */
/* -------------------------------------------------------------------------- */

const DIRECTIONS: Record<Exclude<FigureView, "top">, () => Vector3> = {
  front: () => v3(0, 0, 1),
  back: () => v3(0, 0, -1),
  side: () => v3(-1, 0, 0),
  three_quarter: () => v3(-Math.sin(38 * DEG), 0, Math.cos(38 * DEG)),
  foot_end: () => v3(0, -1, 0),
  head_end: () => v3(0, 1, 0),
}
const ELEVATION: Record<Exclude<FigureView, "top">, number> = {
  front: 6,
  back: 8,
  side: 4,
  three_quarter: 16,
  foot_end: 20,
  head_end: 20,
}

/** The unit direction from the figure to the camera for a view of a posture. */
export function viewDirection(view: FigureView, base: FigureBase) {
  const top = () => v3(0, 1, 0.22).normalize()
  if (view === "top") return top()
  const d = DIRECTIONS[view]().transformDirection(BASE_ORIENT[base])
  if (d.y < 0) d.y = -d.y
  if (d.y > 0.97) return top()
  if (LYING.includes(base)) {
    if (d.y < 0.15) {
      d.y = 0.18
      d.normalize()
    }
  } else {
    const elevation = ELEVATION[view] * DEG
    d.y = 0
    d.normalize().multiplyScalar(Math.cos(elevation))
    d.y = Math.sin(elevation)
  }
  return d
}

function cameraBasis(direction: Vector3) {
  const forward = direction.clone().normalize()
  const right = (Math.abs(forward.y) > 0.99 ? v3(0, 0, -1) : v3(0, 1, 0))
    .clone()
    .cross(forward)
    .normalize()
  const up = forward.clone().cross(right)
  return { forward, right, up }
}

const corners = (box: Box3) =>
  [0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
    v3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z)
  )

/** Camera target and distance that fit a box in view, re-centred on its projection. */
export function fitCamera(box: Box3, direction: Vector3, fov: number, aspect: number, pad = 1.08) {
  const { forward, right, up } = cameraBasis(direction)
  const tanV = Math.tan((fov * DEG) / 2)
  const tanH = tanV * aspect
  const points = corners(box)
  const target = box.getCenter(v3(0, 0, 0))
  let distance = 1
  for (let pass = 0; pass < 3; pass++) {
    distance = 0.3
    for (const point of points) {
      const o = point.clone().sub(target)
      distance = Math.max(
        distance,
        o.dot(forward) + Math.max(Math.abs(o.dot(right)) / tanH, Math.abs(o.dot(up)) / tanV) * pad
      )
    }
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (const point of points) {
      const o = point.clone().sub(target)
      const depth = distance - o.dot(forward)
      const x = o.dot(right) / depth
      const y = o.dot(up) / depth
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x)
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    }
    target
      .addScaledVector(right, ((minX + maxX) / 2) * distance)
      .addScaledVector(up, ((minY + maxY) / 2) * distance)
  }
  return { target, dist: distance }
}

/** Field of view, from a fixed distance, that frames a focus box closely. */
export function focusFov(box: Box3, direction: Vector3, distance: number, aspect: number, pad = 1.1) {
  const { forward, right, up } = cameraBasis(direction)
  const target = box.getCenter(v3(0, 0, 0))
  let spread = 0
  for (const point of corners(box)) {
    const o = point.sub(target)
    const depth = Math.max(0.05, distance - o.dot(forward))
    spread = Math.max(spread, Math.abs(o.dot(up)) / depth, Math.abs(o.dot(right)) / depth / aspect)
  }
  return { target, fov: Math.max(4, (2 * Math.atan(spread * pad)) / DEG) }
}

/* -------------------------------------------------------------------------- */
/* Prepared motion                                                            */
/* -------------------------------------------------------------------------- */

/** A figure standing still, for a missing motion. */
export const STANDING_MOTION: FigureMotion = { base: "stand", duration: 4, keys: [{ t: 0 }] }

const CONTACT = 0.025

// Floor contact weight of each capsule end, 1 when touching a support.
function contacts(
  pose: Pose,
  rects: readonly SupportRect[],
  armRects: readonly SupportRect[],
  ox: number,
  oz: number
) {
  const out: number[] = []
  for (const p of pose.prims) {
    const down = reach(p, DOWN)
    const under = ARM.test(p.def.name) ? armRects : rects
    for (const end of [p.a, p.b])
      out.push(
        end.x - ox,
        end.z - oz,
        clamp01(1 - (end.y - down - supportHeight(under, end.x, end.z)) / CONTACT)
      )
  }
  return out
}

export type PreparedMotion = {
  motion: NormalMotion
  keys: CompiledKey[]
  dur: number
  props: LaidProp[]
  sup: SupportRect[]
  /** Floor drift per frame that keeps planted parts still. */
  lock: Float64Array
  /** Ground height per frame. */
  ground: Float64Array
  /** The most telling moment, for a still frame. */
  rep: number
  moving: boolean
  dir: Vector3
  box: Box3
  focusBox: Box3 | null
  travel: boolean
}

function interpolate(values: Float64Array, stride: number, duration: number, time: number) {
  const last = values.length / stride - 1
  const at = (wrap(time, duration) / duration) * last
  const i = Math.min(last - 1, Math.floor(at))
  const f = at - i
  return Array.from(
    { length: stride },
    (_, k) => values[stride * i + k]! + (values[stride * (i + 1) + k]! - values[stride * i + k]!) * f
  )
}

/** The pose at a time, with its caption. */
export function poseAt(prepared: PreparedMotion, time: number, tremor = true) {
  const s = sample(prepared.keys, prepared.dur, time, tremor ? prepared.motion.tremor : undefined)
  const [dx, dz] = interpolate(prepared.lock, 2, prepared.dur, time) as [number, number]
  const [ground] = interpolate(prepared.ground, 1, prepared.dur, time) as [number]
  return Object.assign(placed(prepared.motion.base, s, prepared.sup, dx, dz, ground), {
    caption: s.caption,
  })
}

// Push walls and tables clear of the body over the whole loop, and set a
// table's height to where the forearms rest on it.
function clearProps(prepared: PreparedMotion) {
  const facing = prepared.props.filter(
    (p): p is RoomProp & { face: [number, number] } =>
      p.kind === "room" && !!p.face && (p.type === "wall" || p.type === "table")
  )
  if (!facing.length) return
  const poses = Array.from({ length: 24 }, (_, i) => poseAt(prepared, (i / 24) * prepared.dur, false))
  for (const prop of facing) {
    const normal = v3(prop.face[0], 0, prop.face[1])
    const size = prop.box.getSize(v3(0, 0, 0))
    const nearFace = () =>
      prop.box.getCenter(v3(0, 0, 0)).dot(normal) - (prop.along === "x" ? size.z : size.x) / 2
    const riders =
      prop.type === "table"
        ? prepared.props.filter(
            (p): p is RoomProp =>
              p.kind === "room" && ["blocks", "pegboard", "tablet"].includes(p.type)
          )
        : []
    const move = (by: Vector3) => {
      prop.box.translate(by)
      for (const rider of riders) rider.box.translate(by)
    }
    let height = prop.box.max.y
    const farthest = (test: (p: PosedPrim) => boolean) => {
      let far = -Infinity
      for (const pose of poses)
        for (const p of pose.prims)
          if (test(p))
            far = Math.max(far, Math.max(p.a.dot(normal), p.b.dot(normal)) + reach(p, normal))
      return far
    }
    if (prop.type === "wall") {
      const far = farthest(() => true)
      if (far > nearFace()) move(normal.clone().multiplyScalar(far - nearFace()))
      continue
    }
    const torso = farthest(
      (p) => TORSO.test(p.def.name) && topOf(p) > height - 0.08 && bottomOf(p) < height + 0.02
    )
    if (torso + 0.03 > nearFace()) move(normal.clone().multiplyScalar(torso + 0.03 - nearFace()))
    const over = (point: Vector3) => {
      const c = prop.box.getCenter(v3(0, 0, 0))
      const cos = Math.cos(prop.yaw ?? 0)
      const sin = Math.sin(prop.yaw ?? 0)
      const dx = point.x - c.x
      const dz = point.z - c.z
      return Math.abs(dx * cos - dz * sin) <= size.x / 2 && Math.abs(dx * sin + dz * cos) <= size.z / 2
    }
    const mid = (p: PosedPrim) => p.a.clone().add(p.b).multiplyScalar(0.5)
    const resting = poses[0]!.prims
      .filter(
        (p) =>
          /^(forearm|palm|fing|index|thumb)/.test(p.def.name) &&
          over(mid(p)) &&
          Math.abs(bottomOf(p) - height) < 0.12
      )
      .map(bottomOf)
    let knees = 0
    for (const pose of poses)
      for (const p of pose.prims)
        if (/^(thigh|pelvis)/.test(p.def.name) && (over(p.a) || over(p.b)))
          knees = Math.max(knees, topOf(p))
    if (resting.length) height = Math.min(...resting)
    height = Math.max(height, knees + 0.035 + 0.02)
    const rise = height - prop.box.max.y
    prop.box.max.y = height
    for (const rider of riders) rider.box.translate(v3(0, rise, 0))
  }
}

function frameBoxes(prepared: PreparedMotion): [Box3, Box3 | null] {
  const all = new Box3()
  const each = new Box3()
  const focus = prepared.motion.focus
  const focusBox = focus ? new Box3() : null
  const steps = 36
  for (let i = 0; i <= steps; i++) {
    const pose = poseAt(prepared, (i / steps) * prepared.dur, false)
    if (focus) focusBox!.expandByPoint(pose.P[focus]!)
    bounds(pose, each).expandByScalar(0.03)
    if (prepared.travel) each.translate(v3(-pose.P.pelvis!.x, 0, -pose.P.pelvis!.z))
    all.union(each)
  }
  all.min.y = Math.min(all.min.y, 0)
  if (!prepared.travel) {
    const near = all.clone().expandByVector(v3(0.35, 0, 0.35))
    for (const prop of prepared.props)
      if (prop.kind === "room" && prop.type !== "wall") all.union(prop.box.clone().intersect(near))
  }
  return [all, focusBox?.expandByScalar(0.13) ?? null]
}

/** Compiles a motion: keys, props, foot locking, grounding and framing. */
export function prepareMotion(source: FigureMotion): PreparedMotion {
  const motion = normalize(source)
  const keys = compile(motion)
  const duration = motion.duration
  const onFloor = (s: Sample) => {
    const pose = solve(s.j, rootMatrix(motion.base, s.x, s.z, s.turn, s.tilt, s.lean))
    shiftY(pose, -lowest(pose))
    return pose
  }
  const first = onFloor(sample(keys, duration, keys[0]!.t))
  const path = Array.from(
    { length: 36 },
    (_, i) => onFloor(sample(keys, duration, (i / 36) * duration)).P.pelvis!.clone()
  )
  const atKey = (i: number) => ({ ...sample(keys, duration, keys[i]!.t), j: keys[i]!.j })
  const props = layoutProps(motion, first, path, (i) => onFloor(atKey(i)))
  const rects = supportRects(props)
  const arms = armSupports(motion.base, rects)

  // Foot lock: drift the body so parts touching a support do not slide.
  const frames = Math.min(240, Math.max(30, Math.round(duration * 30)))
  const lock = new Float64Array(2 * (frames + 1))
  if (!motion.travel) {
    let dx = 0
    let dz = 0
    let s = sample(keys, duration, 0)
    let before = contacts(placed(motion.base, s, rects, 0, 0), rects, arms, s.x, s.z)
    for (let i = 1; i <= frames; i++) {
      s = sample(keys, duration, (i / frames) * duration)
      const now = contacts(placed(motion.base, s, rects, dx, dz), rects, arms, s.x + dx, s.z + dz)
      let sx = 0
      let sz = 0
      let weight = 0
      for (let k = 0; k < now.length; k += 3) {
        const w = now[k + 2]! * before[k + 2]!
        sx += w * (before[k]! - now[k]!)
        sz += w * (before[k + 1]! - now[k + 1]!)
        weight += w
      }
      const total = Math.max(1, weight)
      dx += sx / total
      dz += sz / total
      lock[2 * i] = dx
      lock[2 * i + 1] = dz
      before = now
    }
    // Spread the loop's leftover drift along the path so it closes.
    const endX = lock[2 * frames]!
    const endZ = lock[2 * frames + 1]!
    const travelled = new Float64Array(frames + 1)
    for (let i = 1; i <= frames; i++)
      travelled[i] =
        travelled[i - 1]! +
        Math.hypot(lock[2 * i]! - lock[2 * i - 2]!, lock[2 * i + 1]! - lock[2 * i - 1]!)
    const length = travelled[frames]!
    for (let i = 0; i <= frames; i++) {
      const f = length > 1e-9 ? travelled[i]! / length : i / frames
      lock[2 * i] = lock[2 * i]! - endX * f
      lock[2 * i + 1] = lock[2 * i + 1]! - endZ * f
    }
  }

  // Ground height per frame, run twice so the loop starts from its own end.
  const steps = Math.max(60, Math.round(duration * 60))
  const ground = new Float64Array(steps + 1)
  {
    let previous: Float64Array | undefined
    for (let pass = 0; pass < 2; pass++)
      for (let i = pass ? 0 : Math.max(0, steps - 90); i <= steps; i++) {
        const time = (i / steps) * duration
        const s = sample(keys, duration, time)
        const [dx, dz] = interpolate(lock, 2, duration, time) as [number, number]
        const pose = solve(s.j, rootMatrix(motion.base, s.x + dx, s.z + dz, s.turn, s.tilt, s.lean))
        const height = groundAt(motion.base, s, pose, rects, previous)
        if (pass) ground[i] = height
        previous = bottoms(pose, height + s.lift, previous)
      }
    // Smooth sudden jumps, unless a step key asks for one.
    const raw = ground.slice()
    const half = 6
    const cuts = keys.filter((key) => key.ease === "step").map((key) => (key.t / duration) * steps)
    for (let i = 1; i < steps; i++) {
      const jump = raw[i]! - raw[i - 1]!
      const nearby = Math.max(
        Math.abs(raw[i - 1]! - raw[Math.max(0, i - 2)]!),
        Math.abs(raw[i + 1]! - raw[i]!)
      )
      if (Math.abs(jump) < 0.03 || Math.abs(jump) < 3 * nearby || cuts.some((c) => Math.abs(c - i) < 2))
        continue
      for (let k = Math.max(0, i - half); k < Math.min(steps + 1, i + half); k++) {
        const f = (k - (i - half) + 0.5) / (2 * half)
        ground[k] = ground[k]! + jump * (f * f * (3 - 2 * f) - (k >= i ? 1 : 0))
      }
    }
  }

  // The key farthest from the first is the still frame.
  let rep = keys[0]!.t
  let most = 0
  const k0 = keys[0]!
  for (const key of keys) {
    let change =
      Math.abs(key.turn - k0.turn) +
      Math.abs(key.tilt - k0.tilt) +
      Math.abs(key.lean - k0.lean) +
      100 * (Math.abs(key.x - k0.x) + Math.abs(key.z - k0.z) + Math.abs(key.lift - k0.lift))
    for (const name of new Set([...Object.keys(key.j), ...Object.keys(k0.j)]))
      change += Math.abs((key.j[name] ?? 0) - (k0.j[name] ?? 0))
    if (change > most + 1e-6) {
      most = change
      rep = key.t
    }
  }

  const prepared: PreparedMotion = {
    motion,
    keys,
    dur: duration,
    props,
    sup: rects,
    lock,
    ground,
    rep,
    moving: most > 0.5 || motion.tremor.length > 0,
    dir: viewDirection(motion.view, motion.base),
    box: new Box3(),
    focusBox: null,
    travel: !!motion.travel,
  }
  clearProps(prepared)
  ;[prepared.box, prepared.focusBox] = frameBoxes(prepared)
  return prepared
}

/** Views that look different from each other for a posture, for a view menu. */
export function distinctViews(base: FigureBase | string = "stand") {
  const b = ((FIGURE_BASES as readonly string[]).includes(base) ? base : "stand") as FigureBase
  const kept: { view: FigureView; dir: Vector3 }[] = []
  for (const view of FIGURE_VIEWS) {
    const dir = viewDirection(view, b)
    if (kept.every((k) => k.dir.dot(dir) < Math.cos(12 * DEG))) kept.push({ view, dir })
  }
  return kept.map(({ view }) => view)
}

/** Resolves `like` references: a motion copies the one it names, then overrides. */
export function resolveMotions(sources: Readonly<Record<string, FigureMotionSource>>) {
  const motions: Record<string, FigureMotion> = {}
  const resolve = (id: string, chain: string[]): FigureMotion | undefined => {
    const source = sources[id]
    if (!source || chain.includes(id)) return undefined
    if (typeof source.like !== "string") return source
    const parent = resolve(source.like, [...chain, id])
    if (!parent) return undefined
    const { like: _like, ...own } = source
    return { ...parent, ...own }
  }
  for (const id of Object.keys(sources)) {
    const motion = resolve(id, [])
    if (motion) motions[id] = motion
  }
  return motions
}
