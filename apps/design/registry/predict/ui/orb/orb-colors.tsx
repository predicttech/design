"use client"

import { PredictMark } from "@workspace/ui/predict/logo"
import { Orb } from "@workspace/ui/predict/orb"

export function OrbColors() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[360px]">
      <Orb hoverIntensity={1.5} />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-center">
        <PredictMark />
      </div>
    </div>
  )
}
