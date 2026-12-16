"use client"

import { TaskFigure, getTaskMotion } from "@workspace/ui/predict/task-figure"

const TASKS = [
  "grip_mvc",
  "wb_sts5",
  "nr_finger_tapping",
  "sh_active_elevation_supine",
  "nr_arm_outstretched_hold",
  "tremor_rest_upper",
]

export function TaskFigureGallery() {
  return (
    <ul className="grid w-full max-w-[720px] grid-cols-2 gap-3 sm:grid-cols-3">
      {TASKS.map((id) => (
        <li key={id} className="flex flex-col gap-2">
          <TaskFigure task={id} controls={false} note={false} className="h-44" />
          <span className="text-xs text-muted-foreground">
            {getTaskMotion(id)?.name}
          </span>
        </li>
      ))}
    </ul>
  )
}
