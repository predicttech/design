"use client"

import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { pageStarts } from "@/src/lib/pagination"

// Keep every field mounted so changing pages never resets inputs or timers.
// Off-page items retain their natural width and height for measuring and print.
export function Paged({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  const content = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(0)
  const [count, setCount] = useState(1)
  useLayoutEffect(() => {
    const root = content.current!
    const container = root.parentElement!
    const pager = root.nextElementSibling!
    const measure = () => {
      if (!container.clientHeight) return
      const items = Array.from(root.children).filter(
        (item) => item.getClientRects().length
      )
      const gap = parseFloat(getComputedStyle(root).rowGap) || 0
      const starts = pageStarts(
        items.map((item) => ({
          height: item.getBoundingClientRect().height,
          heading: item.matches("h2,h3"),
        })),
        container.clientHeight,
        gap,
        pager.getBoundingClientRect().height + gap
      )
      const focused = items.findIndex((item) =>
        item.contains(document.activeElement)
      )
      const current =
        focused < 0
          ? Math.min(page, starts.length - 1)
          : starts.filter((i) => i <= focused).length - 1
      const start = starts[current] ?? 0
      const end = starts[current + 1] ?? items.length
      items.forEach((item, i) =>
        item.toggleAttribute("data-off-page", i < start || i >= end)
      )
      setCount(starts.length)
      setPage(current)
    }
    const resize = new ResizeObserver(measure)
    const observe = () => {
      resize.disconnect()
      resize.observe(container)
      for (const child of root.children) resize.observe(child)
      measure()
    }
    const changes = new MutationObserver(observe)
    changes.observe(root, { childList: true })
    observe()
    return () => {
      resize.disconnect()
      changes.disconnect()
    }
  }, [page, children])
  return (
    <div className="paged" role="region" aria-label={label}>
      <div className="page-items" ref={content}>
        {children}
      </div>
      <div className="page-controls" aria-hidden={count < 2}>
        <Button
          variant="ghost"
          aria-label={"Previous " + label}
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
        >
          <ChevronLeft />
          Previous
        </Button>
        <span aria-live="polite" className="text-xs text-subtle tabular-nums">
          {page + 1} / {count}
        </span>
        <Button
          variant="ghost"
          aria-label={"Next " + label}
          disabled={page + 1 >= count}
          onClick={() => setPage(page + 1)}
        >
          Next
          <ChevronRight />
        </Button>
      </div>
    </div>
  )
}
