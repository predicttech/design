"use client"

import { Orb } from "@workspace/ui/predict/orb"

export function OrbGlow() {
  return (
    <div className="mx-auto grid w-full max-w-[540px] grid-cols-3 gap-4">
      <div className="flex flex-col items-center gap-2">
        <div className="aspect-square w-full">
          <Orb glow={0.4} wobble={0} trail={0} />
        </div>
        <span className="text-xs text-muted-foreground">Calm</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <div className="aspect-square w-full">
          <Orb />
        </div>
        <span className="text-xs text-muted-foreground">Default</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <div className="aspect-square w-full">
          <Orb glow={2.5} wobble={3} bleed={2.5} speed={1.8} />
        </div>
        <span className="text-xs text-muted-foreground">Energetic</span>
      </div>
    </div>
  )
}
