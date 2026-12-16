"use client"

import { useState } from "react"

import { cn } from "@workspace/ui/lib/utils"
import {
  TASK_GROUPS,
  TASK_MOTIONS,
  TaskFigure,
  type TaskGroup,
} from "@workspace/ui/predict/task-figure"

export function TaskFigurePicker() {
  const [group, setGroup] = useState<TaskGroup>("upper")
  const tasks = TASK_MOTIONS.filter((task) => task.group === group)
  const [id, setId] = useState("grip_mvc")
  const task = tasks.find((t) => t.id === id) ?? tasks[0]!

  return (
    <div className="flex w-full max-w-[640px] flex-col gap-4">
      <div role="group" aria-label="Body region" className="flex flex-wrap gap-2">
        {(Object.keys(TASK_GROUPS) as TaskGroup[]).map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={g === group}
            onClick={() => setGroup(g)}
            className={cn(
              "h-8 rounded-full border px-3 text-xs transition-colors",
              g === group
                ? "border-primary bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {TASK_GROUPS[g]}
          </button>
        ))}
      </div>
      <select
        aria-label="Task"
        value={task.id}
        onChange={(event) => setId(event.target.value)}
        className="h-9 rounded-md border bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {tasks.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
      <TaskFigure key={task.id} task={task.id} className="h-96" />
    </div>
  )
}
