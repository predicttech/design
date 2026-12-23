"use client"

import { useEffect, useRef } from "react"
import styles from "./device.module.css"

// Outer scale: a fine tick every 3°, minutes every 6°, hours every 30°.
const outer = Array.from({ length: 120 }, (_, i) => i)
// Inner scale: short ticks pointing inward from the dotted ring.
const inner = Array.from({ length: 72 }, (_, i) => i)
// Degrees the face turns per pixel scrolled: one full turn every 4800px.
const turn = 360 / 4800

// A large, faint clock face behind the band: an outer scale of fine,
// minute and hour ticks, a dotted ring with an inner scale, and inner rings. It turns as the page
// scrolls. Decorative only.
export function ClockFace() {
  const face = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const el = face.current
    if (!el) return
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    const update = () => {
      frame = 0
      el.style.setProperty(
        "--clock-turn",
        motion.matches ? "0deg" : `${window.scrollY * turn}deg`
      )
      // The face moves aside on the first scroll, not on arrival at the story.
      el.toggleAttribute("data-scrolled", window.scrollY > 8)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", schedule, { passive: true })
    motion.addEventListener("change", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      motion.removeEventListener("change", schedule)
    }
  }, [])

  return (
    <svg ref={face} className={styles.clock} viewBox="0 0 200 200" aria-hidden>
      <circle cx="100" cy="100" r="98" className={styles.clockRing} />
      {outer.map((i) => (
        <line
          key={i}
          x1="100"
          y1={i % 10 === 0 ? 6 : i % 2 === 0 ? 7.5 : 8.6}
          x2="100"
          y2="10"
          transform={`rotate(${i * 3} 100 100)`}
          className={
            i % 10 === 0
              ? styles.clockHour
              : i % 2 === 0
                ? styles.clockMinute
                : styles.clockFine
          }
        />
      ))}
      <circle cx="100" cy="100" r="88" className={styles.clockRing} />
      <circle cx="100" cy="100" r="78" className={styles.clockInner} />
      {inner.map((i) => (
        <line
          key={i}
          x1="100"
          y1="23"
          x2="100"
          y2={i % 6 === 0 ? 27 : 25}
          transform={`rotate(${i * 5} 100 100)`}
          className={i % 6 === 0 ? styles.clockMinute : styles.clockFine}
        />
      ))}
      <circle cx="100" cy="100" r="62" className={styles.clockRing} />
    </svg>
  )
}
