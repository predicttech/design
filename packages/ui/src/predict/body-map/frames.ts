/**
 * The body map is a turntable of pre-rendered frames of a muscle figure, not a
 * live 3D scene. Each of the 24 resting angles (every 15 degrees) has a colour
 * frame and a segment frame whose red channel names the region under every
 * pixel. A finer 72-frame set is drawn while the figure is turning.
 */

export const BODY_REGIONS = [
  "whole_body",
  "shoulder",
  "elbow_wrist_hand",
  "hip",
  "knee",
  "ankle_foot",
] as const

export type BodyRegion = (typeof BODY_REGIONS)[number]

export const BODY_BANDS = ["upper_arm", "forearm", "thigh", "calf"] as const

export type BodyBand = (typeof BODY_BANDS)[number]

/** A point on a band ring: x, y in frame pixels, and 1 where it faces the viewer. */
export type RingPoint = [x: number, y: number, front: 0 | 1]

export type BodyMapMeta = {
  frames: number
  width: number
  height: number
  /** Index 0 is the background; the rest are regions, by segment value. */
  segments: string[]
  /** Per frame, the outline of each band, keyed like "thigh_left". */
  rings: Record<string, RingPoint[]>[]
}

export type BodyMapData = {
  meta: BodyMapMeta
  frames: HTMLImageElement[]
  /** Per frame, the segment index of every pixel, row by row. */
  seg: Uint8Array[]
}

export const TURN_FRAMES = 72

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.decoding = "async"
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

const pad = (index: number) => String(index).padStart(2, "0")

const dataCache = new Map<string, Promise<BodyMapData>>()
const turnCache = new Map<string, Promise<HTMLImageElement[]>>()

/** Loads the resting frames and decodes the segment maps. Shared per `src`. */
export function loadBodyMap(src: string): Promise<BodyMapData> {
  let pending = dataCache.get(src)
  if (!pending) {
    pending = (async () => {
      const response = await fetch(`${src}/meta.json`)
      if (!response.ok)
        throw new Error(`Body map: ${src}/meta.json ${response.status}`)
      const meta = (await response.json()) as BodyMapMeta
      const indices = [...Array(meta.frames).keys()].map(pad)
      const [frames, segImages] = await Promise.all([
        Promise.all(indices.map((i) => loadImage(`${src}/color_${i}.webp`))),
        Promise.all(indices.map((i) => loadImage(`${src}/seg_${i}.png`))),
      ])
      const canvas = document.createElement("canvas")
      canvas.width = meta.width
      canvas.height = meta.height
      const context = canvas.getContext("2d", { willReadFrequently: true })!
      const seg = segImages.map((image) => {
        context.clearRect(0, 0, meta.width, meta.height)
        context.drawImage(image, 0, 0)
        const rgba = context.getImageData(0, 0, meta.width, meta.height).data
        const out = new Uint8Array(meta.width * meta.height)
        // Segment values are stored as multiples of 40 in the red channel.
        for (let i = 0; i < out.length; i++)
          out[i] = Math.round(rgba[i * 4]! / 40)
        return out
      })
      return { meta, frames, seg }
    })()
    pending.catch(() => dataCache.delete(src))
    dataCache.set(src, pending)
  }
  return pending
}

/** Loads the 72 frames drawn while turning. Shared per `src`. */
export function loadTurnFrames(src: string): Promise<HTMLImageElement[]> {
  let pending = turnCache.get(src)
  if (!pending) {
    pending = Promise.all(
      [...Array(TURN_FRAMES).keys()].map((i) =>
        loadImage(`${src}/turn/color_${pad(i)}.webp`)
      )
    )
    pending.catch(() => turnCache.delete(src))
    turnCache.set(src, pending)
  }
  return pending
}

/** The frame index nearest to an angle in degrees, for a turntable of `count` frames. */
export function frameAt(angle: number, count: number) {
  return ((Math.round(angle / (360 / count)) % count) + count) % count
}

/** Regions labelled on the left of the figure; the rest go on the right. */
export const LEFT_REGIONS: readonly BodyRegion[] = [
  "shoulder",
  "elbow_wrist_hand",
  "knee",
]

/**
 * Each region's anchor in every frame: the centre of its pixels on the side
 * its label sits, so a leader line stays short. Falls back to the whole region
 * when that side shows too little of it.
 */
export function regionCentres(data: BodyMapData) {
  const { width, segments } = data.meta
  const half = width / 2
  return data.seg.map((frame) => {
    // [side x, side y, side n, all x, all y, all n]
    const sums: Record<string, number[]> = {}
    for (let i = 0; i < frame.length; i++) {
      const value = frame[i]!
      if (!value) continue
      const id = segments[value] as BodyRegion
      const x = i % width
      const y = (i / width) | 0
      const onSide = LEFT_REGIONS.includes(id)
        ? x < half
        : id !== "whole_body"
          ? x >= half
          : true
      const sum = (sums[id] ??= [0, 0, 0, 0, 0, 0])
      sum[3]! += x
      sum[4]! += y
      sum[5]! += 1
      if (onSide) {
        sum[0]! += x
        sum[1]! += y
        sum[2]! += 1
      }
    }
    return Object.fromEntries(
      Object.entries(sums).map(([id, [sx, sy, sn, ax, ay, an]]) => [
        id,
        sn! > 40
          ? ([sx! / sn!, sy! / sn!] as const)
          : ([ax! / an!, ay! / an!] as const),
      ])
    ) as Partial<Record<BodyRegion, readonly [number, number]>>
  })
}

/* --------------------------------- Turning -------------------------------- */

/** Idle spin speed in degrees per second. */
export const IDLE_SPEED = 45
const SPRING = 5
const MAX_FLING = 540
/** Degrees per pixel dragged. */
export const DRAG_RATE = 0.8

export type Spin = { angle: number; vel: number }

/** Eases toward the idle speed. */
export function stepIdle(spin: Spin, dt: number): Spin {
  const fast = spin.vel > IDLE_SPEED * 1.5 || spin.vel < 0
  const tau = fast ? 1.2 : 0.9
  const vel = spin.vel + (IDLE_SPEED - spin.vel) * (1 - Math.exp(-dt / tau))
  return { angle: spin.angle + vel * dt, vel }
}

/** A critically damped spring toward `target`. */
export function stepSpring(spin: Spin, dt: number, target: number): Spin {
  const vel =
    spin.vel +
    (SPRING * SPRING * (target - spin.angle) - 2 * SPRING * spin.vel) * dt
  return { angle: spin.angle + vel * dt, vel }
}

export const clampFling = (vel: number) =>
  Math.max(-MAX_FLING, Math.min(MAX_FLING, vel))
