"use client"

import data from "./task-figure/motions.json"
import { resolveMotions, type FigureMotion, type FigureMotionSource } from "./task-figure/rig"
import {
  TaskFigureViewer,
  type TaskFigureViewerProps,
} from "./task-figure/task-figure-viewer"

export * from "./task-figure/task-figure-viewer"

/** The body region each motion belongs to, as the clinic groups tests. */
export const TASK_GROUPS = {
  upper: "Upper limb",
  hip_knee: "Hip and knee",
  ankle_whole: "Ankle and whole body",
  neuro: "Neurological",
} as const
export type TaskGroup = keyof typeof TASK_GROUPS

type Source = FigureMotionSource & { name: string; group: TaskGroup }

const sources = data as unknown as Record<string, Source>
const resolved = resolveMotions(sources)

export type TaskMotion = {
  id: string
  name: string
  group: TaskGroup
  motion: FigureMotion
}

/** Every clinical task the figure can perform, grouped by body region. */
export const TASK_MOTIONS: TaskMotion[] = Object.entries(sources)
  .filter(([id]) => resolved[id])
  .map(([id, source]) => ({
    id,
    name: source.name,
    group: source.group,
    motion: resolved[id]!,
  }))

const byId = new Map(TASK_MOTIONS.map((task) => [task.id, task]))

/** A task by id, such as "grip_mvc", or undefined. */
export function getTaskMotion(id: string) {
  return byId.get(id)
}

export type TaskFigureProps = Omit<TaskFigureViewerProps, "motion"> & {
  /** A task id from `TASK_MOTIONS`, such as "wb_sts5". */
  task: string
}

/** A figure performing a clinical task from the library, by id. */
export function TaskFigure({ task, label, ...props }: TaskFigureProps) {
  const entry = byId.get(task)
  return (
    <TaskFigureViewer
      motion={entry?.motion}
      label={
        label ??
        (entry
          ? `Figure performing ${entry.name}`
          : `Standing figure for ${task} (no motion yet)`)
      }
      {...props}
    />
  )
}
