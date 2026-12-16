"use client"

import { BodyMap } from "@workspace/ui/predict/body-map"

export function BodyMapBands() {
  return (
    <BodyMap
      suggested={["knee", "hip"]}
      bands={["thigh", "calf"]}
      spin={false}
      labelFor={(region) =>
        region === "knee" || region === "hip" ? "Suggested from the profile" : "Not suggested"
      }
    />
  )
}
