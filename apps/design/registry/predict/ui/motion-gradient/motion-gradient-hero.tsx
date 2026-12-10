"use client"

import { MotionGradient } from "@workspace/ui/predict/motion-gradient"

export function MotionGradientHero() {
  return (
    <MotionGradient
      grain={0.35}
      className="flex aspect-video w-full max-w-[560px] flex-col items-start justify-end gap-2 rounded-3xl p-8"
    >
      <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
        Predict AI
      </span>
      <h3 className="text-2xl font-semibold text-foreground">
        Your body, explained.
      </h3>
    </MotionGradient>
  )
}
