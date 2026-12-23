"use client"

import Image from "next/image"
import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react"
import { Plus, RotateCcw } from "lucide-react"
import { detailLabels, isAnatomy, type ModelState } from "./device-story"
import type { createDeviceScene } from "./device-scene"
import styles from "./device.module.css"
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"

type Controls = NonNullable<Awaited<ReturnType<typeof createDeviceScene>>>

export type ViewerControls = {
  seek: (value: number) => void
  scroll: (value: number) => void
  /** 0 in the story, 1 once the band rests in the stats section. */
  dock: (value: number) => void
}

export function DeviceViewer({
  ref,
  model,
  onHardware,
  onPauseChange,
}: {
  ref: Ref<ViewerControls>
  model: Omit<ModelState, "progress">
  onHardware: (step: 0 | 1) => void
  onPauseChange: (paused: boolean) => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const anchor = useRef<HTMLDivElement>(null)
  const position = useRef(-1)
  const docking = useRef(0)
  const controls = useRef<Controls | undefined>(undefined)
  const current = useRef({ ...model, progress: 0 })
  useImperativeHandle(
    ref,
    () => ({
      scroll(value) {
        position.current = value
        controls.current?.scroll(value)
      },
      seek(value) {
        current.current.progress = value
        controls.current?.setState(current.current)
      },
      dock(value) {
        docking.current = value
        controls.current?.dock(value)
      },
    }),
    []
  )
  const [status, setStatus] = useState<
    "loading" | "band" | "electronics" | "calf" | "fallback"
  >("loading")
  useEffect(() => {
    current.current = {
      ...model,
      progress:
        model.view === current.current.view ? current.current.progress : 0,
    }
    controls.current?.setState(current.current)
  }, [model])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const el = canvas.current!
    const pin = anchor.current!
    async function mount() {
      const context = el.getContext("webgl2", {
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      })
      if (!context) throw new Error("WebGL 2 unavailable")
      const { createDeviceScene } = await import("./device-scene")
      if (signal.aborted) return
      const scene = await createDeviceScene(
        el,
        context,
        current.current,
        setStatus,
        pin,
        signal
      )
      if (signal.aborted || !scene) return
      controls.current = scene
      scene.setState(current.current)
      scene.scroll(position.current)
      scene.dock(docking.current)
    }
    mount().catch(() => {
      if (!signal.aborted) setStatus("fallback")
    })
    return () => {
      controller.abort()
      controls.current = undefined
    }
  }, [])

  const anatomy = isAnatomy(model.view)
  const detail = detailLabels[model.view]
  const still = anatomy
    ? "calf"
    : detail || model.view === "print"
      ? model.view
      : "band-" + model.finish.toLowerCase()
  const ready = status !== "fallback" && status !== "loading"
  const waiting =
    status === "band" && (model.view === "layers" || model.view === "board")
  return (
    <div
      className={styles.viewer}
      data-anatomy={anatomy}
      data-view={model.view}
    >
      <div className={styles.shadow} />
      <canvas
        ref={canvas}
        aria-label={
          anatomy
            ? "3D calf anatomy. Use arrow keys to turn."
            : "Predict X in " + model.finish + ". Use arrow keys to turn."
        }
        tabIndex={ready ? 0 : -1}
        onKeyDown={(event) => {
          switch (event.key) {
            case "ArrowLeft":
              controls.current?.rotate(-0.32)
              break
            case "ArrowRight":
              controls.current?.rotate(0.32)
              break
            case "+":
            case "=":
              controls.current?.zoom(0.2)
              break
            case "-":
              controls.current?.zoom(-0.2)
              break
            case "Home":
              controls.current?.reset()
              break
            default:
              return
          }
          event.preventDefault()
        }}
        style={{ visibility: ready ? "visible" : "hidden" }}
      />
      {!ready && (
        <Image
          unoptimized
          width={1103}
          height={990}
          loading="eager"
          src={"/device/" + still + ".webp"}
          fetchPriority="high"
          className={styles.poster}
          alt={anatomy ? "Calf muscles" : "Predict X band"}
        />
      )}
      <div
        ref={anchor}
        className={styles.anchor}
        hidden={!ready || waiting || (!detail && model.view !== "hero")}
      >
        {detail ? (
          <span key={detail} className={styles.annotation} aria-hidden>
            {detail}
          </span>
        ) : (
          <button
            className={styles.pin}
            onClick={() => onHardware(0)}
            aria-label="Explore inside the sensor pods"
          >
            <Plus size={16} />
            <span>Inside the pods</span>
          </button>
        )}
      </div>
      {waiting && (
        <span className={styles.unavailable} role="status">
          Loading circuit boards…
        </span>
      )}
      {status === "electronics" && model.view === "board" && (
        <div className={styles.boardTools}>
          <GlassButton
            size="sm"
            icon={<RotateCcw />}
            iconPosition="start"
            onClick={() => {
              onHardware(1)
              onPauseChange(false)
              controls.current?.replayBoard()
            }}
          >
            Replay assembly
          </GlassButton>
        </div>
      )}
      {status === "fallback" && (
        <span className={styles.unavailable}>
          Still preview · 3D unavailable
          {still.startsWith("band-")
            ? " · Edition 001 shown"
            : still === "print"
              ? " · Cobalt 001 shown"
              : still === "layers"
                ? " · Graphite example"
                : detail && still !== "board"
                  ? " · Cobalt example"
                  : ""}
        </span>
      )}
      {anatomy && (
        <a
          className={styles.credit}
          href="/device/anatomy.txt"
          target="_blank"
          rel="noopener"
        >
          Z-Anatomy · CC BY-SA 4.0
        </a>
      )}
    </div>
  )
}
