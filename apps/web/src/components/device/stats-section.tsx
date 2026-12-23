"use client"

import { useEffect, useRef } from "react"
import styles from "./device.module.css"

// Carried over from the earlier device page. It sits at the end of the story
// so the pinned 3D band (and the clock face behind it) come down with the
// page and stop here, in the middle of the dome.
const STATS = [
  { value: "3,66,900+", label: "[ MUSCLE RECORDINGS ]" },
  { value: "18 years", label: "[ R&D · SINCE 2015 ]" },
  { value: "21X", label: "[ SIGNAL VS EMG ]", accent: true },
]

export function StatsSection({
  onDock,
}: {
  /** 0 as the section enters from below, 1 once the band has stopped on it. */
  onDock: (value: number) => void
}) {
  const section = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = section.current
    if (!el) return
    let frame = 0
    let last = -1
    const update = () => {
      frame = 0
      const box = el.getBoundingClientRect()
      // The pinned stage is as tall as this section, so it stops once the
      // whole section is on screen.
      const value = Math.min(
        1,
        Math.max(0, (window.innerHeight - box.top) / box.height)
      )
      if (value !== last) {
        last = value
        onDock(value)
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [onDock])

  return (
    <section
      ref={section}
      id="drone-lock"
      aria-label="Predict X in numbers"
      className={styles.stats}
    >
      <div className="relative grid grid-cols-1 border-y border-border lg:grid-cols-12">
        {/* Semicircular dome over the stats; the band rests in its middle. */}
        <svg
          width="954"
          height="477"
          viewBox="0 0 954 477"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute bottom-full left-1/2 hidden h-auto w-[clamp(440px,46vw,840px)] -translate-x-1/2 text-foreground lg:block"
        >
          <path
            d="M0.5 477 A 476.5 476.5 0 0 1 477 0.5"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1"
          />
          <path
            d="M953.5 477 A 476.5 476.5 0 0 0 477 0.5"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1"
          />
          <circle
            cx="477"
            cy="477"
            r="427"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="8"
            strokeDasharray="1 110.786"
          />
        </svg>

        {/* [ TECH ] badge at the foot of the dome. */}
        <div className="pointer-events-none absolute top-0 left-1/2 hidden size-[96px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background lg:flex">
          <span className="text-[11px] tracking-[1.2px] text-muted-foreground uppercase">
            [ TECH ]
          </span>
        </div>

        {STATS.map((stat, i) => (
          <div
            key={stat.label}
            className={`flex flex-col items-center justify-center gap-2 py-10 text-center lg:col-span-4 lg:h-56 ${
              i === 1 ? "border-y border-border lg:border-x lg:border-y-0" : ""
            }`}
          >
            <p
              className={`text-[40px] leading-[48px] font-light tracking-[-1.6px] md:text-[52px] md:leading-[58px] ${
                stat.accent ? "text-primary" : ""
              }`}
            >
              {stat.value}
            </p>
            <span className="text-[12px] tracking-[0.06em] text-muted-foreground uppercase">
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
