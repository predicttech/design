// One WebGL renderer for every task figure on the page. Each figure draws into
// its own 2D canvas, so a grid of figures costs a single GL context. Figures
// off screen sleep, at most a dozen animate at once at 30 fps, and the rest
// show a still of their most telling moment.

import { NeutralToneMapping, PCFShadowMap, WebGLRenderer } from "three"

import {
  STANDING_MOTION,
  poseAt,
  prepareMotion,
  viewDirection,
  type FigureMotion,
  type FigureView,
  type PreparedMotion,
} from "./rig"
import { FigureStage, buildProps, type FigureProps, type FigureTheme } from "./stage"

const MAX_ACTIVE = 12
const FRAME_MS = 1000 / 30
const STILLS_PER_FRAME = 6
const MAX_PIXEL_RATIO = 2

export type FigurePlaying = boolean | "auto"

export type FigureOptions = {
  motion?: FigureMotion
  view?: FigureView
  /** "auto" plays unless the reader prefers reduced motion, then plays on hover. */
  playing?: FigurePlaying
  onCaption?: (caption: string | undefined) => void
}

type Figure = {
  canvas: HTMLCanvasElement
  context: CanvasRenderingContext2D
  host: HTMLElement
  options: FigureOptions
  visible: boolean
  hovered: boolean
  active: boolean
  dirty: boolean
  clock: number
  order: number
  prepared?: PreparedMotion
  caption?: string
}

let renderer: WebGLRenderer | null = null
let stage: FigureStage | null = null
let failed = false
const figures = new Set<Figure>()
const byCanvas = new Map<Element, Figure>()
const preparedByMotion = new WeakMap<FigureMotion, PreparedMotion>()
const preparedByView = new WeakMap<PreparedMotion, Map<FigureView, PreparedMotion>>()
const propsByPrepared = new WeakMap<PreparedMotion, FigureProps>()
let frame = 0
let last = 0
let order = 0
let reducedMotion: MediaQueryList | null = null
let intersection: IntersectionObserver | null = null
let resize: ResizeObserver | null = null

/* ---------------------------------- Theme --------------------------------- */

let probe: CanvasRenderingContext2D | null = null

// three.js cannot parse oklch() or color-mix(), so colours resolve through a canvas.
function rgb(color: string): [number, number, number] {
  probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  if (!probe) return [128, 128, 128]
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = "rgb(128, 128, 128)"
  probe.fillStyle = color
  probe.fillRect(0, 0, 1, 1)
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
  return [r!, g!, b!]
}

function token(name: string, fallback: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

function mix(from: string, to: string, amount: number) {
  const a = rgb(from)
  const b = rgb(to)
  return `rgb(${a.map((value, i) => Math.round(value + (b[i]! - value) * amount)).join(", ")})`
}

/** The figure's colours, from the theme: a pale body outlined in the brand colour. */
export function readFigureTheme(): FigureTheme {
  const background = token("--background", "white")
  const foreground = token("--foreground", "black")
  const paper = token("--purple-50", "white")
  const brand = token("--primary", "purple")
  const brandLight = token("--purple-400", brand)
  return {
    body: mix(paper, paper, 0),
    limb: mix(paper, brand, 0.1),
    joint: mix(paper, brandLight, 0.38),
    line: mix(brand, "black", 0.35),
    prop: mix(mix(background, foreground, 0.38), brand, 0.2),
    floor: foreground,
    assist: brandLight,
  }
}

function applyTheme() {
  stage?.setTheme(readFigureTheme())
}

/* --------------------------------- Engine --------------------------------- */

function start() {
  if (renderer || failed) return !failed
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" })
    renderer.setPixelRatio(1)
    renderer.setClearColor(0x000000, 0)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFShadowMap
    renderer.toneMapping = NeutralToneMapping
    renderer.toneMappingExposure = 1
    stage = new FigureStage()
    applyTheme()
    new MutationObserver(() => {
      applyTheme()
      repaintAll()
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class", "style"],
    })
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : wake()))
    reducedMotion = matchMedia("(prefers-reduced-motion: reduce)")
    reducedMotion.addEventListener("change", () => {
      repaintAll()
      wake()
    })
    renderer.domElement.addEventListener("webglcontextrestored", () => {
      repaintAll()
      wake()
    })
    intersection = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const figure = byCanvas.get(entry.target)
          if (!figure) continue
          figure.visible = entry.isIntersecting
          fitCanvas(figure)
          if (figure.visible) figure.dirty = true
        }
        wake()
      },
      { rootMargin: "200px" }
    )
    resize = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const figure = byCanvas.get(entry.target)
        if (figure && fitCanvas(figure)) figure.dirty = true
      }
      wake()
    })
  } catch {
    failed = true
    renderer = null
    stage = null
  }
  return !failed
}

function repaintAll() {
  for (const figure of figures) figure.dirty = true
  wake()
}

// Off-screen canvases shrink to one pixel to free memory.
function fitCanvas(figure: Figure) {
  const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1)
  const width = figure.visible ? Math.max(1, Math.round(figure.canvas.clientWidth * ratio)) : 1
  const height = figure.visible ? Math.max(1, Math.round(figure.canvas.clientHeight * ratio)) : 1
  if (width === figure.canvas.width && height === figure.canvas.height) return false
  figure.canvas.width = width
  figure.canvas.height = height
  return true
}

function prepared(figure: Figure) {
  if (figure.prepared) return figure.prepared
  const motion = figure.options.motion ?? STANDING_MOTION
  let base = preparedByMotion.get(motion)
  if (!base) {
    base = prepareMotion(motion)
    preparedByMotion.set(motion, base)
  }
  const view = figure.options.view
  let result = base
  if (view && view !== base.motion.view) {
    let views = preparedByView.get(base)
    if (!views) preparedByView.set(base, (views = new Map()))
    let viewed = views.get(view)
    if (!viewed) {
      viewed = { ...base, dir: viewDirection(view, base.motion.base) }
      views.set(view, viewed)
    }
    result = viewed
  }
  figure.prepared = result
  figure.clock = result.rep
  return result
}

const plays = (figure: Figure) =>
  prepared(figure).moving &&
  figure.options.playing !== false &&
  (figure.options.playing === true || figure.hovered || !reducedMotion?.matches)

function draw(figure: Figure, time: number) {
  if (!renderer || !stage) return
  const width = figure.canvas.width
  const height = figure.canvas.height
  if (width < 2 || height < 2) return
  const gl = renderer.domElement
  if (gl.width < width || gl.height < height)
    renderer.setSize(Math.max(gl.width, width), Math.max(gl.height, height), false)
  const glHeight = gl.height
  const motion = prepared(figure)
  let props = propsByPrepared.get(motion)
  if (!props) {
    props = buildProps(motion, stage.mat)
    propsByPrepared.set(motion, props)
  }
  const pose = poseAt(motion, time)
  stage.setup(motion, props, pose, width / height)
  stage.scene.add(props.group)
  renderer.setViewport(0, 0, width, height)
  renderer.setScissor(0, 0, width, height)
  renderer.setScissorTest(true)
  renderer.clear()
  renderer.render(stage.scene, stage.camera)
  stage.scene.remove(props.group)
  figure.context.clearRect(0, 0, width, height)
  figure.context.drawImage(gl, 0, glHeight - height, width, height, 0, 0, width, height)
  if (pose.caption !== figure.caption) {
    figure.caption = pose.caption
    figure.options.onCaption?.(pose.caption)
  }
}

function tick(now: number) {
  frame = 0
  if (document.hidden) return
  if (now - last < FRAME_MS - 2) {
    frame = requestAnimationFrame(tick)
    return
  }
  const step = Math.min(0.1, (now - last) / 1000)
  last = now
  const onScreen = (figure: Figure) => {
    const rect = figure.canvas.getBoundingClientRect()
    return rect.bottom > 0 && rect.top < innerHeight ? 1 : 0
  }
  // Playing or hovered figures first, then those in view, then page order.
  const rank = new Map(
    [...figures]
      .filter((figure) => figure.visible && plays(figure))
      .map((figure) => [
        figure,
        (figure.options.playing === true || figure.hovered ? 2 : 0) + onScreen(figure),
      ])
  )
  const ranked = [...rank.keys()].sort(
    (a, b) => rank.get(b)! - rank.get(a)! || a.order - b.order
  )
  const active = new Set(ranked.slice(0, MAX_ACTIVE))
  for (const figure of figures) {
    if (figure.active && !active.has(figure)) figure.dirty = true
    figure.active = active.has(figure)
  }
  for (const figure of active) {
    figure.clock += step
    draw(figure, figure.clock)
    figure.dirty = false
  }
  let stills = 0
  for (const figure of figures) {
    if (stills >= STILLS_PER_FRAME) break
    if (figure.visible && figure.dirty && !figure.active) {
      draw(figure, prepared(figure).rep)
      figure.dirty = false
      stills++
    }
  }
  if (active.size > 0 || [...figures].some((figure) => figure.visible && figure.dirty))
    frame = requestAnimationFrame(tick)
}

function wake() {
  if (!frame && !document.hidden && figures.size) {
    last = performance.now() - FRAME_MS
    frame = requestAnimationFrame(tick)
  }
}

function stop() {
  if (frame) cancelAnimationFrame(frame)
  frame = 0
}

export type FigureHandle = {
  update: (options: Partial<FigureOptions>) => void
  destroy: () => void
}

/**
 * Draws a figure into a canvas. `host` is the element whose hover plays it.
 * Returns null where WebGL is unavailable.
 */
export function mountFigure(
  canvas: HTMLCanvasElement,
  host: HTMLElement,
  options: FigureOptions
): FigureHandle | null {
  if (!start()) return null
  const context = canvas.getContext("2d")
  if (!context) return null
  const figure: Figure = {
    canvas,
    context,
    host,
    options,
    visible: !intersection,
    hovered: false,
    active: false,
    dirty: true,
    clock: 0,
    order: order++,
  }
  figures.add(figure)
  byCanvas.set(canvas, figure)
  fitCanvas(figure)
  intersection?.observe(canvas)
  resize?.observe(canvas)
  const enter = () => {
    figure.hovered = true
    wake()
  }
  const leave = () => {
    figure.hovered = false
    figure.dirty = true
    wake()
  }
  host.addEventListener("pointerenter", enter)
  host.addEventListener("pointerleave", leave)
  host.addEventListener("focusin", enter)
  host.addEventListener("focusout", leave)
  wake()
  return {
    update(next) {
      const reprepare =
        (next.motion && next.motion !== figure.options.motion) ||
        ("view" in next && next.view !== figure.options.view)
      figure.options = { ...figure.options, ...next }
      if (reprepare) figure.prepared = undefined
      figure.dirty = true
      wake()
    },
    destroy() {
      figures.delete(figure)
      byCanvas.delete(canvas)
      intersection?.unobserve(canvas)
      resize?.unobserve(canvas)
      host.removeEventListener("pointerenter", enter)
      host.removeEventListener("pointerleave", leave)
      host.removeEventListener("focusin", enter)
      host.removeEventListener("focusout", leave)
    },
  }
}
