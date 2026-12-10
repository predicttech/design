"use client"

import { MotionGradient } from "@workspace/ui/predict/motion-gradient"

const VARIANTS = [
  { label: "Calm", speed: 0.4, blur: 80 },
  { label: "Default", speed: 1, blur: 64 },
  { label: "Lively", speed: 3, blur: 40 },
]

export function MotionGradientSpeed() {
  return (
    <div className="grid w-full max-w-[560px] grid-cols-3 gap-4">
      {VARIANTS.map((v) => (
        <div key={v.label} className="flex flex-col items-center gap-2">
          <MotionGradient
            speed={v.speed}
            blur={v.blur}
            className="aspect-square w-full rounded-2xl"
          />
          <span className="text-xs text-muted-foreground">{v.label}</span>
        </div>
      ))}
    </div>
  )
}
