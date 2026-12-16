"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

import {
  clampFling,
  DRAG_RATE,
  frameAt,
  LEFT_REGIONS,
  loadBodyMap,
  loadTurnFrames,
  regionCentres,
  stepIdle,
  stepSpring,
  type BodyBand,
  type BodyMapData,
  type BodyRegion,
  type RingPoint,
  type Spin,
} from "./frames"

export {
  BODY_BANDS,
  BODY_REGIONS,
  LEFT_REGIONS,
  loadBodyMap,
  regionCentres,
  type BodyBand,
  type BodyMapData,
  type BodyMapMeta,
  type BodyRegion,
} from "./frames"

export const BODY_REGION_LABELS: Record<BodyRegion, string> = {
  shoulder: "Shoulders",
  elbow_wrist_hand: "Arms and hands",
  hip: "Hips and thighs",
  knee: "Knees",
  ankle_foot: "Lower legs and feet",
  whole_body: "Whole body",
}

export const BODY_BAND_LABELS: Record<BodyBand, string> = {
  upper_arm: "Upper arm",
  forearm: "Forearm",
  thigh: "Thigh",
  calf: "Calf",
}

/** Where the frames live: meta.json, color_NN.webp, seg_NN.png and turn/color_NN.webp. */
export const BODY_MAP_SRC = "/figure/anatomy"

export const BODY_MAP_CREDIT =
  "Anatomy: Z-Anatomy (CC BY-SA 4.0), from BodyParts3D © DBCLS (CC BY-SA 2.1 JP)"

/** A label beside the figure, joined to its region by a leader line. */
export type BodyCallout = {
  region: BodyRegion
  title: string
  /** A second, quieter line, such as a count. */
  sub?: string
  /** Marks the label with a dot, for regions suggested for a patient. */
  suggested?: boolean
}

export type BodyMapProps = Omit<
  React.ComponentProps<"div">,
  "children" | "onSelect"
> & {
  /** The folder the frames are served from. Defaults to "/figure/anatomy". */
  src?: string
  /** The region pointed at. Pass it to drive the highlight from outside, such as from a list. */
  hovered?: BodyRegion | null
  /** Called when the reader points at a region of the figure, or away from it. */
  onHoverChange?: (region: BodyRegion | null) => void
  /** The picked region, drawn in the brand colour. */
  selected?: BodyRegion | null
  /** Called when the reader clicks or taps a region. */
  onSelect?: (region: BodyRegion) => void
  /** Regions to tint softly, such as those suggested for a patient. */
  suggested?: readonly BodyRegion[]
  /** Sensor bands to ring on both sides of the body. */
  bands?: readonly BodyBand[]
  /** The tooltip text for a region. Defaults to its label. */
  labelFor?: (region: BodyRegion) => React.ReactNode
  /** Turns slowly while nobody is pointing at it. Never with reduced motion. Defaults to true. */
  spin?: boolean
  /** Shows the Front, Side and Back buttons. Defaults to true. */
  controls?: boolean
  /** Shows the anatomy credit the licence asks for. Defaults to true. */
  credit?: boolean
  /**
   * Labels beside the figure. Shoulders, arms and knees sit on the left, the
   * rest on the right. Labels can be focused and picked from the keyboard.
   */
  callouts?: readonly BodyCallout[]
}

/** Width of each label column, in frame pixels. */
const GUTTER = 340
/** The least vertical distance between two labels in a column, in frame pixels. */
const LABEL_GAP = 150

const VIEWS = [
  ["Front", 0],
  ["Side", 90],
  ["Back", 180],
] as const

/** How long the figure rests after the reader leaves it, and after a view button. */
const REST_AFTER_LEAVE = 1500
const REST_AFTER_LOAD = 2500
const REST_AFTER_PICK = 5000

const reducedQuery = "(prefers-reduced-motion: reduce)"
function subscribeReduced(onChange: () => void) {
  const query = matchMedia(reducedQuery)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}
function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    subscribeReduced,
    () => matchMedia(reducedQuery).matches,
    () => false
  )
}

/** Bumps whenever the page theme may have changed, so canvas tints follow it. */
function useThemeVersion() {
  const [version, setVersion] = React.useState(0)
  React.useEffect(() => {
    const observer = new MutationObserver(() => setVersion((v) => v + 1))
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    })
    return () => observer.disconnect()
  }, [])
  return version
}

/** Paints the pixels `alphaFor` picks, then colours them with `color`. */
function paintMask(
  canvas: HTMLCanvasElement,
  seg: Uint8Array,
  alphaFor: (segment: number) => number,
  color: string
) {
  const context = canvas.getContext("2d")!
  const { width, height } = canvas
  const image = context.createImageData(width, height)
  let any = false
  for (let i = 0; i < seg.length; i++) {
    const value = seg[i]!
    if (!value) continue
    const alpha = alphaFor(value)
    if (!alpha) continue
    const o = i * 4
    image.data[o] = image.data[o + 1] = image.data[o + 2] = 255
    image.data[o + 3] = alpha
    any = true
  }
  context.clearRect(0, 0, width, height)
  if (!any) return
  context.putImageData(image, 0, 0)
  context.globalCompositeOperation = "source-in"
  context.fillStyle = color
  context.fillRect(0, 0, width, height)
  context.globalCompositeOperation = "source-over"
}

function BandRing({ points }: { points: RingPoint[] }) {
  if (!points.length) return null
  const loop = [...points, points[0]!]
  const runs: { front: boolean; d: string }[] = []
  for (let i = 0; i < loop.length - 1; i++) {
    const [ax, ay, af] = loop[i]!
    const [bx, by, bf] = loop[i + 1]!
    const front = af === 1 && bf === 1
    const last = runs[runs.length - 1]
    if (last && last.front === front) last.d += ` ${bx},${by}`
    else runs.push({ front, d: `${ax},${ay} ${bx},${by}` })
  }
  return (
    <g>
      {runs
        .filter((run) => !run.front)
        .map((run, i) => (
          <polyline
            key={`b${i}`}
            points={run.d}
            strokeWidth={4}
            strokeDasharray="6 8"
            className="fill-none stroke-primary/35 [stroke-linecap:round]"
          />
        ))}
      {runs
        .filter((run) => run.front)
        .map((run, i) => (
          <polyline
            key={`f${i}`}
            points={run.d}
            strokeWidth={7}
            className="fill-none stroke-primary [filter:drop-shadow(0_0_6px_color-mix(in_oklab,var(--primary)_70%,transparent))] [stroke-linecap:round] [stroke-linejoin:round]"
          />
        ))}
    </g>
  )
}

export function BodyMap({
  src = BODY_MAP_SRC,
  hovered: hoveredProp,
  onHoverChange,
  selected = null,
  onSelect,
  suggested = [],
  bands = [],
  labelFor,
  spin = true,
  controls = true,
  credit = true,
  callouts = [],
  className,
  ...props
}: BodyMapProps) {
  const reduced = usePrefersReducedMotion()
  const themeVersion = useThemeVersion()

  const [data, setData] = React.useState<BodyMapData | null>(null)
  const [failed, setFailed] = React.useState(false)
  const [frame, setFrame] = React.useState(0)
  const [turning, setTurning] = React.useState(false)
  const [tip, setTip] = React.useState<{ x: number; y: number } | null>(null)
  const [ownHover, setOwnHover] = React.useState<BodyRegion | null>(null)
  const hovered = hoveredProp !== undefined ? hoveredProp : ownHover

  const stage = React.useRef<HTMLDivElement>(null)
  const colorCanvas = React.useRef<HTMLCanvasElement>(null)
  const tintCanvas = React.useRef<HTMLCanvasElement>(null)
  const selectCanvas = React.useRef<HTMLCanvasElement>(null)
  const hoverCanvas = React.useRef<HTMLCanvasElement>(null)

  // Turning state lives outside React; it changes every animation frame.
  const spinState = React.useRef<Spin>({ angle: 0, vel: 0 })
  const held = React.useRef(true)
  const target = React.useRef<number | null>(0)
  const gesture = React.useRef<{
    x0: number
    a0: number
    x: number
    t: number
    v: number
  } | null>(null)
  const press = React.useRef<{ x: number; id: number; moved: boolean } | null>(
    null
  )
  const turnFrames = React.useRef<HTMLImageElement[] | null>(null)
  const inside = React.useRef(false)
  const restUntil = React.useRef(Number.POSITIVE_INFINITY)
  const releaseTimer = React.useRef(0)
  const kick = React.useRef<() => void>(() => {})
  const lastHover = React.useRef<BodyRegion | null>(null)

  const latest = React.useRef({
    hovered,
    spin,
    reduced,
    onHoverChange,
    hoveredProp,
  })
  React.useLayoutEffect(() => {
    latest.current = { hovered, spin, reduced, onHoverChange, hoveredProp }
  })

  const hold = React.useCallback((value: boolean) => {
    if (held.current === value) return
    held.current = value
    target.current = null
    kick.current()
  }, [])

  const scheduleRelease = React.useCallback(
    function schedule(delay = REST_AFTER_LEAVE) {
      window.clearTimeout(releaseTimer.current)
      releaseTimer.current = window.setTimeout(() => {
        if (!latest.current.spin || latest.current.reduced) return
        const left = restUntil.current - performance.now()
        if (left > 0) return schedule(left)
        if (!turnFrames.current) return schedule(500)
        if (!inside.current && !latest.current.hovered && latest.current.spin)
          hold(false)
      }, delay)
    },
    [hold]
  )

  const setHover = (region: BodyRegion | null) => {
    if (lastHover.current === region) return
    lastHover.current = region
    if (latest.current.hoveredProp === undefined) setOwnHover(region)
    latest.current.onHoverChange?.(region)
  }

  // Load the resting frames.
  React.useEffect(() => {
    let live = true
    loadBodyMap(src).then(
      (next) => live && setData(next),
      () => live && setFailed(true)
    )
    return () => {
      live = false
    }
  }, [src])

  // The animation loop: idle spin, the snap spring, and drawing turn frames.
  React.useEffect(() => {
    if (!data) return
    const count = data.meta.frames
    const step = 360 / count
    let raf = 0
    let last = 0
    let visible = true

    const show = (angle: number, settled: boolean) => {
      const index = frameAt(angle, count)
      const turn = turnFrames.current
      const canvas = colorCanvas.current
      if (settled || !turn || !canvas) {
        setTurning(false)
        setFrame(index)
        return
      }
      setTurning(true)
      setFrame(index)
      const image = turn[frameAt(angle, turn.length)]!
      if (!image.complete || !image.naturalWidth) return
      const context = canvas.getContext("2d")!
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      let settled = false
      let state = spinState.current
      if (!gesture.current) {
        if (held.current || reduced) {
          if (target.current === null)
            target.current =
              Math.round((state.angle + state.vel * 0.25) / step) * step
          state = stepSpring(state, dt, target.current)
          if (
            Math.abs(target.current - state.angle) < 0.05 &&
            Math.abs(state.vel) < 0.5
          ) {
            state = { angle: target.current, vel: 0 }
            settled = true
          }
        } else {
          state = stepIdle(state, dt)
        }
        spinState.current = state
      }
      show(state.angle, settled)
      // Sleep once at rest, or while scrolled away; kick() wakes the loop.
      if ((settled && (held.current || reduced)) || !visible) {
        raf = 0
        return
      }
      raf = requestAnimationFrame(tick)
    }

    kick.current = () => {
      if (raf || !visible) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
    kick.current()

    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting
      if (visible) kick.current()
    })
    if (stage.current) observer.observe(stage.current)

    return () => {
      cancelAnimationFrame(raf)
      raf = 0
      observer.disconnect()
      kick.current = () => {}
    }
  }, [data, reduced])

  // After loading, rest a moment, then start the idle spin.
  React.useEffect(() => {
    if (!data || reduced || !spin) {
      hold(true)
      return
    }
    let live = true
    loadTurnFrames(src).then(
      (frames) => {
        if (!live) return
        turnFrames.current = frames
        restUntil.current = performance.now() + REST_AFTER_LOAD
        scheduleRelease(0)
      },
      () => {}
    )
    return () => {
      live = false
      window.clearTimeout(releaseTimer.current)
    }
  }, [data, reduced, spin, src, hold, scheduleRelease])

  // Pointing at a region, from the figure or from outside, stops the spin.
  React.useEffect(() => {
    if (hovered) hold(true)
    else scheduleRelease()
  }, [hovered, hold, scheduleRelease])

  // Paint the resting frame and its highlights.
  const suggestedKey = suggested.join(",")
  React.useEffect(() => {
    if (!data || turning) return
    const color = colorCanvas.current
    const tint = tintCanvas.current
    const select = selectCanvas.current
    const hover = hoverCanvas.current
    if (!color || !tint || !select || !hover) return
    const context = color.getContext("2d")!
    context.clearRect(0, 0, color.width, color.height)
    context.drawImage(data.frames[frame]!, 0, 0)

    const segments = data.meta.segments
    const index = (region: BodyRegion | null) =>
      region ? segments.indexOf(region) : -1
    const hoverIndex = index(hovered)
    const selectIndex = index(selected)
    const suggestedIndices = suggestedKey
      ? suggestedKey.split(",").map((r) => segments.indexOf(r))
      : []
    const seg = data.seg[frame]!
    const primary =
      getComputedStyle(color).getPropertyValue("--primary").trim() ||
      "rgb(57 135 229)"

    paintMask(
      tint,
      seg,
      (s) =>
        suggestedIndices.includes(s) && s !== hoverIndex && s !== selectIndex
          ? 92
          : 0,
      primary
    )
    paintMask(select, seg, (s) => (s === selectIndex ? 150 : 0), primary)
    paintMask(
      hover,
      seg,
      (s) => (s === hoverIndex && s !== selectIndex ? 76 : 0),
      "white"
    )
  }, [data, frame, turning, hovered, selected, suggestedKey, themeVersion])

  const hasCallouts = callouts.length > 0
  const centres = React.useMemo(
    () => (data && hasCallouts ? regionCentres(data) : null),
    [data, hasCallouts]
  )
  // Label heights come from the front view and stay put as the figure turns.
  const labelY = React.useMemo(() => {
    const out: Partial<Record<BodyRegion, number>> = {}
    const front = centres?.[0]
    if (!front) return out
    for (const left of [true, false]) {
      const column = callouts
        .filter((c) => LEFT_REGIONS.includes(c.region) === left)
        .map((c) => ({ region: c.region, y: front[c.region]?.[1] ?? 0 }))
        .sort((a, b) => a.y - b.y)
      let previous = Number.NEGATIVE_INFINITY
      for (const item of column) {
        const y = Math.max(item.y, previous + LABEL_GAP)
        out[item.region] = y
        previous = y
      }
    }
    return out
  }, [centres, callouts])

  const calloutAt = (event: React.PointerEvent) => {
    const element = (event.target as Element).closest?.("[data-region]")
    return (element?.getAttribute("data-region") as BodyRegion | null) ?? null
  }

  const regionAt = (event: React.PointerEvent) => {
    const canvas = colorCanvas.current
    if (!data || !canvas) return null
    const rect = canvas.getBoundingClientRect()
    const { width, height, segments } = data.meta
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * width)
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * height)
    if (x < 0 || y < 0 || x >= width || y >= height) return null
    const value = data.seg[frame]![y * width + x]
    return value ? (segments[value] as BodyRegion) : null
  }

  const goTo = (degrees: number) => {
    held.current = true
    const angle = spinState.current.angle
    target.current = degrees + Math.round((angle - degrees) / 360) * 360
    restUntil.current = performance.now() + REST_AFTER_PICK
    scheduleRelease(REST_AFTER_PICK)
    kick.current()
  }

  const step = 360 / (data?.meta.frames ?? 24)
  const degrees = Math.round(frame * step) % 360
  const width = data?.meta.width ?? 720
  const height = data?.meta.height ?? 1120
  const viewName =
    degrees === 0 ? "front" : degrees === 180 ? "back" : `${degrees} degrees`
  const rings = data?.meta.rings[frame]
  const gutter = callouts.length ? GUTTER : 0
  const outer = width + gutter * 2

  return (
    <div
      data-slot="body-map"
      {...props}
      className={cn(
        "flex w-full flex-col items-center gap-3 text-foreground",
        callouts.length ? "max-w-2xl" : "max-w-xs",
        className
      )}
    >
      <div
        ref={stage}
        role="group"
        tabIndex={0}
        aria-label={`Anatomy figure, viewed from the ${viewName}. Drag or use the arrow keys to turn.`}
        style={{ aspectRatio: `${outer} / ${height}` }}
        className="relative w-full cursor-grab touch-pan-y rounded-xl outline-none select-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault()
            goTo((frame + (event.key === "ArrowLeft" ? -1 : 1)) * step)
          }
        }}
        onPointerEnter={() => {
          inside.current = true
          hold(true)
        }}
        onPointerDown={(event) => {
          inside.current = true
          hold(true)
          press.current ??= {
            x: event.clientX,
            id: event.pointerId,
            moved: false,
          }
        }}
        onPointerMove={(event) => {
          const down = press.current
          if (down && data && down.id === event.pointerId) {
            const dx = event.clientX - down.x
            if (!down.moved && Math.abs(dx) > 4) {
              down.moved = true
              event.currentTarget.setPointerCapture(event.pointerId)
              gesture.current = {
                x0: down.x,
                a0: spinState.current.angle,
                x: down.x,
                t: event.timeStamp,
                v: 0,
              }
              spinState.current = { ...spinState.current, vel: 0 }
              kick.current()
            }
            const g = gesture.current
            if (down.moved && g) {
              const dt = Math.max(1, event.timeStamp - g.t) / 1000
              g.v =
                g.v * 0.6 + ((-(event.clientX - g.x) * DRAG_RATE) / dt) * 0.4
              g.x = event.clientX
              g.t = event.timeStamp
              spinState.current = {
                ...spinState.current,
                angle: g.a0 - (event.clientX - g.x0) * DRAG_RATE,
              }
              setTip(null)
              return
            }
          }
          const region = regionAt(event)
          setHover(region ?? calloutAt(event))
          const rect = event.currentTarget.getBoundingClientRect()
          setTip(
            region
              ? { x: event.clientX - rect.left, y: event.clientY - rect.top }
              : null
          )
        }}
        onPointerUp={(event) => {
          const down = press.current
          press.current = null
          if (down?.moved) {
            const g = gesture.current
            gesture.current = null
            spinState.current = {
              ...spinState.current,
              vel: reduced ? 0 : clampFling(g?.v ?? 0),
            }
            target.current = null
            kick.current()
          } else if (down) {
            const region = regionAt(event)
            if (region) onSelect?.(region)
          }
        }}
        onPointerCancel={() => {
          if (press.current?.moved) {
            gesture.current = null
            target.current = null
            kick.current()
          }
          press.current = null
        }}
        onPointerLeave={() => {
          inside.current = false
          scheduleRelease()
          if (!press.current) {
            setHover(null)
            setTip(null)
          }
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-xl bg-[radial-gradient(60%_55%_at_50%_45%,color-mix(in_oklab,var(--primary)_8%,transparent),transparent_70%)]"
        />
        <div
          className="pointer-events-none absolute inset-y-0"
          style={{
            left: `${(gutter / outer) * 100}%`,
            width: `${(width / outer) * 100}%`,
          }}
        >
          <canvas
            ref={colorCanvas}
            width={width}
            height={height}
            className={cn(
              "pointer-events-none absolute inset-0 size-full transition-opacity duration-500",
              data ? "opacity-100" : "opacity-0"
            )}
          />
          <canvas
            ref={tintCanvas}
            width={width}
            height={height}
            className={cn(
              "pointer-events-none absolute inset-0 size-full",
              turning && "opacity-0"
            )}
          />
          <canvas
            ref={selectCanvas}
            width={width}
            height={height}
            className={cn(
              "pointer-events-none absolute inset-0 size-full [filter:drop-shadow(0_0_10px_color-mix(in_oklab,var(--primary)_55%,transparent))_drop-shadow(0_0_2px_color-mix(in_oklab,var(--primary)_90%,transparent))]",
              turning && "opacity-0"
            )}
          />
          <canvas
            ref={hoverCanvas}
            width={width}
            height={height}
            className={cn(
              "pointer-events-none absolute inset-0 size-full [filter:drop-shadow(0_0_10px_color-mix(in_oklab,var(--primary)_55%,transparent))]",
              turning && "opacity-0"
            )}
          />
          {rings && bands.length > 0 && (
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${width} ${height}`}
              className="pointer-events-none absolute inset-0 size-full overflow-visible"
            >
              {bands.flatMap((band) =>
                (["left", "right"] as const).map((side) => (
                  <BandRing
                    key={`${band}_${side}`}
                    points={rings[`${band}_${side}`] ?? []}
                  />
                ))
              )}
            </svg>
          )}
        </div>
        {centres && callouts.length > 0 && (
          <svg
            viewBox={`${-gutter} 0 ${outer} ${height}`}
            className="absolute inset-0 size-full overflow-visible"
          >
            {callouts.map((callout, i) => {
              const left = LEFT_REGIONS.includes(callout.region)
              const [ax, ay] = centres[frame]?.[callout.region] ??
                centres[0]?.[callout.region] ?? [width / 2, height / 2]
              const y = labelY[callout.region] ?? ay
              const elbow = left ? -60 : width + 60
              const textX = left ? -78 : width + 78
              const on =
                hovered === callout.region || selected === callout.region
              const titleX = callout.suggested
                ? left
                  ? textX - 26
                  : textX + 26
                : textX
              return (
                <g
                  key={callout.region}
                  data-region={callout.region}
                  role="button"
                  tabIndex={0}
                  aria-label={
                    callout.sub
                      ? `${callout.title}: ${callout.sub}`
                      : callout.title
                  }
                  aria-pressed={selected === callout.region}
                  style={{ animationDelay: `${i * 35}ms` }}
                  className={cn(
                    "group/call animate-in cursor-pointer duration-300 fill-mode-both outline-none fade-in motion-reduce:animate-none",
                    on
                      ? "opacity-100"
                      : callout.suggested
                        ? "opacity-85"
                        : "opacity-60",
                    "transition-opacity focus-visible:opacity-100"
                  )}
                  onFocus={() => setHover(callout.region)}
                  onBlur={() => setHover(null)}
                  onClick={() => onSelect?.(callout.region)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault()
                      onSelect?.(callout.region)
                    }
                  }}
                >
                  <rect
                    x={left ? -gutter + 8 : width + 50}
                    y={y - 50}
                    width={gutter - 58}
                    height={100}
                    rx={16}
                    strokeWidth={on ? 2 : 3}
                    className={cn(
                      "transition-colors",
                      on
                        ? "fill-primary/5 stroke-primary/20"
                        : "fill-transparent stroke-transparent",
                      "group-focus-visible/call:stroke-ring"
                    )}
                  />
                  <g
                    className={cn(
                      "transition-opacity duration-300",
                      turning && "opacity-0"
                    )}
                  >
                    <polyline
                      points={`${ax},${ay} ${left ? elbow + 30 : elbow - 30},${y} ${elbow},${y}`}
                      strokeWidth={2}
                      className={cn(
                        "fill-none transition-colors [stroke-linejoin:round]",
                        on
                          ? "stroke-primary"
                          : callout.suggested
                            ? "stroke-primary/75"
                            : "stroke-foreground/45"
                      )}
                    />
                    <circle
                      cx={ax}
                      cy={ay}
                      r={20}
                      className={cn(
                        "transition-colors",
                        on ? "fill-primary/15" : "fill-primary/5"
                      )}
                    />
                    <circle
                      cx={ax}
                      cy={ay}
                      r={8}
                      strokeWidth={3}
                      className={cn(
                        "transition-colors",
                        on ? "fill-foreground" : "fill-background",
                        callout.suggested
                          ? "stroke-primary"
                          : "stroke-foreground/80"
                      )}
                    />
                  </g>
                  {callout.suggested && (
                    <circle
                      cx={left ? textX - 6 : textX + 6}
                      cy={y - 26}
                      r={8}
                      className="fill-primary"
                    />
                  )}
                  <text
                    x={titleX}
                    y={y - 16}
                    textAnchor={left ? "end" : "start"}
                    className="fill-foreground text-[30px] font-medium tracking-tight"
                  >
                    {callout.title}
                  </text>
                  {callout.sub && (
                    <text
                      x={textX}
                      y={y + 26}
                      textAnchor={left ? "end" : "start"}
                      className="fill-muted-foreground text-[23px] tabular-nums"
                    >
                      {callout.sub}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
        )}
        {!data && (
          <p className="absolute inset-0 grid place-items-center text-xs text-muted-foreground">
            {failed ? (
              "The figure could not be loaded"
            ) : (
              <span className="animate-pulse">Loading the figure</span>
            )}
          </p>
        )}
        {tip && hovered && (
          <div
            aria-hidden="true"
            style={{ left: tip.x, top: tip.y }}
            className="pointer-events-none absolute z-10 translate-x-3.5 -translate-y-1/2 rounded-full bg-foreground px-2.5 py-1 text-xs font-medium whitespace-nowrap text-background shadow-md"
          >
            {labelFor ? labelFor(hovered) : BODY_REGION_LABELS[hovered]}
          </div>
        )}
      </div>

      {controls && (
        <div
          role="group"
          aria-label="Turn the figure"
          className="flex items-center gap-0.5 rounded-full border bg-muted/40 p-0.5"
        >
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Turn left"
            onClick={() => goTo((frame - 1) * step)}
          >
            <ChevronLeftIcon aria-hidden="true" />
          </Button>
          {VIEWS.map(([name, at]) => {
            const on = degrees === at && !turning
            return (
              <Button
                key={name}
                size="sm"
                variant={on ? "secondary" : "ghost"}
                aria-pressed={on}
                className="px-3"
                onClick={() => goTo(at)}
              >
                {name}
              </Button>
            )
          })}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Turn right"
            onClick={() => goTo((frame + 1) * step)}
          >
            <ChevronRightIcon aria-hidden="true" />
          </Button>
        </div>
      )}
      {credit && (
        <p className="text-center text-[11px] text-muted-foreground/80">
          {BODY_MAP_CREDIT}
        </p>
      )}
    </div>
  )
}
