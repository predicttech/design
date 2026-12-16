"use client"

import {
  TaskFigureViewer,
  type FigureMotion,
} from "@workspace/ui/predict/task-figure"

// A biceps curl: seated, a dumbbell in the right hand, three seconds a rep.
const curl: FigureMotion = {
  base: "sit",
  duration: 4,
  view: "three_quarter",
  props: [{ type: "chair" }, { type: "dumbbell", at: "hand_r" }],
  keys: [
    {
      t: 0,
      joints: { elbow_flex_r: 10, forearm_pron_r: -80, grip_r: 0.8 },
      caption: "Arm straight",
    },
    { t: 1.5, joints: { elbow_flex_r: 130 }, caption: "Curl up" },
    { t: 2.2, caption: "Hold" },
    { t: 3.6, joints: { elbow_flex_r: 10 }, caption: "Lower slowly" },
    { t: 4 },
  ],
  note: "One arm shown; do both.",
}

export function TaskFigureCustom() {
  return (
    <TaskFigureViewer
      motion={curl}
      label="Figure doing a biceps curl"
      className="h-96 w-full max-w-[560px]"
    />
  )
}
