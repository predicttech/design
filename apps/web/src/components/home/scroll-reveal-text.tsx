"use client"

import React, { useEffect, useMemo, useRef } from "react"

export type RevealSegment = {
  text: string
  /** Classes for every word of this segment (colour, underline…). */
  className?: string
}

type ScrollRevealTextProps = {
  /** Plain text, or styled segments joined in order. */
  text: string | RevealSegment[]
  className?: string
  /** Element to render; defaults to h1. */
  as?: "h1" | "h2" | "h3" | "p"
  /** Opacity of words that haven't been revealed yet. */
  dimOpacity?: number
}

/**
 * Reveals text word by word as the element scrolls through the viewport.
 * Progress runs from 0 when the block's top reaches 85% of the viewport
 * to 1 when its bottom reaches 40%. Each word fades from `dimOpacity`
 * up to its own styled colour.
 */
export function ScrollRevealText({
  text,
  className,
  as: Tag = "h1",
  dimOpacity = 0.2,
}: ScrollRevealTextProps) {
  const ref = useRef<HTMLElement>(null)

  const segments = useMemo<RevealSegment[]>(
    () => (typeof text === "string" ? [{ text }] : text),
    [text]
  )
  const label = segments.map((s) => s.text).join("")

  // Words keep their trailing whitespace, so an underline spans the gap
  // inside a multi-word segment but not the gap after it.
  const words = useMemo(
    () =>
      segments.flatMap((seg) =>
        (seg.text.match(/\S+\s*/g) ?? []).map((word) => ({
          word,
          className: seg.className,
        }))
      ),
    [segments]
  )

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-word]"))

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      spans.forEach((s) => (s.style.opacity = "1"))
      return
    }

    let frame = 0
    const update = () => {
      frame = 0
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      const start = vh * 0.85
      const end = vh * 0.4
      const total = rect.height + (start - end)
      const progress = Math.min(Math.max((start - rect.top) / total, 0), 1)
      const revealed = progress * spans.length

      spans.forEach((s, i) => {
        // Each word fades in over its own slot, so the edge stays soft.
        const t = Math.min(Math.max(revealed - i, 0), 1)
        s.style.opacity = String(dimOpacity + (1 - dimOpacity) * t)
      })
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [dimOpacity, words])

  return (
    <Tag
      ref={ref as React.Ref<HTMLHeadingElement & HTMLParagraphElement>}
      className={className}
      aria-label={label}
    >
      {words.map(({ word, className: wordClass }, i) => (
        <span
          key={i}
          data-word
          aria-hidden="true"
          style={{ opacity: dimOpacity }}
          className={`transition-opacity duration-150 ease-out ${wordClass ?? ""}`}
        >
          {word}
        </span>
      ))}
    </Tag>
  )
}
