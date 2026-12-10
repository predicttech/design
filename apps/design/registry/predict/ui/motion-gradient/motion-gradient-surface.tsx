"use client"

import { MotionGradient } from "@workspace/ui/predict/motion-gradient"

export function MotionGradientSurface() {
  return (
    <MotionGradient
      backgroundColor="var(--primary)"
      grain={0.3}
      className="flex aspect-video w-full max-w-[560px] flex-col items-center justify-center gap-2 rounded-3xl p-8 text-center"
    >
      <span className="text-xs font-medium tracking-widest text-primary-foreground/70 uppercase">
        Listening
      </span>
      <p className="text-2xl font-semibold text-primary-foreground">
        How did you sleep last night?
      </p>
    </MotionGradient>
  )
}
