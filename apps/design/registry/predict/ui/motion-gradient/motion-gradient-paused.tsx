"use client"

import { useState } from "react"

import { Button } from "@workspace/ui/components/button"
import { MotionGradient } from "@workspace/ui/predict/motion-gradient"

export function MotionGradientPaused() {
  const [paused, setPaused] = useState(false)
  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-4">
      <MotionGradient
        paused={paused}
        className="aspect-video w-full rounded-3xl"
      />
      <Button variant="outline" onClick={() => setPaused((p) => !p)}>
        {paused ? "Play" : "Pause"}
      </Button>
    </div>
  )
}
