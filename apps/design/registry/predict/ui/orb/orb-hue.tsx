"use client"

import { Orb } from "@workspace/ui/predict/orb"

const HUES = [0, 120, 220]

export function OrbHue() {
  return (
    <div className="mx-auto grid w-full max-w-[540px] grid-cols-3 gap-4">
      {HUES.map((hue) => (
        <div key={hue} className="flex flex-col items-center gap-2">
          <div className="aspect-square w-full">
            <Orb hue={hue} />
          </div>
          <span className="text-xs text-muted-foreground tabular-nums">
            hue {hue}°
          </span>
        </div>
      ))}
    </div>
  )
}
