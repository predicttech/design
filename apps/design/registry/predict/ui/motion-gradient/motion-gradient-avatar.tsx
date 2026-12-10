"use client"

import { MotionGradient } from "@workspace/ui/predict/motion-gradient"

const SIZES = [
  { size: "size-10", blur: 8 },
  { size: "size-16", blur: 12 },
  { size: "size-24", blur: 20 },
  { size: "size-32", blur: 28 },
]

export function MotionGradientAvatar() {
  return (
    <div className="flex items-end gap-6">
      {SIZES.map((s) => (
        <MotionGradient
          key={s.size}
          blur={s.blur}
          speed={1.5}
          className={`${s.size} rounded-full`}
        />
      ))}
    </div>
  )
}
