"use client"

import { useState } from "react"

import { cn } from "@workspace/ui/lib/utils"
import {
  BAND_REGION,
  BODY_BAND_LABELS,
  BODY_PART_VIEWS,
  BodyPart,
  type BodyBand,
} from "@workspace/ui/predict/body-map"

const BANDS = Object.keys(BODY_BAND_LABELS) as BodyBand[]

export function BodyPartBand() {
  const [band, setBand] = useState<BodyBand>("thigh")
  const [side, setSide] = useState<"left" | "right">("right")
  const region = BAND_REGION[band]
  const view = BODY_PART_VIEWS[region].find((v) => v.band === band)!

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-2">
        <div role="group" aria-label="Band" className="flex flex-wrap gap-1">
          {BANDS.map((b) => (
            <button
              key={b}
              type="button"
              aria-pressed={b === band}
              onClick={() => setBand(b)}
              className={cn(
                "h-8 rounded-full border px-3 text-xs transition-colors",
                b === band
                  ? "border-primary bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {BODY_BAND_LABELS[b]}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Side" className="flex gap-1">
          {(["left", "right"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={s === side}
              onClick={() => setSide(s)}
              className={cn(
                "h-8 rounded-full border px-3 text-xs capitalize transition-colors",
                s === side
                  ? "border-foreground bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <BodyPart
        key={`${band}-${side}`}
        region={region}
        angle={view.angle}
        mirror={side === "left"}
        spin={false}
        controls={false}
      />
      <p className="text-sm text-muted-foreground">
        {side === "left" ? "Left" : "Right"} {BODY_BAND_LABELS[band].toLowerCase()} band,{" "}
        {view.label.split(", ")[1] ?? view.label.toLowerCase()} view
      </p>
    </div>
  )
}
