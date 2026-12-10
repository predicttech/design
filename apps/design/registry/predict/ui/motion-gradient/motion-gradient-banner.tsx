"use client"

import { Button } from "@workspace/ui/components/button"
import { MotionGradient } from "@workspace/ui/predict/motion-gradient"

export function MotionGradientBanner() {
  return (
    <MotionGradient
      blur={40}
      scale={0.8}
      className="flex w-full max-w-[560px] items-center justify-between gap-4 rounded-2xl border px-5 py-4"
    >
      <div>
        <p className="font-medium text-foreground">Your weekly report is ready</p>
        <p className="text-sm text-muted-foreground">7 insights from your data</p>
      </div>
      <Button size="sm">Open</Button>
    </MotionGradient>
  )
}
