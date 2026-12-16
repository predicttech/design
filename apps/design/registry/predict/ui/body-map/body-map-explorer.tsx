"use client"

import { useState } from "react"
import { ArrowLeftIcon } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  BODY_REGION_LABELS,
  BodyMap,
  BodyPart,
  type BodyRegion,
} from "@workspace/ui/predict/body-map"

export function BodyMapExplorer() {
  const [region, setRegion] = useState<BodyRegion | null>(null)

  if (!region) {
    return (
      <div className="flex w-full flex-col items-center gap-2">
        <p className="text-sm text-muted-foreground">Pick a region to see it with its band</p>
        <BodyMap onSelect={setRegion} />
      </div>
    )
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={() => setRegion(null)}>
          <ArrowLeftIcon data-icon="inline-start" aria-hidden="true" />
          Body map
        </Button>
        <p className="text-sm font-medium">{BODY_REGION_LABELS[region]}</p>
      </div>
      <BodyPart key={region} region={region} />
    </div>
  )
}
