"use client"

import { HumanVideo } from "@workspace/ui/predict/human-video"
import { MotionGradient } from "@workspace/ui/predict/motion-gradient"

export function HumanVideoGradient() {
  return (
    <MotionGradient
      scale={0.9}
      speed={0.6}
      className="flex w-full max-w-[360px] justify-center rounded-3xl border"
    >
      <HumanVideo className="w-full" />
    </MotionGradient>
  )
}
