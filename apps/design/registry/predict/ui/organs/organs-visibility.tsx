"use client"

import { useState } from "react"

import { Lungs, lungsModel } from "@workspace/ui/predict/organs/lungs"

const GROUPS = [...new Set(lungsModel.structures.map((s) => s.group))]

export function OrgansVisibility() {
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const visibility = Object.fromEntries(
    lungsModel.structures.map((s) => [s.id, !hidden.has(s.group)])
  )

  return (
    <div className="flex w-full max-w-[640px] flex-col gap-4">
      <fieldset className="flex flex-wrap gap-x-5 gap-y-2">
        <legend className="sr-only">Show parts</legend>
        {GROUPS.map((group) => (
          <label key={group} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="accent-primary"
              checked={!hidden.has(group)}
              onChange={() =>
                setHidden((prev) => {
                  const next = new Set(prev)
                  if (next.has(group)) next.delete(group)
                  else next.add(group)
                  return next
                })
              }
            />
            {group}
          </label>
        ))}
      </fieldset>
      <Lungs visibility={visibility} />
    </div>
  )
}
