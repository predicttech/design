"use client"

import Image from "next/image"
import { useEffect, useState, useRef, useId, useMemo } from "react"
import {
  Activity,
  ArrowRight,
  Camera,
  Check,
  ChevronRight,
  Cpu,
  Footprints,
  Layers,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ScanLine,
  Zap,
} from "lucide-react"
import {
  concepts,
  contraction,
  peakIndex,
  peakTime,
  readings,
  type View,
} from "./device-story"
import styles from "./device.module.css"
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"
import { GlassTabs } from "@workspace/ui/components/liquid-glass/glass-tabs"
import motion from "./feature-cards.module.css"

export function MealCard({
  count,
  change,
  saved,
  save,
}: {
  count: number
  change: (value: number) => void
  saved: boolean
  save: () => void
}) {
  return (
    <div className={`${styles.card} ${motion.mealCard}`}>
      <div className={styles.cardHead}>
        <span>
          <Camera />
          Lunch
        </span>
        <small>12:30 pm · Example</small>
      </div>
      <div className={styles.meal}>
        <Image
          unoptimized
          src="/device/lunch.webp"
          width="720"
          height="480"
          alt="Golden dal, folded rotis and curd"
        />
        <div>
          <p>
            Dal <span>1 bowl</span>
          </p>
          <p>
            Roti{" "}
            <span className={styles.stepper}>
              <button
                disabled={count === 1}
                onClick={() => change(count - 1)}
                aria-label="Remove one roti"
              >
                <Minus />
              </button>
              {count}
              <button
                disabled={count === 5}
                onClick={() => change(count + 1)}
                aria-label="Add one roti"
              >
                <Plus />
              </button>
            </span>
          </p>
          <p>
            Curd <span>1 cup</span>
          </p>
        </div>
      </div>
      <div className={styles.cardFoot}>
        <strong aria-live="polite">
          <span key={count} className={motion.total}>
            {180 + count * 120 + 100}
          </span>{" "}
          <small>kcal est.</small>
        </strong>
        <button className={styles.action} onClick={save}>
          {saved ? (
            <>
              <Check /> View log
            </>
          ) : (
            <>
              Log meal <ArrowRight />
            </>
          )}
        </button>
      </div>
    </div>
  )
}

// Keep the simulated samples and playhead on the same piecewise-linear curve.
const glucoseY = (v: number) => 80 - (v - readings[0]!) * 1.24
const glucosePoints = readings.map(
  (v, i) => `${8 + (352 * i) / (readings.length - 1)} ${glucoseY(v)}`
)
const glucosePath = "M" + glucosePoints.join("L")
const samples = glucosePoints.map((point) => `M${point}h0`).join(" ")

function GlucoseTrace({ progress, view }: { progress: number; view: View }) {
  const id = useId()
  const down = view === "uptake"
  const fraction = down
    ? peakTime + progress * (1 - peakTime)
    : progress * peakTime
  const position = fraction * (readings.length - 1)
  const index = Math.min(readings.length - 2, Math.floor(position))
  const reading =
    readings[index]! +
    (readings[index + 1]! - readings[index]!) * (position - index)
  const value = Math.round(reading)
  const base = down ? readings[peakIndex]! : readings[0]!
  const x = 8 + 352 * fraction
  const y = glucoseY(reading)
  return (
    <>
      <div className={styles.cardHead}>
        <span>
          <Activity />
          Simulated CGM
        </span>
        <small>{Math.round(fraction * 120)} min after lunch</small>
      </div>
      <div className={styles.metric}>
        <strong>
          {value} <small>mg/dL</small>
        </strong>
        <span>
          {down ? "Fall from peak" : "Rise since lunch"} <br />{" "}
          {down ? base + " − " + value : value + " − " + base} ={" "}
          {Math.abs(base - value)} mg/dL
        </span>
      </div>
      <div className={`${styles.trace} ${motion.plot}`}>
        <svg
          preserveAspectRatio="none"
          viewBox="0 0 368 98"
          role="img"
          aria-label="Example glucose rises from 96 at lunch to 148 at 45 minutes, then falls to 101 at two hours. All in milligrams per decilitre."
        >
          <defs>
            <clipPath id={id}>
              <rect width={x} height="98" />
            </clipPath>
            <linearGradient id={id + "fill"} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".26" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M8 15H360 M8 47H360 M8 80H360"
            stroke="currentColor"
            opacity=".18"
            strokeDasharray="2 4"
          />
          <path
            d={glucosePath}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            opacity=".32"
          />
          <path
            d={samples}
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            opacity=".38"
          />
          <g clipPath={"url(#" + id + ")"}>
            <path d={glucosePath + " V97 H8Z"} fill={"url(#" + id + "fill)"} />
            <path
              d={glucosePath}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d={samples}
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
          <path
            d={`M${x} ${y}V93`}
            stroke="currentColor"
            opacity=".5"
            strokeDasharray="3 3"
          />
        </svg>
        <i
          aria-hidden
          className={motion.cursor}
          style={{ left: (x / 368) * 100 + "%", top: (y / 98) * 100 + "%" }}
        />
      </div>
      <div className={styles.scale}>
        <span>Lunch</span>
        <span>1 hour</span>
        <span>2 hours</span>
      </div>
    </>
  )
}

function SignalTrace({ progress, view }: { progress: number; view: View }) {
  const id = useId()
  const signal = view === "signal"
  const power = contraction(view, progress)
  const wave = useMemo(
    () =>
      Array.from({ length: 260 }, (_, i) => {
        const t = i / 259
        const strength = 2 + 38 * contraction(view, t)
        return (
          (i ? "L" : "M") +
          (t * 360).toFixed(2) +
          " " +
          (50 + strength * Math.sin(i * 17) * Math.cos(i * 2.12)).toFixed(1)
        )
      }).join(" "),
    [view]
  )
  return (
    <>
      <div className={styles.cardHead}>
        <span>
          <Activity />
          Muscle activity
        </span>
        <small>Simulated EMG</small>
      </div>
      <div className={styles.metric}>
        <strong>{power > 0.23 ? "Contracting" : "At rest"}</strong>
        <Zap
          size={22}
          fill="currentColor"
          style={{ opacity: 0.18 + 0.82 * power }}
        />
      </div>
      <svg
        className={`${styles.trace} ${motion.wave}`}
        preserveAspectRatio="none"
        viewBox="0 0 360 100"
        aria-hidden
      >
        <defs>
          <clipPath id={id}>
            <rect width={progress * 360} height="100" />
          </clipPath>
          <linearGradient id={id + "trail"}>
            <stop stopColor="currentColor" stopOpacity="0" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".13" />
          </linearGradient>
        </defs>
        <path
          d="M0 12H360 M0 50H360 M0 88H360"
          stroke="currentColor"
          strokeDasharray="2 4"
          opacity=".15"
        />
        <g clipPath={"url(#" + id + ")"}>
          <rect
            x={progress * 360 - 42}
            width="42"
            height="100"
            fill={"url(#" + id + "trail)"}
          />
        </g>
        <path
          d={wave}
          stroke="currentColor"
          opacity=".2"
          fill="none"
          strokeWidth="1.5"
        />
        <path
          d={wave}
          stroke="currentColor"
          clipPath={"url(#" + id + ")"}
          fill="none"
          strokeWidth="1.5"
        />
        <path
          d={"M" + progress * 360 + " 0v100"}
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
      {!signal && (
        <div className={styles.motionMeter}>
          <Footprints size={17} />
          Heel lift
          <span>
            <i style={{ transform: "scaleX(" + power + ")" }} />
          </span>
        </div>
      )}
    </>
  )
}

export function PlaybackCard({
  view,
  onProgress,
  active,
}: {
  view: View
  onProgress: (value: number) => void
  active: boolean
}) {
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const position = useRef(0)
  useEffect(() => {
    onProgress(progress)
  }, [progress, active, onProgress])
  const glucose = view === "glucose" || view === "uptake"
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const stop = () => setPlaying(false)
    motion.addEventListener("change", stop)
    if (
      active &&
      !motion.matches &&
      !document.hidden &&
      position.current === 0
    ) {
      setPlaying(true)
    }
    document.addEventListener("visibilitychange", stop)
    return () => {
      motion.removeEventListener("change", stop)
      document.removeEventListener("visibilitychange", stop)
    }
  }, [active])
  useEffect(() => {
    if (!playing || !active) return
    const duration = glucose ? 5200 : 3800
    const start = performance.now() - position.current * duration
    let frame = 0
    function advance(now: number) {
      const value = Math.min(1, Math.max(0, (now - start) / duration))
      if (value === 1 || value - position.current >= 1 / 180) {
        position.current = value
        setProgress(value)
      }
      if (value === 1) setPlaying(false)
      else frame = requestAnimationFrame(advance)
    }
    frame = requestAnimationFrame(advance)
    return () => cancelAnimationFrame(frame)
  }, [active, glucose, playing])
  function seek(value: number) {
    position.current = value
    setProgress(value)
  }
  return (
    <div className={`${styles.card} ${motion.playback}`}>
      {glucose ? (
        <GlucoseTrace view={view} progress={progress} />
      ) : (
        <SignalTrace view={view} progress={progress} />
      )}
      <div className={`${styles.playbar} ${motion.controls}`}>
        <button
          aria-label={playing ? "Pause" : progress === 1 ? "Replay" : "Play"}
          onClick={() => {
            if (progress === 1) seek(0)
            setPlaying(!playing)
          }}
        >
          {playing ? <Pause /> : progress === 1 ? <RotateCcw /> : <Play />}
        </button>
        <input
          type="range"
          aria-label={
            glucose ? "Explore simulated glucose" : "Explore muscle activity"
          }
          min={0}
          max={1000}
          value={Math.round(progress * 1000)}
          onChange={(e) => {
            setPlaying(false)
            seek(e.target.valueAsNumber / 1000)
          }}
        />
      </div>
    </div>
  )
}

const parts = [
  {
    name: "Sensor pods",
    icon: Layers,
    view: "layers",
    hint: "Protect the electronics",
  },
  {
    name: "Flexible boards",
    icon: Cpu,
    view: "board",
    hint: "Route the signals",
  },
  {
    name: "Electrodes",
    icon: ScanLine,
    view: "electrodes",
    hint: "Pick up muscle activity",
  },
  {
    name: "Inputs & cues",
    icon: Zap,
    view: "sound",
    hint: "Explore four hardware concepts",
  },
]

export function HardwareCard({
  view,
  select,
}: {
  view: View
  select: (step: number) => void
}) {
  return (
    <div className={`${styles.card} ${styles.parts} ${motion.parts}`}>
      {parts.map(({ name, icon: Icon, view: key, hint }, i) => (
        <button key={key} onClick={() => select(i)} aria-pressed={view === key}>
          <Icon />
          <span>
            {name}
            <small>{hint}</small>
          </span>
          <ChevronRight />
        </button>
      ))}
    </div>
  )
}

export function ConceptCard({
  index,
  onChange,
}: {
  index: number
  onChange: (index: number) => void
}) {
  const selected = concepts[index]!
  return (
    <div className={styles.card}>
      <GlassTabs
        aria-label="Hardware concepts"
        size="sm"
        className={styles.cardTabs}
        value={String(index)}
        onValueChange={(value) => onChange(Number(value))}
        options={concepts.map((item, i) => ({
          value: String(i),
          label: item.name,
        }))}
      />
      <div className={styles.concept} key={selected.view} aria-live="polite">
        <strong>{selected.title}</strong>
        <p>{selected.text}</p>
      </div>
    </div>
  )
}

export function SharingPreview() {
  const [included, setIncluded] = useState(["Rep timing"])
  return (
    <div className={styles.card}>
      <div className={styles.cardHead}>
        <span>
          <Footprints />
          Family update
        </span>
        <small>Example only</small>
      </div>
      <div className={styles.sharing}>
        {["Rep timing", "Rest intervals", "Lunch log"].map((item) => (
          <GlassButton
            key={item}
            size="sm"
            material={included.includes(item) ? "tinted" : "clear"}
            className={
              included.includes(item) ? "bg-primary text-primary-foreground" : ""
            }
            icon={included.includes(item) ? <Check /> : undefined}
            iconPosition="start"
            aria-pressed={included.includes(item)}
            onClick={() =>
              setIncluded((current) =>
                current.includes(item)
                  ? current.filter((x) => x !== item)
                  : [...current, item]
              )
            }
          >
            {item}
          </GlassButton>
        ))}
      </div>
      <div aria-live="polite" className={styles.concept}>
        <strong>
          {included.length ? "Weekly summary" : "No details selected"}
        </strong>
        {included.includes("Rep timing") && <p>Heel raises · 3 sets of 8</p>}
        {included.includes("Rest intervals") && (
          <p>Rest between sets · 1 minute</p>
        )}
        {included.includes("Lunch log") && <p>Lunch · dal, roti and curd</p>}
      </div>
    </div>
  )
}
