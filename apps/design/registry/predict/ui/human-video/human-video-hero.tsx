"use client"

import { HumanVideo } from "@workspace/ui/predict/human-video"

export function HumanVideoHero() {
  return (
    <div className="grid w-full max-w-[640px] grid-cols-[1fr_auto] items-center gap-6 rounded-3xl border p-6">
      <div className="flex flex-col gap-3">
        <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Digital twin
        </span>
        <h3 className="text-2xl font-semibold text-foreground">
          See your body the way your data does.
        </h3>
        <p className="text-sm text-muted-foreground">
          Sleep, recovery and glucose, mapped onto one living model of you.
        </p>
      </div>
      <HumanVideo
        label="A glowing human figure turning slowly"
        className="w-40 sm:w-48"
      />
    </div>
  )
}
