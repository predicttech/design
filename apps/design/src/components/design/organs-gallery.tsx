"use client"

import { useEffect, useRef, useState } from "react"

import { ORGANS } from "@workspace/ui/predict/organs"

/**
 * Every organ in a grid. Each viewer starts only when its card scrolls near
 * the screen, so the page doesn't download all twelve models at once.
 */
export function OrgansGallery() {
  return (
    <ul className="not-prose grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {ORGANS.map((organ) => (
        <OrganCard key={organ.id} id={organ.id} />
      ))}
    </ul>
  )
}

function OrganCard({ id }: { id: string }) {
  const organ = ORGANS.find((o) => o.id === id)!
  const { Component, model } = organ
  const ref = useRef<HTMLLIElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNear(true)
          observer.disconnect()
        }
      },
      { rootMargin: "200px" }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const groups = new Set(model.structures.map((s) => s.group)).size

  return (
    <li
      ref={ref}
      className="flex flex-col overflow-hidden rounded-2xl border bg-card"
    >
      {near ? (
        <Component controls={false} className="h-72 rounded-none border-0" />
      ) : (
        <div className="h-72 bg-muted/30" />
      )}
      <div className="flex items-baseline justify-between gap-2 border-t px-4 py-3">
        <span className="font-medium text-foreground">{organ.name}</span>
        <span className="text-xs text-muted-foreground">
          {model.structures.length} parts · {groups}{" "}
          {groups === 1 ? "group" : "groups"}
        </span>
      </div>
    </li>
  )
}
