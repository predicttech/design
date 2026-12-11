"use client"

import { useRef } from "react"

import { Button } from "@workspace/ui/components/button"
import type { OrganViewerHandle } from "@workspace/ui/predict/organs/organ-viewer"
import { Brain, brainModel } from "@workspace/ui/predict/organs/brain"

export function OrgansControls() {
  const viewer = useRef<OrganViewerHandle>(null)

  return (
    <div className="flex w-full max-w-[640px] flex-col gap-4">
      <Brain ref={viewer} controls={false} />
      <div className="flex flex-wrap gap-2">
        {brainModel.views.map((v) => (
          <Button
            key={v.name}
            variant="outline"
            size="sm"
            onClick={() => viewer.current?.setView(v.name)}
          >
            {v.name}
          </Button>
        ))}
        <Button variant="outline" size="sm" onClick={() => viewer.current?.rotate(0.6)}>
          Rotate
        </Button>
        <Button variant="outline" size="sm" onClick={() => viewer.current?.reset()}>
          Reset
        </Button>
      </div>
    </div>
  )
}
