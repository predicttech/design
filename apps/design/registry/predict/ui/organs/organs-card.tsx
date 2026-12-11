"use client"

import { Liver } from "@workspace/ui/predict/organs/liver"

export function OrgansCard() {
  return (
    <div className="grid w-full max-w-[640px] overflow-hidden rounded-3xl border sm:grid-cols-2">
      <Liver
        controls={false}
        className="h-72 rounded-none border-0 sm:h-full"
      />
      <div className="flex flex-col justify-center gap-2 p-6">
        <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Liver health
        </span>
        <p className="text-4xl font-semibold text-foreground tabular-nums">ALT 24</p>
        <p className="text-sm text-muted-foreground">
          U/L · within range. Your liver enzymes are steady since your last test.
        </p>
      </div>
    </div>
  )
}
