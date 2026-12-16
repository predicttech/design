"use client"

import * as React from "react"
import { InfoIcon, PauseIcon, PlayIcon } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/ui/components/popover"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"

import { mountFigure, type FigureHandle, type FigurePlaying } from "./renderer"
import { distinctViews, type FigureMotion, type FigureView } from "./rig"

export type {
  FigureBase,
  FigureKey,
  FigureMotion,
  FigureMotionSource,
  FigureProp,
  FigurePropType,
  FigureTremor,
  FigureView,
} from "./rig"
export {
  FIGURE_BASES,
  FIGURE_JOINTS,
  FIGURE_POINTS,
  FIGURE_PROPS,
  FIGURE_VIEWS,
  resolveMotions,
} from "./rig"
export type { FigurePlaying } from "./renderer"

export const FIGURE_VIEW_LABELS: Record<FigureView, string> = {
  front: "Front",
  side: "Side",
  three_quarter: "3/4",
  back: "Back",
  top: "Top",
  foot_end: "Feet end",
  head_end: "Head end",
}

export type TaskFigureViewerProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The motion to perform. Without one, the figure stands still. */
  motion?: FigureMotion
  /** Overrides the motion's own camera view. */
  view?: FigureView
  /** "auto" plays unless the reader prefers reduced motion, then on hover. */
  playing?: FigurePlaying
  /** Shows the caption of the current step. Defaults to true. */
  caption?: boolean
  /** Called when the step caption changes. */
  onCaptionChange?: (caption: string | undefined) => void
  /** Shows the view menu and the play button. Defaults to true. */
  controls?: boolean
  /** Called when a reader picks a view from the menu. */
  onViewChange?: (view: FigureView | undefined) => void
  /** Shows a button that opens the motion's note: what the animation simplifies. Defaults to true. */
  note?: boolean
  /** The accessible name of the figure. */
  label?: string
}

function ToolbarButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label={label} onClick={onClick} />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  )
}

export function TaskFigureViewer({
  motion,
  view: viewProp,
  playing = "auto",
  caption: showCaption = true,
  onCaptionChange,
  controls = true,
  onViewChange,
  note: showNote = true,
  label = "Figure performing a movement",
  className,
  ...props
}: TaskFigureViewerProps) {
  const host = React.useRef<HTMLDivElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const handle = React.useRef<FigureHandle | null>(null)
  const [unavailable, setUnavailable] = React.useState(false)
  const [caption, setCaption] = React.useState<string>()
  const [pickedView, setPickedView] = React.useState<FigureView>()
  const [paused, setPaused] = React.useState(false)
  const view = viewProp ?? pickedView
  const effectivePlaying: FigurePlaying = paused ? false : playing
  const latest = React.useRef({ onCaptionChange })
  React.useLayoutEffect(() => {
    latest.current = { onCaptionChange }
  })

  // The figure registers once; later prop changes go through update().
  const initial = React.useRef({ motion, view, playing: effectivePlaying })
  React.useEffect(() => {
    const element = canvas.current
    const container = host.current
    if (!element || !container) return
    handle.current = mountFigure(element, container, {
      ...initial.current,
      onCaption: (next) => {
        setCaption(next)
        latest.current.onCaptionChange?.(next)
      },
    })
    // WebGL is an external system; its failure is reported once.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!handle.current) setUnavailable(true)
    return () => {
      handle.current?.destroy()
      handle.current = null
    }
  }, [])

  React.useEffect(() => {
    handle.current?.update({ motion, view, playing: effectivePlaying })
  }, [motion, view, effectivePlaying])

  const views = React.useMemo(() => distinctViews(motion?.base), [motion?.base])

  return (
    <div
      data-slot="task-figure"
      {...props}
      ref={host}
      className={cn(
        "relative h-72 w-full overflow-hidden rounded-xl border bg-muted/30 text-sm text-foreground",
        className
      )}
    >
      <canvas ref={canvas} role="img" aria-label={label} className="block size-full" />
      {unavailable && (
        <p className="absolute inset-0 grid place-items-center p-6 text-center text-xs text-muted-foreground">
          3D preview unavailable in this browser
        </p>
      )}
      {controls && !unavailable && (
        <TooltipProvider>
          <div
            role="toolbar"
            aria-label="Figure controls"
            className="absolute top-2 right-2 flex items-center gap-0.5 rounded-lg border bg-background/90 p-1 shadow-sm backdrop-blur"
          >
            <select
              aria-label="Camera view"
              value={view ?? ""}
              onChange={(event) => {
                const next = (event.target.value || undefined) as FigureView | undefined
                setPickedView(next)
                onViewChange?.(next)
              }}
              className="h-8 rounded-md bg-transparent px-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">Default view</option>
              {views.map((option) => (
                <option key={option} value={option}>
                  {FIGURE_VIEW_LABELS[option]}
                </option>
              ))}
            </select>
            <ToolbarButton
              label={paused ? "Play" : "Pause"}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? <PlayIcon aria-hidden="true" /> : <PauseIcon aria-hidden="true" />}
            </ToolbarButton>
          </div>
        </TooltipProvider>
      )}
      {showCaption && caption && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-1/2 max-w-[calc(100%-5rem)] -translate-x-1/2 truncate rounded-full border bg-background/80 px-2.5 py-0.5 text-xs text-muted-foreground backdrop-blur"
        >
          {caption}
        </span>
      )}
      {showNote && motion?.note && (
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="About this animation"
                className="absolute right-2 bottom-2 text-muted-foreground"
              />
            }
          >
            <InfoIcon aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent side="top" align="end" className="w-64 text-xs">
            {motion.note}
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}
