// The opening uses the full distance from the top of the page to the first
// pinned card. All dimensions and focus offsets are in the 213 model's mm.
export const hero = {
  yaw: 0,
  pitch: -1.18,
  roll: 0,
  span: 94,
  side: 0,
  focus: -25,
  depth: -4,
  bend: 0.88,
  open: 0,
}
export const layers = {
  yaw: -0.32,
  pitch: 0.99,
  roll: -0.42,
  span: 245,
  side: 0,
  focus: 0,
  depth: 0,
  bend: 0,
  open: 1,
}
export const board = {
  yaw: -0.24,
  pitch: 0.46,
  roll: 0.19,
  span: 35,
  side: 0,
  focus: 36,
  open: 2.1,
  depth: 0,
  bend: 0,
}

// Spend the extra scroll distance on "A day with X" and then the circuit
// assembly. Distances are in regular card strides, measured from the pinned
// Layers position.
const circuitStrides = 5.5

export function travelTo(stop: number) {
  return stop + Math.min(1, stop) * (circuitStrides - 1)
}

export function positionAt(travel: number) {
  return travel < circuitStrides
    ? travel / circuitStrides
    : 1 + (travel - circuitStrides)
}

function ease(t: number) {
  const x = Math.max(0, Math.min(1, t))
  return x * x * (3 - 2 * x)
}

// Track the upper pod before magnifying it. Logarithmic framing keeps the
// perceived scale change even as we get close to the surface of the PCB.
export function circuitShot(t: number, ready: boolean) {
  const turn = ease(t)
  const aim = ease(t / 0.76)
  const zoom = turn + 1.3 * t * t * (1 - t) ** 2
  return {
    yaw: layers.yaw + (board.yaw - layers.yaw) * turn,
    pitch: layers.pitch + (board.pitch - layers.pitch) * turn,
    roll: layers.roll + (board.roll - layers.roll) * turn,
    span: layers.span * (board.span / layers.span) ** zoom,
    side: board.side * aim,
    focus: board.focus * aim,
    depth: 0,
    bend: 0,
    open: ready ? layers.open + (board.open - layers.open) * ease(t / 0.82) : 0,
  }
}

// "A day with X": the first part of the Layers scroll turns the band to
// show each group before the camera dives into the circuit. Positions are
// in scroll units (0 = Layers card, 1 = Circuits card).
const closed = { side: 0, focus: 0, depth: 0, open: 0 }
const dayPoses = {
  // Tech: the sensor stack, opened up.
  tech: layers,
  // Outcome: turned over, contacts against the skin, reading the muscle.
  outcome: { ...closed, yaw: -2.86, pitch: 0.35, roll: -0.18, span: 228, bend: 0.5 },
  // Ecosystem: the printed face, square on, the band you live with.
  ecosystem: { ...closed, yaw: -0.18, pitch: 0.08, roll: 0.12, span: 250, bend: 0.3 },
  // Ergonomics: arms curled as if wrapped around a joint.
  ergonomics: { ...closed, yaw: -1.15, pitch: -0.26, roll: -0.27, span: 225, bend: 0.95 },
}
// Where each group takes over the card; the camera turns just before.
export const dayStops = [0.06, 0.18, 0.3]
const dayFrames = [
  [0.03, dayPoses.tech],
  [0.09, dayPoses.outcome],
  [0.15, dayPoses.outcome],
  [0.21, dayPoses.ecosystem],
  [0.27, dayPoses.ecosystem],
  [0.33, dayPoses.ergonomics],
  [0.4, dayPoses.ergonomics],
  [0.48, layers],
] as const
export const dayEnd = dayFrames.at(-1)![0]

export function dayShot(t: number, ready: boolean) {
  let i = dayFrames.findIndex(([at]) => t < at)
  if (i < 0) i = dayFrames.length - 1
  const [toAt, to] = dayFrames[i]!
  const [fromAt, from] = dayFrames[Math.max(0, i - 1)]!
  const mix = toAt > fromAt ? ease((t - fromAt) / (toAt - fromAt)) : 1
  const pose = { ...layers }
  for (const key of Object.keys(layers) as (keyof typeof layers)[])
    pose[key] = from[key] + (to[key] - from[key]) * mix
  if (!ready) pose.open = 0
  return pose
}

// Give the wings time to settle into the flat circuit stack. The breathing
// clock stays independent of the camera's move into the right-hand column.
export function wingWeight(t: number) {
  return 1 - ease((t - 0.52) / 0.28)
}

export function openingShot(t: number, boardsReady: boolean) {
  const orbit = 0.45 * t + 0.55 * ease(t)
  const slide = ease(t / 0.64)
  // Pull back a little ahead of the turn so the tips can clear the frame.
  // One monotonic curve avoids a second zoom as the board comes into view.
  const pull = 1 - (1 - t) ** 3 * (1 + 1.65 * t * (1 - t))
  return {
    yaw: layers.yaw * orbit - 0.14 * Math.sin(Math.PI * orbit),
    pitch: hero.pitch + (layers.pitch - hero.pitch) * orbit,
    roll: layers.roll * orbit * orbit,
    span: hero.span + (layers.span - hero.span) * pull,
    side: 0,
    focus: hero.focus * (1 - slide),
    depth: hero.depth * (1 - slide),
    bend: hero.bend * (1 - ease(t / 0.8)),
    open: boardsReady ? ease((t - 0.69) / 0.31) : 0,
  }
}
