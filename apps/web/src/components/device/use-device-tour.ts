"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { tour } from "./device-story"
import { dayStops, positionAt, travelTo } from "./device-opening"
import type { ViewerControls } from "./scroll-device-3d"

// Measure CSS's actual sticky inset and travel, including the mobile model.
// Card heights and the address bar can change independently of scrollY.
function measure(track: HTMLElement) {
  const panel = track.firstElementChild as HTMLElement
  const pin = parseFloat(getComputedStyle(panel).top)
  const travel = parseFloat(getComputedStyle(track, "::after").height)
  return { pin, stride: travel / travelTo(tour.length - 1) }
}

export function useDeviceTour() {
  const track = useRef<HTMLElement>(null)
  const position = useRef(-1)
  const viewer = useRef<ViewerControls>(null)
  const [closeup, setCloseup] = useState<"hero" | "print" | "number">("hero")
  const [stop, setStop] = useState(-1)
  const [day, setDay] = useState(0)
  const [visible, setVisible] = useState(false)
  const onProgress = useCallback(
    (value: number) => viewer.current?.seek(value),
    []
  )

  useEffect(() => {
    const root = track.current!
    const panel = root.firstElementChild!
    const backdrop = root.parentElement!.parentElement!
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    let metrics = measure(root)
    let frame = 0
    let previous = -2
    let shown = -1

    function read() {
      frame = 0
      const { pin, stride } = metrics
      if (!stride) return
      const offset = pin - root.getBoundingClientRect().top
      // The lead-in takes the entire hero, including on short phone screens.
      const lead = Math.max(1, window.scrollY - offset)
      const value = Math.min(
        tour.length - 1,
        offset < 0 ? Math.max(-1, offset / lead) : positionAt(offset / stride)
      )
      position.current = value
      // Keep the finish and edition controls connected to the viewer until the first card arrives.
      const next = value < -0.21 ? -1 : Math.round(value)
      // Bring the first caption up from zero opacity as the layers open.
      // Rounding a negative position would replay it behind the hero.
      const distance = motion.matches
        ? 0
        : value < 0
          ? Math.max(-0.5, value * 1.6)
          : value - Math.round(value)
      backdrop.style.setProperty(
        "--arrival",
        String(motion.matches ? Number(value >= -0.7) : Math.min(1, value + 1))
      )
      backdrop.style.setProperty("--drift", String(distance))
      if (value <= 0 || previous <= 0) {
        backdrop.style.setProperty(
          "--hero-scroll",
          Math.round(Math.min(lead, window.scrollY)) + "px"
        )
        backdrop.style.setProperty(
          "--explore-visibility",
          value < -0.6 ? "visible" : "hidden"
        )
      }
      backdrop.style.setProperty(
        "--lift",
        String(Math.sin(2 * Math.PI * distance))
      )
      backdrop.style.setProperty(
        "--clarity",
        String(Math.cos(distance * Math.PI))
      )
      backdrop.style.setProperty(
        "--progress",
        String((Math.max(0, value) + 1) / tour.length)
      )
      // "A day with X" brings in one group per stretch of the long Layers
      // scroll, before the circuit close-up takes over.
      const group = dayAt(value)
      if (group !== shown) {
        shown = group
        setDay(group)
      }
      if (next !== previous) {
        if (next >= 0 && previous < 0) setCloseup("hero")
        previous = next
        setStop(next)
      }
      viewer.current?.scroll(value)
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(read)
    }
    function resize() {
      metrics = measure(root)
      queue()
    }
    const size = new ResizeObserver(resize)
    size.observe(root)
    const observer = new IntersectionObserver(
      (entries) => setVisible(!!entries.at(-1)?.isIntersecting),
      { threshold: 0.17 }
    )
    observer.observe(panel)
    motion.addEventListener("change", queue)
    window.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", resize)
    read()
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      observer.disconnect()
      motion.removeEventListener("change", queue)
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", resize)
    }
  }, [])

  // Jump directly between pinned cards, avoiding a flash of every card in between.
  // The camera still eases from the current pose to the requested detail.
  function go(index: number) {
    const root = track.current
    if (!root || !tour[index]) return
    const { pin, stride } = measure(root)
    const distance =
      root.getBoundingClientRect().top - pin + travelTo(index) * stride
    const entering = index === 0 && distance > 0 && stop < 0
    window.scrollTo({
      top: window.scrollY + distance,
      behavior:
        entering && !matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "smooth"
          : "instant",
    })
  }
  function choose(chapter: number, step = 0, concept = 0) {
    go(
      tour.findIndex(
        (item) =>
          item.chapter === chapter &&
          item.step === step &&
          item.concept === concept
      )
    )
  }
  return {
    closeup,
    setCloseup,
    track,
    viewer,
    position,
    onProgress,
    stop,
    day,
    visible,
    go,
    choose,
  }
}

// The band turns to each group in step with the card (see dayShot).
function dayAt(value: number) {
  return dayStops.filter((edge) => value >= edge).length
}
