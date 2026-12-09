"use client"

import React, { useEffect, useRef, useState } from "react"

type CountUpProps = {
  /** Any string; every number in it counts up from 0, e.g. "24", "1st", "24/7". */
  value: string
  className?: string
  /** Animation length in ms. */
  duration?: number
}

const NUMBER = /\d+/g

function render(value: string, progress: number) {
  return value.replace(NUMBER, (n) => String(Math.round(Number(n) * progress)))
}

/** Counts the numbers in `value` up from 0 the first time it scrolls into view. */
export function CountUp({ value, className, duration = 1600 }: CountUpProps) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [text, setText] = useState(() => render(value, 0))

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setText(value)
      return
    }

    let frame = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1)
          const eased = 1 - Math.pow(1 - t, 3) // ease-out cubic
          setText(render(value, eased))
          if (t < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.6 }
    )
    observer.observe(el)

    return () => {
      observer.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [value, duration])

  return (
    <p ref={ref} className={className} aria-label={value}>
      <span aria-hidden="true" className="tabular-nums">
        {text}
      </span>
    </p>
  )
}
