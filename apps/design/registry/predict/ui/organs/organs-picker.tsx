"use client"

import { useState } from "react"

import { cn } from "@workspace/ui/lib/utils"
import { ORGANS } from "@workspace/ui/predict/organs"

export function OrgansPicker() {
  const [id, setId] = useState("brain")
  const organ = ORGANS.find((o) => o.id === id) ?? ORGANS[0]!
  const { Component } = organ

  return (
    <div className="flex w-full max-w-[640px] flex-col gap-4">
      <div role="group" aria-label="Organ" className="flex flex-wrap gap-2">
        {ORGANS.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={o.id === id}
            onClick={() => setId(o.id)}
            className={cn(
              "h-8 rounded-full border px-3 text-xs transition-colors",
              o.id === id
                ? "border-primary bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {o.name}
          </button>
        ))}
      </div>
      <Component key={organ.id} />
    </div>
  )
}
