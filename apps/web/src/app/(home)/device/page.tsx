"use client"

import Image from "next/image"
import { useCallback, useRef, useState, type CSSProperties } from "react"
import { useDeviceTour } from "@/src/components/device/use-device-tour"
import { travelTo } from "@/src/components/device/device-opening"
import Link from "next/link"
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Fingerprint,
  Footprints,
  ScanLine,
  Utensils,
} from "lucide-react"
import { DeviceViewer } from "@/src/components/device/scroll-device-3d"
import {
  ConceptCard,
  SharingPreview,
} from "@/src/components/device/feature-cards"
import { DayCard } from "@/src/components/device/day-card"
import {
  chapters,
  tour,
  finishes,
  serial,
  type Finish,
} from "@/src/components/device/device-story"
import styles from "@/src/components/device/device.module.css"
import { ClockFace } from "@/src/components/device/clock-face"
import { StatsSection } from "@/src/components/device/stats-section"
import { OutcomeSection } from "@/src/components/device/outcome-section"
import { CollaboratorsSection } from "@/src/components/device/collaborators-section"
import {
  ScrollRevealText,
  type RevealSegment,
} from "@/src/components/home/scroll-reveal-text"
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
} from "@workspace/ui/components/liquid-glass/glass-button-group"
import { GlassTabs } from "@workspace/ui/components/liquid-glass/glass-tabs"

const INTRO_MUTED = "text-muted-foreground"
const INTRO_UNDERLINE =
  "underline decoration-primary decoration-2 underline-offset-8"

// Module-level so the reveal effect isn't re-bound on every render.
const INTRO_SEGMENTS: RevealSegment[] = [
  { text: "Continuously talks to your ", className: INTRO_MUTED },
  { text: "NMS", className: INTRO_UNDERLINE },
  { text: ". All this time we have been a ", className: INTRO_MUTED },
  { text: "passive listener", className: INTRO_UNDERLINE },
  {
    text: ". This is the first time you will be able to talk to ",
    className: INTRO_MUTED,
  },
  { text: "muscle.", className: "text-primary" },
]

const TAGLINE_SEGMENTS: RevealSegment[] = [
  {
    text: "The only wearable which monitors your ",
    className: INTRO_MUTED,
  },
  { text: "muscle health", className: INTRO_UNDERLINE },
  { text: " and helps you recover & regulate your ", className: INTRO_MUTED },
  { text: "blood glucose.", className: "text-primary" },
]

const icons = [Cpu, Fingerprint, Footprints, Utensils]
const fitViews = [
  ["Flex the shell", "Slide to change the curve"],
  ["Woven centre", "Between the two pods"],
  ["Four arms", "View the skin side"],
]

export default function DevicePage() {
  const [finish, setFinish] = useState<Finish>("Graphite")
  const [paused, setPaused] = useState(false)
  const [number, setNumber] = useState(1)
  const {
    closeup,
    setCloseup,
    track,
    viewer,
    position,
    onProgress,
    stop,
    day,
    visible,
    go,
    choose,
  } = useDeviceTour()
  const [bend, setBend] = useState(0.8)
  const inside = stop >= 0
  const wrap = useRef<HTMLDivElement>(null)
  // The stats section ends the story: the pinned band and the clock face
  // settle into its dome as it scrolls in.
  const onDock = useCallback(
    (value: number) => {
      viewer.current?.dock(value)
      wrap.current?.toggleAttribute("data-docked", value > 0.5)
    },
    [viewer]
  )
  const index = Math.max(0, stop)
  const { chapter, step, concept, view } = tour[index]!
  const section = chapters[chapter]!
  const selected = section.steps[step]!
  const mode = inside ? view : closeup
  function setEdition(next: number) {
    setNumber(Math.min(100, Math.max(1, Math.round(next))))
    setCloseup("number")
  }
  const next = tour[index + 1]
  return (
    <div
      className={styles.page}
      style={{ "--tint": finishes[finish].tint } as CSSProperties}
    >
      <div
        ref={wrap}
        className={styles.storyWrap}
        data-inside={inside}
        data-chapter={chapter}
      >
        <div className={styles.field} aria-hidden>
          <div className={styles.waves}>
            <ClockFace />
          </div>
        </div>
        <div className={styles.grid}>
          <section className={styles.hero} aria-labelledby="device-heading">
            <div className={styles.opening}>
              <h1 id="device-heading">
                Stethoscope <em>for Muscles</em>
              </h1>
            </div>
            <ScrollRevealText
              as="p"
              text={TAGLINE_SEGMENTS}
              dimOpacity={0.15}
              className={`${styles.intro} ${styles.tagline} text-[28px] leading-[36px] font-light tracking-[-0.8px] md:text-[40px] md:leading-[48px]`}
            />
            <p className={styles.lead}>Muscle activity in motion.</p>
            <p className={styles.description}>
              A flexible band that pairs electrical signals from your muscles
              with the way you move.
            </p>
            <div className={styles.customize}>
              <div>
                <p>
                  Finish <span>{finish}</span>
                </p>
                <div
                  className={styles.swatches}
                  role="group"
                  aria-label="Band finish"
                >
                  {(Object.keys(finishes) as Finish[]).map((colour) => (
                    <button
                      key={colour}
                      aria-label={colour}
                      title={colour}
                      aria-pressed={finish === colour}
                      style={
                        { "--shell": finishes[colour].shell } as CSSProperties
                      }
                      onClick={() => setFinish(colour)}
                    >
                      {finish === colour && <Check size={15} />}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p>
                  <label htmlFor="edition">Edition</label> <span>of 100</span>
                </p>
                <GlassButtonGroup
                  material="clear"
                  aria-label="Edition"
                  className={styles.edition}
                >
                  <GlassButtonGroupItem
                    aria-label="Previous edition"
                    className="px-0"
                    onClick={() => setEdition(number === 1 ? 100 : number - 1)}
                  >
                    <ChevronLeft />
                  </GlassButtonGroupItem>
                  <select
                    id="edition"
                    value={number}
                    onChange={(event) => setEdition(Number(event.target.value))}
                  >
                    {Array.from({ length: 100 }, (_, i) => (
                      <option key={i} value={i + 1}>
                        {serial(i + 1)}
                      </option>
                    ))}
                  </select>
                  <GlassButtonGroupItem
                    aria-label="Next edition"
                    className="px-0"
                    onClick={() => setEdition(number === 100 ? 1 : number + 1)}
                  >
                    <ChevronRight />
                  </GlassButtonGroupItem>
                </GlassButtonGroup>
              </div>
            </div>
            <div className={styles.heroButtons}>
              <GlassButton asChild size="lg" icon={<ArrowUpRight />}>
                <Link href="/shop/predict-x">Shop Predict X</Link>
              </GlassButton>
            </div>
            <ScrollRevealText
              as="p"
              text={INTRO_SEGMENTS}
              dimOpacity={0.15}
              className={`${styles.intro} text-[28px] leading-[36px] font-light tracking-[-0.8px] md:text-[40px] md:leading-[48px]`}
            />
          </section>

          <div className={styles.stage}>
            <div className={styles.caption} aria-hidden>
              <span key={view}>{tour[index]!.titleCard}</span>
            </div>
            <DeviceViewer
              ref={viewer}
              model={{ view: mode, finish, number, bend, paused }}
              onHardware={(step) => choose(0, step)}
              onPauseChange={setPaused}
            />
            {!inside && mode !== "hero" && (
              <GlassButton
                size="sm"
                className={styles.back}
                icon={<ArrowLeft />}
                iconPosition="start"
                onClick={() => setCloseup("hero")}
              >
                Full band
              </GlassButton>
            )}
          </div>

          <section
            className={styles.track}
            style={{ "--stops": travelTo(tour.length - 1) } as CSSProperties}
            ref={track}
            id="features"
            aria-label="Explore the band"
          >
            <div className={styles.story}>
              <GlassTabs
                aria-label="Feature stories"
                className={styles.chapterTabs}
                value={String(chapter)}
                onValueChange={(value) => choose(Number(value))}
                options={chapters.map((item, index) => {
                  const Icon = icons[index]!
                  return {
                    value: String(index),
                    "aria-label": item.title,
                    icon: <Icon />,
                    label: ["Hardware", "Fit", "Muscles", "Glucose"][index],
                  }
                })}
              />
              <div className={styles.tourProgress} aria-hidden>
                <span>
                  <ArrowDown size={14} /> Scroll to explore
                </span>
                <div>
                  <i />
                </div>
                <span>
                  {String(index + 1).padStart(2, "0")} / {tour.length}
                </span>
              </div>
              <div className={styles.storyContent}>
                <div
                  className={styles.storyCopy}
                  key={"title-" + selected.view}
                  aria-live="polite"
                >
                  <h2>{selected.title}</h2>
                  <p>{selected.text}</p>
                </div>
                <div
                  className={styles.cardSlot}
                  key={
                    chapter === 0 && step < 3
                      ? "parts"
                      : chapter === 1
                        ? "fit"
                        : selected.view
                  }
                >
                  {selected.view === "sound" ? (
                    <ConceptCard
                      index={concept}
                      onChange={(i) => choose(chapter, step, i)}
                    />
                  ) : chapter === 0 ? (
                    <DayCard active={day} />
                  ) : chapter === 1 ? (
                    <div className={styles.card}>
                      <div className={styles.cardHead}>
                        <span>
                          <ScanLine />
                          {fitViews[step]![0]}
                        </span>
                        <small>{fitViews[step]![1]}</small>
                      </div>
                      <div className={styles.bend}>
                        <svg viewBox="0 0 300 70" aria-hidden>
                          {[0, 0.25, 0.5, 0.75, 1].map((k) => (
                            <path
                              key={k}
                              d={`M25 60 Q150 ${60 - 100 * k} 275 60`}
                              fill="none"
                              stroke="currentColor"
                              opacity=".19"
                              strokeDasharray="2 4"
                            />
                          ))}
                          <path
                            d={`M25 60 Q150 ${60 - 100 * bend} 275 60`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="4"
                            strokeLinecap="round"
                          />
                        </svg>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={Math.round(bend * 100)}
                          aria-label="Bend the shell"
                          onChange={(event) => {
                            setBend(event.target.valueAsNumber / 100)
                          }}
                        />
                        <div className={styles.scale}>
                          <span>Flat</span>
                          <span>Curved</span>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
              <div className={styles.storyNav}>
                <GlassButton
                  aria-label="Previous story step"
                  className="size-10 px-0"
                  onClick={() => go(index === 0 ? tour.length - 1 : index - 1)}
                >
                  <ArrowLeft />
                </GlassButton>
                <div>
                  {section.steps.map((item, i) => (
                    <button
                      key={item.view}
                      aria-label={item.label}
                      title={item.label}
                      aria-pressed={step === i}
                      onClick={() => choose(chapter, i)}
                    />
                  ))}
                </div>
                <GlassButton
                  className="ml-auto"
                  icon={<ArrowRight />}
                  onClick={() => go(next ? index + 1 : 0)}
                >
                  {next && next.chapter === chapter
                    ? next.label
                    : chapters[next?.chapter ?? 0]!.title}
                </GlassButton>
              </div>
            </div>
          </section>
          <StatsSection onDock={onDock} />
        </div>
      </div>
      <GlassButton
        asChild
        size="lg"
        material="tinted"
        className={`${styles.preorder} bg-primary text-primary-foreground`}
        icon={<ArrowUpRight />}
      >
        <Link href="/shop/predict-x">Pre-order</Link>
      </GlassButton>
      <OutcomeSection />
      <CollaboratorsSection />
      <section className={styles.more}>
        <details>
          <summary>
            About the Pioneer Edition
            <ChevronDown />
          </summary>
          <p>
            Preview one of 100 numbered bands in four finishes. The number shown
            here is a design preview.{" "}
            <Link href="/waitlist">Join the waitlist</Link> for availability.
          </p>
        </details>
        <details>
          <summary>
            Predict Intelligence membership
            <ChevronDown />
          </summary>
          <p>
            Explore nutrition and exercise in{" "}
            <Link href="/ecosystem">the Predict ecosystem</Link>. Choose what a
            family member could see in a sample weekly update. Nothing is sent.
          </p>
          <SharingPreview />
        </details>
        <details>
          <summary>
            How the examples work
            <ChevronDown />
          </summary>
          <p>
            Meal estimates are illustrative. The{" "}
            <a href="https://www.niddk.nih.gov/health-information/diabetes/overview/managing-diabetes/continuous-glucose-monitoring">
              CGM
            </a>{" "}
            curve uses a separate set of simulated readings. Changing the
            portions updates only the meal estimate. Glucose change is the
            difference between two readings. The animation illustrates{" "}
            <a href="https://pubmed.ncbi.nlm.nih.gov/23899560/">
              glucose uptake during muscle contraction
            </a>
            . It shows no measured effect of Predict X.
          </p>
          <p>
            Calf model adapted from Z-Anatomy by Gauthier Kervyn and Marcin
            Zielinski, based on BodyParts3D (DBCLS).{" "}
            <a href="/device/anatomy.txt">Credits and CC BY-SA 4.0 licence</a>.
          </p>
        </details>
      </section>
    </div>
  )
}
