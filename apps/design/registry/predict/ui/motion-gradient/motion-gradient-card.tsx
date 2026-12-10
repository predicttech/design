"use client"

import { MotionGradient } from "@workspace/ui/predict/motion-gradient"

const CARDS = [
  { title: "Recovery", value: "86%", note: "Ready to train" },
  { title: "Bio age", value: "29", note: "4 years younger" },
]

export function MotionGradientCard() {
  return (
    <div className="grid w-full max-w-[560px] grid-cols-2 gap-4">
      {CARDS.map((card, i) => (
        <MotionGradient
          key={card.title}
          scale={1.3}
          speed={0.6 + i * 0.3}
          className="flex aspect-[4/5] flex-col justify-between rounded-2xl border p-5"
        >
          <span className="text-sm text-muted-foreground">{card.title}</span>
          <div>
            <p className="text-4xl font-semibold text-foreground tabular-nums">
              {card.value}
            </p>
            <p className="text-sm text-muted-foreground">{card.note}</p>
          </div>
        </MotionGradient>
      ))}
    </div>
  )
}
