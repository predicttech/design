"use client"

import { useState } from "react"

import {
  BODY_REGION_LABELS,
  BodyMap,
  type BodyCallout,
  type BodyRegion,
} from "@workspace/ui/predict/body-map"

const PROTOCOLS: Record<BodyRegion, number> = {
  shoulder: 6,
  elbow_wrist_hand: 9,
  hip: 7,
  knee: 11,
  ankle_foot: 8,
  whole_body: 14,
}

const SUGGESTED: BodyRegion[] = ["knee", "hip"]

const CALLOUTS: BodyCallout[] = (Object.keys(PROTOCOLS) as BodyRegion[]).map((region) => ({
  region,
  title: BODY_REGION_LABELS[region],
  sub: `${PROTOCOLS[region]} protocols`,
  suggested: SUGGESTED.includes(region),
}))

export function BodyMapCallouts() {
  const [selected, setSelected] = useState<BodyRegion | null>(null)

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <BodyMap
        callouts={CALLOUTS}
        suggested={SUGGESTED}
        selected={selected}
        onSelect={setSelected}
        labelFor={(region) => `${BODY_REGION_LABELS[region]} · ${PROTOCOLS[region]} protocols`}
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {selected ? `Picked: ${BODY_REGION_LABELS[selected]}` : "Pick a region or its label"}
      </p>
    </div>
  )
}
