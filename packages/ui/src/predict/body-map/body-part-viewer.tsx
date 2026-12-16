"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

import {
  BODY_MAP_CREDIT,
  BODY_MAP_SRC,
  BODY_REGION_LABELS,
} from "./body-map-viewer"
import {
  clampFling,
  DRAG_RATE,
  stepIdle,
  stepSpring,
  type BodyBand,
  type BodyRegion,
  type Spin,
} from "./frames"

/** Each region's turntable has a frame every 2.5 degrees. */
export const BODY_PART_FRAMES = 144
export const BODY_PART_SIZE = 900

export type BodyPartView = { label: string; angle: number; band?: BodyBand }

/**
 * Angles that face a band: where it sits on the limb and how to see it. The
 * figure's right side is rendered; mirror it for the left.
 */
export const BODY_PART_VIEWS: Record<BodyRegion, BodyPartView[]> = {
  shoulder: [
    { label: "Front", angle: 0 },
    { label: "Side", angle: 90 },
    { label: "Back", angle: 180 },
  ],
  elbow_wrist_hand: [
    { label: "Upper arm, front", angle: 90, band: "upper_arm" },
    { label: "Upper arm, back", angle: 270, band: "upper_arm" },
    { label: "Forearm, outer side", angle: 0, band: "forearm" },
    { label: "Forearm, inner side", angle: 180, band: "forearm" },
  ],
  hip: [
    { label: "Thigh, front", angle: 135, band: "thigh" },
    { label: "Thigh, back", angle: 315, band: "thigh" },
  ],
  knee: [
    { label: "Front", angle: 0 },
    { label: "Side", angle: 90 },
    { label: "Back", angle: 180 },
  ],
  ankle_foot: [
    { label: "Calf, front", angle: 45, band: "calf" },
    { label: "Calf, back", angle: 225, band: "calf" },
  ],
  whole_body: [
    { label: "Front", angle: 0 },
    { label: "Side", angle: 90 },
    { label: "Back", angle: 180 },
  ],
}

/** The region whose turntable shows a band. */
export const BAND_REGION: Record<BodyBand, BodyRegion> = {
  upper_arm: "elbow_wrist_hand",
  forearm: "elbow_wrist_hand",
  thigh: "hip",
  calf: "ankle_foot",
}

const frameCache = new Map<string, HTMLImageElement[]>()

/** The region's frames, created once per folder; the browser loads them as they are made. */
function regionFrames(src: string, region: BodyRegion) {
  const key = `${src}/${region}`
  let frames = frameCache.get(key)
  if (!frames) {
    frames = Array.from({ length: BODY_PART_FRAMES }, (_, i) => {
      const image = new Image()
      image.decoding = "async"
      image.src = `${key}/color_${String(i).padStart(2, "0")}.webp`
      return image
    })
    frameCache.set(key, frames)
  }
  return frames
}

const frameIndex = (angle: number) => {
  const step = 360 / BODY_PART_FRAMES
  return (
    ((Math.round(angle / step) % BODY_PART_FRAMES) + BODY_PART_FRAMES) %
    BODY_PART_FRAMES
  )
}

/** The loaded frame nearest to `index`, so a turn never draws a blank. */
function nearestLoaded(frames: HTMLImageElement[], index: number) {
  for (let d = 0; d < frames.length / 2; d++) {
    for (const i of [index + d, index - d]) {
      const image = frames[(i + frames.length) % frames.length]!
      if (image.complete && image.naturalWidth) return image
    }
  }
  return null
}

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

export type BodyPartProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The region to show, with the EMG bands worn on it. */
  region: BodyRegion
  /** The angle to show first, in degrees; 0 faces the front. */
  angle?: number
  /** Turns slowly on its own. Never with reduced motion. Defaults to true. */
  spin?: boolean
  /** Shows the left side by mirroring the render. */
  mirror?: boolean
  /** Shows the view buttons and a step either way. Defaults to true. */
  controls?: boolean
  /** Shows the anatomy credit the licence asks for. Defaults to true. */
  credit?: boolean
  /** The folder the frames are served from. Defaults to "/figure/anatomy". */
  src?: string
  /** The accessible name. Defaults to the region's name and its bands. */
  label?: string
}

export function BodyPart({
  region,
  angle: initialAngle = 0,
  spin = true,
  mirror = false,
  controls = true,
  credit = true,
  src = BODY_MAP_SRC,
  label,
  className,
  ...props
}: BodyPartProps) {
  const reduced = usePrefersReducedMotion()
  const stage = React.useRef<HTMLDivElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const [degrees, setDegrees] = React.useState(
    () => frameIndex(initialAngle) * 2.5
  )
  const [moving, setMoving] = React.useState(false)

  const spinState = React.useRef<Spin>({ angle: initialAngle, vel: 0 })
  const held = React.useRef(true)
  const target = React.useRef<number | null>(initialAngle)
  const gesture = React.useRef<{
    x0: number
    a0: number
    x: number
    t: number
    v: number
  } | null>(null)
  const restUntil = React.useRef(0)
  const kick = React.useRef<() => void>(() => {})
  const latest = React.useRef({ spin, reduced })
  React.useLayoutEffect(() => {
    latest.current = { spin, reduced }
  })

  React.useEffect(() => {
    // Frames start loading the first time the part scrolls into view.
    let frames: HTMLImageElement[] = []
    let raf = 0
    let last = 0
    let visible = false
    let drawn: HTMLImageElement | null = null

    const draw = (force = false) => {
      const element = canvas.current
      if (!element) return
      const image = nearestLoaded(frames, frameIndex(spinState.current.angle))
      if (!image || (image === drawn && !force)) return
      drawn = image
      const context = element.getContext("2d")!
      context.clearRect(0, 0, element.width, element.height)
      context.drawImage(image, 0, 0, element.width, element.height)
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const { spin, reduced } = latest.current
      const canSpin = spin && !reduced
      let state = spinState.current
      let settled = false
      if (!gesture.current) {
        if (held.current && canSpin && now >= restUntil.current)
          held.current = false
        if (held.current || !canSpin) {
          // Coast a little in the direction it was going, then stop.
          target.current ??= state.angle + state.vel * 0.25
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
      draw()
      setDegrees(frameIndex(state.angle) * 2.5)
      setMoving(!settled)
      // Sleep when hidden, or at rest with nothing to wake for; kick() wakes it.
      const waiting = Number.isFinite(restUntil.current) && canSpin
      if (!visible || (settled && !waiting)) {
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

    // Redraw as frames arrive, so the first view appears as soon as it loads.
    const onLoad = () => draw(true)
    const load = () => {
      if (frames.length) return
      frames = regionFrames(src, region)
      for (const image of frames) image.addEventListener("load", onLoad)
      draw(true)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting
      if (visible) load()
      if (visible) kick.current()
    })
    if (stage.current) observer.observe(stage.current)

    return () => {
      cancelAnimationFrame(raf)
      raf = 0
      observer.disconnect()
      for (const image of frames) image.removeEventListener("load", onLoad)
      kick.current = () => {}
    }
  }, [src, region])

  // Start spinning after a short look at the first view.
  React.useEffect(() => {
    restUntil.current = performance.now() + 1500
    held.current = true
    target.current = null
    kick.current()
  }, [spin, reduced])

  const goTo = (to: number) => {
    held.current = true
    const angle = spinState.current.angle
    target.current = to + Math.round((angle - to) / 360) * 360
    restUntil.current = performance.now() + REST_AFTER_PICK
    kick.current()
  }

  const views = BODY_PART_VIEWS[region]
  const name = BODY_REGION_LABELS[region]
  const bands = [
    ...new Set(views.flatMap((view) => (view.band ? [view.band] : []))),
  ]
  const accessibleName =
    label ??
    `${name}${mirror ? ", left side" : ""}: the muscles of this region${
      bands.length ? ", with its EMG band" + (bands.length > 1 ? "s" : "") : ""
    }. Drag or use the arrow keys to turn it.`
  const press = React.useRef<{ x: number; id: number; moved: boolean } | null>(
    null
  )

  return (
    <div
      data-slot="body-part"
      {...props}
      className={cn(
        "flex w-full max-w-md flex-col items-center gap-3 text-foreground",
        className
      )}
    >
      <div
        ref={stage}
        role="img"
        tabIndex={0}
        aria-label={accessibleName}
        className="relative aspect-square w-full cursor-grab touch-pan-y rounded-xl outline-none select-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
          event.preventDefault()
          const direction =
            (event.key === "ArrowLeft" ? -1 : 1) * (mirror ? -1 : 1)
          goTo(Math.round(spinState.current.angle / 15) * 15 + direction * 15)
        }}
        onPointerDown={(event) => {
          press.current = {
            x: event.clientX,
            id: event.pointerId,
            moved: false,
          }
          held.current = true
          restUntil.current = Number.POSITIVE_INFINITY
          target.current = null
          kick.current()
        }}
        onPointerMove={(event) => {
          const down = press.current
          if (!down || down.id !== event.pointerId) return
          if (!down.moved && Math.abs(event.clientX - down.x) > 4) {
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
          }
          const g = gesture.current
          if (!g) return
          const flip = mirror ? -1 : 1
          const dt = Math.max(1, event.timeStamp - g.t) / 1000
          g.v =
            g.v * 0.6 + ((-(event.clientX - g.x) * DRAG_RATE * flip) / dt) * 0.4
          g.x = event.clientX
          g.t = event.timeStamp
          spinState.current = {
            ...spinState.current,
            angle: g.a0 - (event.clientX - g.x0) * DRAG_RATE * flip,
          }
          kick.current()
        }}
        onPointerUp={() => {
          const g = gesture.current
          gesture.current = null
          press.current = null
          spinState.current = {
            ...spinState.current,
            vel: g && !reduced ? clampFling(g.v) : 0,
          }
          target.current = null
          restUntil.current = performance.now() + REST_AFTER_PICK
          // A fling keeps going: into the idle spin, or coasting to a stop.
          if (g && !reduced) held.current = !latest.current.spin
          kick.current()
        }}
        onPointerCancel={() => {
          gesture.current = null
          press.current = null
          restUntil.current = performance.now() + REST_AFTER_PICK
          kick.current()
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-xl bg-[radial-gradient(55%_50%_at_50%_45%,color-mix(in_oklab,var(--primary)_8%,transparent),transparent_70%)]"
        />
        <canvas
          ref={canvas}
          width={BODY_PART_SIZE}
          height={BODY_PART_SIZE}
          className={cn(
            "pointer-events-none absolute inset-0 size-full",
            mirror && "-scale-x-100"
          )}
        />
      </div>

      {controls && (
        <div
          role="group"
          aria-label={`Turn the ${name.toLowerCase()}`}
          className="flex max-w-full flex-wrap items-center justify-center gap-0.5 rounded-3xl border bg-muted/40 p-0.5"
        >
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Turn left"
            onClick={() =>
              goTo(
                Math.round(spinState.current.angle / 15) * 15 -
                  (mirror ? -15 : 15)
              )
            }
          >
            <ChevronLeftIcon aria-hidden="true" />
          </Button>
          {views.map((view) => {
            const on = !moving && degrees === ((view.angle % 360) + 360) % 360
            return (
              <Button
                key={view.label}
                size="sm"
                variant={on ? "secondary" : "ghost"}
                aria-pressed={on}
                className="px-3"
                onClick={() => goTo(view.angle)}
              >
                {view.label}
              </Button>
            )
          })}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Turn right"
            onClick={() =>
              goTo(
                Math.round(spinState.current.angle / 15) * 15 +
                  (mirror ? -15 : 15)
              )
            }
          >
            <ChevronRightIcon aria-hidden="true" />
          </Button>
        </div>
      )}
      {credit && (
        <p className="text-center text-[11px] text-muted-foreground/80">
          {mirror ? "Render mirrored. " : ""}
          {BODY_MAP_CREDIT}
        </p>
      )}
    </div>
  )
}
