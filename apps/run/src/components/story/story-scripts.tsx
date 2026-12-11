"use client"

import { useEffect } from "react"

/** GSAP, ScrollTrigger and the charts run first; the 3D stage module last. */
const CLASSIC = ["/story/gsap.min.js", "/story/ScrollTrigger.min.js", "/story/charts.js"]
const MODULE = "/story/stage.js"

function load(src: string, module = false) {
  return new Promise<void>((resolve, reject) => {
    const s = document.createElement("script")
    if (module) s.type = "module"
    s.src = src
    s.async = false
    s.onload = () => resolve()
    s.onerror = () => reject(new Error(`Could not load ${src}`))
    document.body.appendChild(s)
  })
}

/**
 * Starts the story's scripts once React has hydrated the markup, so they work
 * on the final DOM. They run once per page load: the story is not built for a
 * second start, and React's development double effect must not give it one.
 */
export function StoryScripts() {
  useEffect(() => {
    const w = window as Window & { __runStory?: boolean }
    if (w.__runStory) return
    w.__runStory = true
    ;(async () => {
      for (const src of CLASSIC) await load(src)
      await load(MODULE, true)
    })().catch((error) => console.error(error))
  }, [])
  return null
}
