"use client"

import { useState } from "react"

import { cn } from "@workspace/ui/lib/utils"
import { Kidneys, kidneysModel } from "@workspace/ui/predict/organs/kidneys"

export function OrgansSelection() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = kidneysModel.structures.find((s) => s.id === selectedId)

  return (
    <div className="grid w-full max-w-[720px] gap-4 md:grid-cols-[1fr_220px]">
      <Kidneys selectedId={selectedId} onSelectionChange={setSelectedId} />
      <div className="flex flex-col gap-3">
        <ul className="flex flex-col gap-1">
          {kidneysModel.structures.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={s.id === selectedId}
                onClick={() => setSelectedId(s.id === selectedId ? null : s.id)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm",
                  s.id === selectedId
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                )}
              >
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                {s.label}
              </button>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          {selected?.description ?? "Click a structure on the model or in the list."}
        </p>
      </div>
    </div>
  )
}
