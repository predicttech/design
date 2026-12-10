"use client"

import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type ComponentProps,
} from "react"

import { cn } from "@workspace/ui/lib/utils"

export type HumanVideoProps = Omit<
  ComponentProps<"div">,
  "children" | "ref"
> & {
  /** Video for light backgrounds: the figure on white. */
  lightSrc?: string
  /** Video for dark backgrounds: the figure on black. */
  darkSrc?: string
  /** Which video to play. `auto` follows the page theme. */
  theme?: "auto" | "light" | "dark"
  /**
   * Blends the video's white or black backdrop into whatever is behind it,
   * so the figure sits on any surface.
   */
  blend?: boolean
  /** Freezes the video on its current frame. */
  paused?: boolean
  /** Accessible description of the video. Leave empty if it is decoration. */
  label?: string
}

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "style", "data-theme"],
  })
  return () => observer.disconnect()
}

function getIsDark() {
  return document.documentElement.classList.contains("dark")
}

/**
 * The Predict human: a glowing figure that turns slowly. Plays the light or
 * dark version to match the theme.
 */
export function HumanVideo({
  lightSrc = "/app/human-white.mp4",
  darkSrc = "/app/human-black.mp4",
  theme = "auto",
  blend = true,
  paused = false,
  label,
  className,
  ...props
}: HumanVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  // null on the server, so no video loads until the theme is known.
  const pageIsDark = useSyncExternalStore<boolean | null>(
    subscribeTheme,
    getIsDark,
    () => null
  )
  const isDark = theme === "auto" ? pageIsDark : theme === "dark"
  const src = isDark === null ? undefined : isDark ? darkSrc : lightSrc

  useEffect(() => {
    const video = videoRef.current
    if (!video || !src) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false

    const update = () => {
      if (visible && !paused && !reduced.matches) {
        video.play().catch(() => {})
      } else {
        video.pause()
      }
    }

    // Only play while on screen.
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting
      update()
    })
    observer.observe(video)
    reduced.addEventListener("change", update)

    return () => {
      observer.disconnect()
      reduced.removeEventListener("change", update)
    }
  }, [src, paused])

  return (
    <div
      data-slot="human-video"
      className={cn("relative aspect-[9/16] overflow-hidden", className)}
      {...props}
    >
      <video
        ref={videoRef}
        key={src}
        src={src}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden={label ? undefined : true}
        aria-label={label}
        className={cn(
          "absolute inset-0 block size-full object-contain",
          blend && (isDark ? "mix-blend-screen" : "mix-blend-multiply")
        )}
      />
    </div>
  )
}
