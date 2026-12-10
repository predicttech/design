"use client"

import { useState } from "react"

import { Button } from "@workspace/ui/components/button"
import { HumanVideo } from "@workspace/ui/predict/human-video"

export function HumanVideoPaused() {
  const [paused, setPaused] = useState(false)
  return (
    <div className="flex flex-col items-center gap-4">
      <HumanVideo paused={paused} className="w-full max-w-[240px]" />
      <Button variant="outline" size="sm" onClick={() => setPaused((p) => !p)}>
        {paused ? "Play" : "Pause"}
      </Button>
    </div>
  )
}
