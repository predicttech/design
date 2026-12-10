"use client"

import { useEffect, useRef, type ComponentProps, type CSSProperties } from "react"

import { cn } from "@workspace/ui/lib/utils"

export type MotionGradientProps = Omit<ComponentProps<"div">, "color"> & {
  /** The base colour. The blobs are lighter and darker shades of it. */
  color?: string
  /** Exact blob colours, up to six. Overrides the shades made from `color`. */
  colors?: string[]
  /** The colour behind the blobs. */
  backgroundColor?: string
  /** Animation speed. `1` is one slow loop about every 20 seconds. */
  speed?: number
  /** Softness of the blobs, in pixels. */
  blur?: number
  /** Blob size, as a share of the box. `1` is about 70% of the box. */
  scale?: number
  /** Strength of the film grain on top, `0` to `1`. `0` hides it. */
  grain?: number
  /** Freezes the animation on its current frame. */
  paused?: boolean
}

/** Lighter and darker shades of one colour, for the blobs. */
function shadesOf(color: string) {
  return [
    color,
    `color-mix(in oklch, ${color} 65%, white)`,
    `color-mix(in oklch, ${color} 70%, black)`,
    `color-mix(in oklch, ${color} 35%, white)`,
  ]
}

/** Where each blob starts, as a percentage of the box. */
const ORIGINS: [number, number][] = [
  [20, 25],
  [75, 20],
  [70, 75],
  [25, 75],
  [50, 50],
  [85, 50],
]

/** Each blob's loop: offsets from its origin, as a percentage of the blob's size. */
const PATHS: [number, number][][] = [
  [[0, 0], [30, 15], [15, 40], [-10, 20], [0, 0]],
  [[0, 0], [-25, 30], [-40, 5], [-15, -10], [0, 0]],
  [[0, 0], [-20, -35], [10, -45], [15, -10], [0, 0]],
  [[0, 0], [35, -20], [45, 10], [10, 15], [0, 0]],
  [[0, 0], [-30, 20], [20, 25], [25, -25], [0, 0]],
  [[0, 0], [-45, -15], [-30, 25], [-5, 10], [0, 0]],
]

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

/**
 * A soft gradient whose colours drift slowly across the box. It fills its
 * parent; children render on top of it.
 */
export function MotionGradient({
  color = "var(--primary)",
  colors,
  backgroundColor = "var(--background)",
  speed = 1,
  blur = 64,
  scale = 1,
  grain = 0,
  paused = false,
  className,
  style,
  children,
  ...props
}: MotionGradientProps) {
  const layerRef = useRef<HTMLDivElement>(null)
  const animationsRef = useRef<Animation[]>([])
  const blobColors = (colors ?? shadesOf(color)).slice(0, ORIGINS.length)
  const count = blobColors.length

  useEffect(() => {
    const layer = layerRef.current
    if (!layer || typeof layer.animate !== "function") return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (media.matches) return

    const baseDuration = 20000 / Math.max(speed, 0.05)
    const blobs = Array.from(layer.querySelectorAll<HTMLElement>("[data-blob]"))
    const animations = blobs.map((blob, i) => {
      const path = PATHS[i % PATHS.length]!
      return blob.animate(
        path.map(([x, y], step) => ({
          transform: `translate(${x}%, ${y}%) scale(${step % 2 ? 1.15 : 1})`,
        })),
        {
          // Different lengths keep the blobs from moving in step.
          duration: baseDuration * (1 + i * 0.17),
          iterations: Infinity,
          easing: "ease-in-out",
          delay: -baseDuration * i * 0.23,
        }
      )
    })
    animationsRef.current = animations

    // Stop drawing when the box is off screen.
    const observer = new IntersectionObserver(([entry]) => {
      for (const animation of animations) {
        if (entry?.isIntersecting && !layer.dataset.paused) animation.play()
        else animation.pause()
      }
    })
    observer.observe(layer)

    return () => {
      observer.disconnect()
      for (const animation of animations) animation.cancel()
      animationsRef.current = []
    }
  }, [speed, count])

  useEffect(() => {
    for (const animation of animationsRef.current) {
      if (paused) animation.pause()
      else animation.play()
    }
  }, [paused])

  const size = `${Math.min(Math.max(scale, 0.1), 3) * 70}%`

  return (
    <div
      data-slot="motion-gradient"
      className={cn("relative isolate overflow-hidden", className)}
      style={{ backgroundColor, ...style }}
      {...props}
    >
      <div
        ref={layerRef}
        aria-hidden
        data-paused={paused ? "" : undefined}
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ filter: `blur(${blur}px)` }}
      >
        {blobColors.map((color, i) => {
          const [left, top] = ORIGINS[i]!
          const blobStyle: CSSProperties = {
            left: `${left}%`,
            top: `${top}%`,
            width: size,
            height: size,
            marginLeft: `calc(${size} / -2)`,
            marginTop: `calc(${size} / -2)`,
            background: `radial-gradient(closest-side, ${color}, transparent)`,
          }
          return (
            <div
              key={i}
              data-blob
              className="absolute rounded-full will-change-transform"
              style={blobStyle}
            />
          )
        })}
      </div>
      {grain > 0 && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 mix-blend-overlay"
          style={{ backgroundImage: GRAIN, opacity: Math.min(grain, 1) }}
        />
      )}
      {children}
    </div>
  )
}
