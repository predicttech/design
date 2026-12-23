"use client"

import * as React from "react"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion"
import { cn } from "cn"

import { PredictButton } from "./app/predict-button"
import { SurfaceCard } from "./app/surface-card"
import "./day-gauge/day-gauge.css"

export type DayGaugeDay = {
  /** Full weekday name, used for both the initial and the accessible label. */
  day: string
  date: string
  score: number
  entries: readonly { label: string; value: string }[]
}

export type DayGaugeProps = {
  /** Seven consecutive days in display order. */
  days: readonly DayGaugeDay[]
  defaultIndex?: number
  defaultOpen?: boolean
  onDayChange?: (day: DayGaugeDay, index: number) => void
  className?: string
}

const width = 402
const weekIndex = (position: number) => ((position % 7) + 7) % 7

// Wrap each item behind the clipped ends of the dial. The spring itself keeps
// travelling in the same direction when the user crosses the week boundary.
function useDistance(position: MotionValue<number>, index: number) {
  return useTransform(position, (value) => weekIndex(index - value + 3.5) - 3.5)
}

function DayMarker({
  day,
  index,
  position,
  selected,
  open,
  select,
  cardId,
}: {
  day: DayGaugeDay
  index: number
  position: MotionValue<number>
  selected: boolean
  open: boolean
  select: () => void
  cardId: string
}) {
  const distance = useDistance(position, index)
  const rotate = useTransform(
    distance,
    [-3.5, -3, -2, -1, 0, 1, 2, 3, 3.5],
    [-68, -55, -36, -18.4, 0, 19, 37.5, 55.5, 68]
  )
  const scale = useTransform(distance, [-1, 0, 1], [1, 1.5, 1])
  const y = useTransform(distance, [-1, 0, 1], [0, -5.75, 0])
  return (
    <motion.div
      className="pointer-events-none absolute inset-x-0 top-0 flex h-[287.25px] origin-bottom justify-center pt-[19.75px]"
      style={{ rotate }}
    >
      <motion.div className="pointer-events-auto size-8" style={{ scale, y }}>
        <PredictButton
          type="button"
          glass={false}
          size="icon"
          variant={selected ? "primary" : "ghost"}
          aria-label={day.day + ", " + day.date}
          aria-pressed={selected}
          aria-expanded={selected && open}
          aria-controls={cardId}
          tabIndex={selected ? 0 : -1}
          data-day={index}
          onClick={select}
          className={cn(
            "size-8 p-0 leading-none before:absolute before:-inset-2 before:rounded-full",
            selected
              ? "text-base ring-4 ring-lavender"
              : "border-border bg-background text-[10.5px]"
          )}
        >
          {day.day.slice(0, 1)}
        </PredictButton>
      </motion.div>
    </motion.div>
  )
}

function DayCard({
  day,
  index,
  position,
  selected,
  select,
}: {
  day: DayGaugeDay
  index: number
  position: MotionValue<number>
  selected: boolean
  select: () => void
}) {
  const distance = useDistance(position, index)
  const x = useTransform(distance, (value) => value * 286)
  const y = useTransform(distance, [-1, 0, 1], [77, 0, 77])
  const height = useTransform(distance, [-1, 0, 1], [296, 340, 296])
  return (
    <motion.div
      data-slot="day-card"
      aria-hidden={!selected}
      className="absolute top-0 left-[69px] w-[264px]"
      style={{ x, y, height }}
    >
      <SurfaceCard
        tone="glow"
        padding="lg"
        className="h-full items-center justify-between rounded-[32px] tracking-[-0.03em]"
      >
        <span className="shrink-0 text-sm leading-5 tracking-[-.045em] whitespace-nowrap">
          {day.day}, {day.date}
        </span>
        <div
          className="relative grid h-[204px] w-[158px] shrink-0 place-items-center text-brand"
          role="img"
          aria-label={`Day score ${day.score} out of 100`}
        >
          <div
            className="day-gauge-score absolute top-[19.5px] size-[168px]"
            aria-hidden="true"
          />
          <span className="absolute top-[86.5px] text-[36px] leading-5 tracking-[-.05em] dark:text-foreground">
            {day.score}
          </span>
          <span className="absolute top-[109.5px] text-xs leading-5 dark:text-foreground">
            /100
          </span>
        </div>
        <dl className="flex h-[52px] shrink-0 items-start justify-center gap-6">
          {day.entries.map(({ label, value }, i) => (
            <div key={i} className="max-w-[58px]">
              <dt className="text-xs leading-5">{label}</dt>
              <dd className="text-sm leading-4 font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        {!selected && (
          <button
            type="button"
            tabIndex={-1}
            className="absolute inset-0 cursor-pointer"
            aria-label={`Show ${day.day}`}
            onClick={select}
          />
        )}
      </SurfaceCard>
    </motion.div>
  )
}

export function DayGauge({
  days,
  defaultIndex = 3,
  defaultOpen = false,
  onDayChange,
  className,
}: DayGaugeProps) {
  const [target, setTarget] = React.useState(defaultIndex)
  const [open, setOpen] = React.useState(defaultOpen)
  const panelId = React.useId()
  const root = React.useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const position = useSpring(defaultIndex, {
    stiffness: 265,
    damping: 31,
    mass: 1,
  })
  const rotate = useTransform(
    position,
    (value) => (defaultIndex - value) * 16.875
  )
  const selected = weekIndex(target)
  const swiped = React.useRef(false)

  React.useLayoutEffect(() => {
    const box = root.current!
    const fit = () =>
      box.style.setProperty("--day-scale", String(box.clientWidth / width))
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  if (days.length !== 7 || !Number.isInteger(defaultIndex))
    throw new RangeError(
      "DayGauge requires seven days and an integer defaultIndex."
    )

  function select(index: number) {
    if (!swiped.current) move(weekIndex(index - selected + 3) - 3)
  }

  function move(steps: number, focus = false) {
    if (!steps) {
      setOpen((value) => !value)
      return
    }
    const next = target + steps
    const index = weekIndex(next)
    if (reduced) position.jump(next)
    else position.set(next)
    setTarget(next)
    setOpen(true)
    onDayChange?.(days[index]!, index)
    if (focus)
      root.current
        ?.querySelector<HTMLButtonElement>(`[data-day="${index}"]`)
        ?.focus({ preventScroll: true })
  }

  return (
    <motion.div
      ref={root}
      role="group"
      aria-label="Day picker"
      data-slot="day-gauge"
      data-open={open}
      className={cn(
        "relative w-full max-w-[402px] touch-pan-y overflow-clip select-none",
        className
      )}
      style={{ aspectRatio: open ? "402 / 502" : "402 / 350" }}
      onKeyDown={(event) => {
        swiped.current = false
        if (event.key === "Escape") setOpen(false)
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault()
          move(event.key === "ArrowLeft" ? -1 : 1, true)
        }
      }}
      onPointerDownCapture={() => {
        swiped.current = false
      }}
      onPanEnd={(_, info) => {
        if (
          Math.abs(info.offset.x) > 40 &&
          Math.abs(info.offset.x) > Math.abs(info.offset.y)
        ) {
          swiped.current = true
          move(info.offset.x < 0 ? 1 : -1)
        }
      }}
    >
      <div
        className="absolute top-[2px] left-0 h-[500px] w-[402px] origin-top-left"
        style={{ transform: "scale(var(--day-scale, 1))" }}
      >
        <div
          className="day-gauge-track pointer-events-none absolute"
          aria-hidden="true"
        >
          <motion.div
            className="day-gauge-ticks dark:bg-ring"
            style={{ rotate }}
          />
        </div>
        {days.map((day, index) => (
          <DayMarker
            key={index}
            day={day}
            index={index}
            position={position}
            selected={index === selected}
            open={open}
            select={() => select(index)}
            cardId={panelId}
          />
        ))}
        <div
          id={panelId}
          aria-live="polite"
          aria-atomic="true"
          className="absolute inset-x-0 top-[126px]"
        >
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                key="cards"
                initial={{ opacity: 0, y: reduced ? 0 : 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduced ? 0 : 22 }}
                transition={{ duration: reduced ? 0 : 0.3, ease: "easeOut" }}
              >
                {days.map((day, index) => (
                  <DayCard
                    key={index}
                    day={day}
                    index={index}
                    position={position}
                    selected={index === selected}
                    select={() => select(index)}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}
