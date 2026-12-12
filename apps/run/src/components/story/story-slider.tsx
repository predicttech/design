"use client"

import { useEffect, useRef, useState } from "react"

import { Slider } from "@workspace/ui/components/slider"
import { cn } from "@workspace/ui/lib/utils"

type StorySliderProps = {
  id?: string
  min: number
  max: number
  step?: number
  defaultValue: number
  "aria-label": string
  className?: string
}

/** The native value accessor; read in the browser only. */
const valueOf = () =>
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")

/**
 * The ui Slider, bridged to the story scripts. They read a native range input
 * (its value and its input event) and set its value when a minute button is
 * pressed, so a hidden input keeps that contract (it comes first, because
 * the scripts take the first input in a minute group): moving the Slider writes the
 * input and fires `input`, and a value the scripts write moves the Slider.
 */
export function StorySlider({
  id,
  min,
  max,
  step = 1,
  defaultValue,
  "aria-label": label,
  className,
}: StorySliderProps) {
  const input = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState(defaultValue)

  useEffect(() => {
    const el = input.current
    const native = valueOf()
    if (!el || !native?.get || !native.set) return
    const { get, set } = native
    Object.defineProperty(el, "value", {
      configurable: true,
      get() {
        return get.call(el)
      },
      set(v: string) {
        set.call(el, v)
        setValue(Number(get.call(el)))
      },
    })
    return () => {
      delete (el as { value?: unknown }).value
    }
  }, [])

  return (
    <span className={cn("inline-flex min-w-0 items-center", className)}>
      <input
        ref={input}
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        defaultValue={defaultValue}
        tabIndex={-1}
        aria-hidden
        className="sr-only"
      />
      <Slider
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onValueChange={(next) => {
          const v = Array.isArray(next) ? next[0]! : next
          setValue(v)
          const el = input.current
          const native = valueOf()
          if (!el || !native?.set) return
          native.set.call(el, String(v))
          el.dispatchEvent(new Event("input", { bubbles: true }))
        }}
      />
    </span>
  )
}
