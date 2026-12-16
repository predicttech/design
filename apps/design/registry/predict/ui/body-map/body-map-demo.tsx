"use client"

import { useState } from "react"

import { cn } from "@workspace/ui/lib/utils"
import {
  BODY_REGION_LABELS,
  BodyMap,
  type BodyRegion,
} from "@workspace/ui/predict/body-map"

const REGIONS = Object.keys(BODY_REGION_LABELS) as BodyRegion[]

export function BodyMapDemo() {
  const [hovered, setHovered] = useState<BodyRegion | null>(null)
  const [selected, setSelected] = useState<BodyRegion | null>(null)

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6">
      <div className="grid gap-1 text-center">
        <p className="text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
          Body explorer
        </p>
        <h2 className="text-2xl font-medium tracking-tight">Where are we testing today?</h2>
      </div>
      <div role="group" aria-label="Regions" className="flex flex-wrap justify-center gap-2">
        {REGIONS.map((region) => (
          <button
            key={region}
            type="button"
            aria-pressed={region === selected}
            onMouseEnter={() => setHovered(region)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(region)}
            onBlur={() => setHovered(null)}
            onClick={() => setSelected(region)}
            className={cn(
              "h-9 rounded-full border px-4 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
              region === selected
                ? "border-foreground bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {BODY_REGION_LABELS[region]}
          </button>
        ))}
      </div>
      <BodyMap
        hovered={hovered}
        onHoverChange={setHovered}
        selected={selected}
        onSelect={setSelected}
      />
    </div>
  )
}
