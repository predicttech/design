"use client"

import { Orb } from "@workspace/ui/predict/orb"

export function OrbAssistant() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[360px]">
      <Orb hoverIntensity={1.5} />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-center">
        <p className="text-xs tracking-wide text-muted-foreground uppercase">
          Predict AI
        </p>
        <p className="text-xl font-medium text-foreground">Ask me anything</p>
      </div>
    </div>
  )
}
