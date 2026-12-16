"use client"

import { BODY_REGION_LABELS, BodyPart, type BodyRegion } from "@workspace/ui/predict/body-map"

const REGIONS: BodyRegion[] = ["shoulder", "elbow_wrist_hand", "hip", "knee", "ankle_foot"]

export function BodyPartGallery() {
  return (
    <div className="grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3">
      {REGIONS.map((region) => (
        <figure key={region} className="flex flex-col items-center gap-1 rounded-xl border p-2">
          <BodyPart region={region} controls={false} credit={false} />
          <figcaption className="text-xs text-muted-foreground">
            {BODY_REGION_LABELS[region]}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
