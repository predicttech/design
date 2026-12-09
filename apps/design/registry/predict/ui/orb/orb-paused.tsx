"use client"

import * as React from "react"
import { Button } from "@workspace/ui/components/button"
import { Orb } from "@workspace/ui/predict/orb"

export function OrbPaused() {
  const [paused, setPaused] = React.useState(true)

  return (
    <div className="mx-auto flex w-full max-w-[360px] flex-col items-center gap-4">
      <div className="aspect-square w-full">
        <Orb paused={paused} intro={false} />
      </div>
      <Button variant="outline" size="sm" onClick={() => setPaused((p) => !p)}>
        {paused ? "Play" : "Pause"}
      </Button>
    </div>
  )
}
