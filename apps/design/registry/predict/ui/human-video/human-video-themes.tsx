"use client"

import { HumanVideo } from "@workspace/ui/predict/human-video"

export function HumanVideoThemes() {
  return (
    <div className="grid w-full max-w-[480px] grid-cols-2 gap-4">
      <div className="flex flex-col items-center gap-2">
        <HumanVideo
          theme="light"
          blend={false}
          className="w-full rounded-2xl border"
        />
        <span className="text-xs text-muted-foreground">Light · human-white</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <HumanVideo
          theme="dark"
          blend={false}
          className="w-full rounded-2xl border"
        />
        <span className="text-xs text-muted-foreground">Dark · human-black</span>
      </div>
    </div>
  )
}
