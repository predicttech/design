"use client"

import { Orb } from "@workspace/ui/predict/orb"

export function OrbTilt() {
  return (
    <div className="mx-auto grid w-full max-w-[540px] grid-cols-2 gap-4">
      <div className="aspect-square w-full">
        <Orb tiltX={55} />
      </div>
      <div className="aspect-square w-full">
        <Orb tiltY={-45} />
      </div>
    </div>
  )
}
