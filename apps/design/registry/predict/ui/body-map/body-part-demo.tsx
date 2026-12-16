"use client"

import { useState } from "react"

import { cn } from "@workspace/ui/lib/utils"
import {
  BODY_REGION_LABELS,
  BodyPart,
  type BodyRegion,
} from "@workspace/ui/predict/body-map"

const REGIONS = Object.keys(BODY_REGION_LABELS) as BodyRegion[]

export function BodyPartDemo() {
  const [region, setRegion] = useState<BodyRegion>("knee")

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4">
      <div role="group" aria-label="Regions" className="flex flex-wrap justify-center gap-2">
        {REGIONS.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={r === region}
            onClick={() => setRegion(r)}
            className={cn(
              "h-9 rounded-full border px-4 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
              r === region
                ? "border-foreground bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {BODY_REGION_LABELS[r]}
          </button>
        ))}
      </div>
      <BodyPart key={region} region={region} />
    </div>
  )
}
