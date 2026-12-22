"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import PredictiveArcSignal from "@/src/components/originkit/ui/predictive-arc-03"
import {
  ScrollRevealText,
  type RevealSegment,
} from "@/src/components/home/scroll-reveal-text"

const INTRO_MUTED = "text-[#24363f]/48 dark:text-white/45"
const INTRO_UNDERLINE =
  "underline decoration-[#6b35d9] decoration-2 underline-offset-8"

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
  { text: "muscle.", className: "text-[#6b35d9]" },
]
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"
import { GlassTabs } from "@workspace/ui/components/liquid-glass/glass-tabs"
import { GlassBadge } from "@workspace/ui/components/liquid-glass/glass-badge"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"
import {
  ScrollDeviceOverlay,
  ShowcaseDevice3D,
  type DeviceColor,
} from "@/src/components/device/scroll-device-3d"

type EditionTab = "pioneer" | "hardware" | "membership"

const EDITION_DETAILS: Record<
  EditionTab,
  { title: string; subtitle: string }
> = {
  pioneer: {
    title: "Pioneer Edition · Batch of 100",
    subtitle:
      "Individually numbered 001–100 hardware, expected to ship Q3 2027 across US, UAE & India only.",
  },
  hardware: {
    title: "Non-invasive sENMG + FES Hardware",
    subtitle:
      "Sits on Joint with 8 days battery life, motion & temperature units, microphone, and haptic feedback.",
  },
  membership: {
    title: "Predict Intelligence Membership",
    subtitle:
      "Inbuilt AI companion, hyper-personalized protocols, glucose stabilization, and iOS / Android 6+ sync.",
  },
}

const SOLUTIONS = [
  {
    key: "joint",
    label: "Joint & Muscle",
    desc1:
      "Continuous neuromuscular telemetry monitors joint & muscle load in real time, predicting injury risk before strain occurs.",
    desc2:
      "Non-invasive sENMG pairs with motion & temperature units to surface asymmetry and fatigue numbers instantly.",
    metrics: [
      { label: "Risk of Injury", value: "12%", fill: 72 },
      { label: "Signal vs EMG", value: "21X", fill: 92 },
      { label: "Symmetry", value: "94%", fill: 88 },
      { label: "Recordings", value: "3,66,900+", fill: 84 },
      { label: "Battery Life", value: "8 Days", fill: 80 },
      { label: "Placement", value: "Joint", fill: 76 },
    ],
    videoImage: "/landing/joint.jpg",
    tags: ["Non-invasive sENMG", "Motion Units", "Temperature Sensor", "Injury Prediction"],
  },
  {
    key: "recovery",
    label: "Auto Recovery",
    desc1:
      "Context-aware auto recovery mode detects rising muscle stiffness and activates targeted functional electrical stimulation.",
    desc2:
      "Built-in haptic feedback guides movement pacing while acoustic listening tracks joint mechanics.",
    metrics: [
      { label: "Stiffness Trigger", value: "Auto", fill: 86 },
      { label: "Recovery Mode", value: "ON", fill: 95 },
      { label: "FES Channels", value: "Dual", fill: 78 },
      { label: "Haptic Cues", value: "Live", fill: 82 },
      { label: "Build Rating", value: "IP68", fill: 90 },
      { label: "R&D Roots", value: "2015", fill: 75 },
    ],
    videoImage: "/landing/auto.jpg",
    tags: ["FES Recovery", "Haptic Feedback", "Muscle Stiffness", "All-day Comfort"],
  },
  {
    key: "glucose",
    label: "Glucose Control",
    desc1:
      "The only wearable which monitors your muscle health and helps you recover & regulate your blood glucose.",
    desc2:
      "Targeted micro-contraction protocols activate skeletal muscle glucose uptake to smooth post-meal excursions.",
    metrics: [
      { label: "Peak Reduction", value: "-24%", fill: 76 },
      { label: "Mean Glucose", value: "92 mg/dL", fill: 88 },
      { label: "AI Companion", value: "Active", fill: 92 },
      { label: "Adults", value: "18+", fill: 70 },
      { label: "OS Support", value: "iOS/And 6+", fill: 85 },
      { label: "Batch Limit", value: "100", fill: 65 },
    ],
    videoImage: "/landing/glucose.jpg",
    tags: ["Glucose Stabilization", "Inbuilt AI", "Metabolic Health", "Telemetry"],
  },
  {
    key: "ergonomics",
    label: "Ergonomics",
    desc1:
      "Sits on Joint with all-day comfort & support. Built to last with an 8-day battery life for uninterrupted wear.",
    desc2:
      "Engineered since 2015 across 18 years of neuromuscular research with DRDO, IIT Delhi, Harvard, Stanford, NID, Apollo, IISc, and AIIMS.",
    metrics: [
      { label: "Battery Life", value: "8 Days", fill: 88 },
      { label: "Heritage", value: "18 Yrs", fill: 94 },
      { label: "Since", value: "2015", fill: 80 },
      { label: "Collaborators", value: "8 Labs", fill: 86 },
      { label: "Regions", value: "US/UAE/IN", fill: 78 },
      { label: "Shipping", value: "Q3 2027", fill: 72 },
    ],
    videoImage: "/landing/ergono.jpg",
    tags: ["Sits on Joint", "All-day Comfort", "Built to Last", "8 Days Battery"],
  },
] as const

const CAPABILITIES = [
  {
    title: "EMG",
    metric: "Muscle Activation",
    desc: "Non-invasive sENMG captures motor unit firing and neuromuscular fatigue with 21X better signal quality in movement vs research-grade EMG.",
    tag: "[ sENMG ]",
  },
  {
    title: "Motion",
    metric: "Range & Speed",
    desc: "High-frequency inertial kinematics track joint angle, velocity, and movement symmetry across every rep and stride.",
    tag: "[ KINEMATICS ]",
  },
  {
    title: "Microphone",
    metric: "Joint Sound",
    desc: "Proactive acoustic listening detects subtle joint crepitus and mechanical stress before discomfort appears.",
    tag: "[ ACOUSTIC ]",
  },
  {
    title: "Haptic",
    metric: "Movement guidance",
    desc: "Precision tactile feedback cues real-time form correction and recovery pacing directly on the limb.",
    tag: "[ HAPTICS ]",
  },
  {
    title: "Temperature",
    metric: "Pain & Inflammation",
    desc: "Continuous thermal sensing identifies localised tissue overload and early inflammatory markers.",
    tag: "[ THERMAL ]",
  },
  {
    title: "FES",
    metric: "Recovery & Glucose",
    desc: "Functional electronic stimulation accelerates muscle recovery and supports blood glucose regulation.",
    tag: "[ STIMULATION ]",
  },
] as const

const HOTSPOTS = [
  {
    id: "01",
    left: "28%",
    top: "34%",
    title: "Hyper-Personalized Nutrition & Exercise",
    body: "Live nutrition screen and gamification protocols adapt daily macros and training load to your sENMG recovery score.",
    level: "sync: active",
    bars: 3,
    image: "/landing/11.jpg",
  },
  {
    id: "02",
    left: "54%",
    top: "62%",
    title: "Family Integration & Continuum Care",
    body: "Share mobility, stiffness, and glucose stabilization trends seamlessly with family members and care teams.",
    level: "care: linked",
    bars: 2,
    image: "/landing/12.jpg",
  },
  {
    id: "03",
    left: "74%",
    top: "28%",
    title: "Predict Twin · 3D Cloud",
    body: "Interactive rotating digital twin with cloud effect modelling your neuromuscular system and biological muscle age.",
    level: "twin: 3D live",
    bars: 3,
    image: "/landing/13.jpg",
  },
]

const COLLABORATORS = [
  { name: "IIT Delhi", src: "/logos/iitd.jpg" },
  { name: "AIIMS", src: "/logos/aiims.jpg" },
  { name: "Indian Institute of Science", src: "/logos/iis.jpg" },
  { name: "Defence Institute of Advanced Technology", src: "/logos/deemed.jpg" },
  { name: "National Institute of Design", src: "/logos/td.jpg" },
  { name: "Stanford University", src: "/logos/su.jpg" },
  { name: "Harvard Business School Online", src: "/logos/hbso.jpg" },
  { name: "MIT Media Lab", src: "/logos/mit-media-lab.jpg" },
  { name: "Oxford Brookes University", src: "/logos/obu.jpg" },
  { name: "European Research Council", src: "/logos/erc.jpg" },
  { name: "American Academy of Pain Medicine", src: "/logos/aapm.jpg" },
  { name: "Nature", src: "/logos/nature.jpg" },
  { name: "Aging", src: "/logos/aging.jpg" },
  { name: "Geriatrics & Gerontology International", src: "/logos/ggi.jpg" },
  { name: "Wiley", src: "/logos/wiley.jpg" },
]

const DEVICE_NUMBERS = [1, 7, 14, 24, 42, 68, 88, 100]

export default function DevicePage() {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [color, setColor] = useState<DeviceColor>("Black")
  const [deviceNo, setDeviceNo] = useState<number>(1)
  const [editionTab, setEditionTab] = useState<EditionTab>("pioneer")
  const [solutionKey, setSolutionKey] = useState<string>(SOLUTIONS[0].key)
  const activeSolution =
    SOLUTIONS.find((sol) => sol.key === solutionKey) ?? SOLUTIONS[0]
  const [email, setEmail] = useState("")
  const [notified, setNotified] = useState(false)
  const [capKey, setCapKey] = useState<string>(CAPABILITIES[0].title)
  const [activeHotspot, setActiveHotspot] = useState<string>("01")
  const [hud, setHud] = useState({ frame: 0, deg: 17 })

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && resolvedTheme === "dark"

  const activeCapIdx = Math.max(
    0,
    CAPABILITIES.findIndex((c) => c.title === capKey)
  )
  const activeEdition = EDITION_DETAILS[editionTab]

  const handleNotify = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setNotified(true)
  }

  return (
    <main className="relative mx-auto w-full max-w-[1440px] px-4 md:px-[48px] overflow-x-clip bg-white text-[#24363f] dark:bg-black dark:text-[#e6edf2]">
      {/* Fixed Frame HUD (Riotters style) */}
      <div className="pointer-events-none fixed bottom-4 left-4 z-30 rounded-full bg-white/80 px-3.5 py-1.5 font-mono text-[12px] text-[#24363f] backdrop-blur-md dark:bg-black/70 dark:text-white">
        Frame: <span>{hud.frame}</span> · Rot: {hud.deg}°
      </div>

      {/* Fixed 3D FBX Scroll Overlay (drone-overlay-clip) */}
      <ScrollDeviceOverlay
        color={color}
        onFrameUpdate={(frame, deg) => setHud({ frame, deg })}
      />

      <section
        id="hero"
        className="relative flex h-[calc(100svh-112px)] min-h-[560px] flex-col justify-between overflow-hidden bg-white px-0 pb-8 pt-6 md:px-6 dark:bg-black"
      >
        {/* Predictive Arc Signal Background */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden [mask-image:linear-gradient(to_right,transparent_0%,black_12%,black_88%,transparent_100%)]">
          <PredictiveArcSignal
            background={isDark ? "#000000" : "#ffffff"}
            baseColor={isDark ? "#2b125e" : "#dcd3f2"}
            accentColor="#6b35d9"
            highlight={isDark ? "#ffffff" : "#24363f"}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              minWidth: 0,
              minHeight: 0,
            }}
          />
        </div>

        {/* Giant Background Wordmark behind 3D Device */}
        <div className="pointer-events-none relative z-[1] flex flex-1 items-center justify-center">
          <h1 className="font-display-predict font-bold select-none text-center text-[13vw] leading-none tracking-[-0.04em] uppercase">
            PREDICT X-100C
          </h1>
        </div>

        {/* Bottom 12-Col Hero Row */}
        <div className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <p className="max-w-[540px] text-[20px] leading-[28px] font-light tracking-[-0.4px] md:text-[24px] md:leading-[32px]">
              <span>
                The only wearable which monitors your muscle health and helps you recover &amp; regulate your blood glucose.{" "}
              </span>
              <span className="text-[#24363f]/64 dark:text-white/60">
                A limited first batch of 100, built for those ready to understand what drives their muscle at the source.
              </span>
            </p>
          </div>
          <div className="flex justify-start md:col-span-6 md:justify-end">
            <Button
              render={<a href="#intro-section" />}
              nativeButton={false}
              variant="outline"
              size="lg"
              className="border-[#24363f]/25 bg-white/65 px-7 text-[13px] font-medium text-[#24363f] backdrop-blur-sm dark:border-white/25 dark:bg-black/40 dark:text-white"
            >
              Scroll Down ↓
            </Button>
          </div>
        </div>
      </section>

      {/* SECTION 2: INTRO / A DAY WITH X (12-col border-y split) */}
      <section id="intro-section" className="relative bg-white px-0 md:px-6 dark:bg-black">
        <div className="grid grid-cols-1 border-y border-[#24363f]/24 lg:grid-cols-12 dark:border-white/20">
          <div className="relative z-10 flex flex-col gap-8 py-20 lg:col-span-6 lg:border-r lg:border-[#24363f]/24 lg:py-[240px] lg:pr-16 dark:lg:border-white/20">
            <p className="font-mono text-[12px] tracking-[1.2px] text-[#24363f]/64 uppercase dark:text-white/60">
              [ A DAY WITH X · TELEMETRY ]
            </p>
            <ScrollRevealText
              as="p"
              text={INTRO_SEGMENTS}
              dimOpacity={0.15}
              className="font-display-predict text-[36px] leading-[44px] font-light tracking-[-1.2px] md:text-[56px] md:leading-[64px]"
            />
          </div>
          <div className="hidden min-h-[420px] lg:col-span-6 lg:block" />
        </div>
      </section>

      {/* SECTION 3: GEAR / PRE-ORDER CONFIGURATOR */}
      <section id="gear" className="relative bg-white px-0 pt-12 md:px-6 dark:bg-black">
        <div className="flex flex-col items-end justify-between gap-6 pb-12 lg:flex-row lg:items-start lg:pb-20">
          <h2 className="font-display-predict order-last w-full text-[72px] leading-[72px] font-light tracking-[-4px] md:text-[140px] md:leading-[130px] lg:order-none lg:w-auto lg:text-[200px] lg:leading-[185px] lg:tracking-[-10px]">
            X-100C
          </h2>
          <div className="flex h-8 shrink-0 items-center justify-center rounded-full border border-[#24363f]/24 px-4 dark:border-white/24">
            <span className="font-mono text-[13px] text-[#24363f]/64 dark:text-white/64">
              3
            </span>
          </div>
        </div>

        <div className="relative z-10 flex flex-col gap-10 pb-20 lg:flex-row">
          <div className="flex items-start lg:flex-1">
            <div className="flex items-center gap-2">
              <div className="size-1.5 bg-[#24363f]/48 dark:bg-white/48" />
              <span className="font-mono text-[12px] tracking-[1.2px] text-[#24363f]/64 uppercase dark:text-white/64">
                PAYLOAD · BATCH OF 100
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:flex-1">
            <p className="text-[20px] leading-[30px] font-light md:text-[26px] md:leading-[36px]">
              Select your finish, reserve your numbered chassis (#001–#100), and lock in Pioneer Edition access for Q3 2027 across US, UAE &amp; India.
            </p>

            {/* Select Colour */}
            <div className="flex flex-col gap-2.5">
              <span className="font-mono text-[11px] tracking-[1.2px] text-[#24363f]/64 uppercase dark:text-white/64">
                Select Colour — {color}
              </span>
              <div className="flex flex-wrap gap-2.5">
                {(["Black", "Purple", "Grey"] as DeviceColor[]).map((c) => {
                  const selected = color === c
                  return (
                    <Button
                      key={c}
                      type="button"
                      variant={selected ? "default" : "outline"}
                      onClick={() => setColor(c)}
                      className={`h-10 gap-2 px-5 text-[12px] font-normal tracking-[1.08px] uppercase ${selected
                        ? "bg-[#24363f] text-white hover:bg-[#24363f]/90 dark:bg-white dark:text-[#111518]"
                        : "border-[#24363f]/25 text-[#24363f] dark:border-white/25 dark:text-white"
                        }`}
                    >
                      <span
                        className="size-3 rounded-full border border-black/20"
                        style={{
                          backgroundColor:
                            c === "Black"
                              ? "#18181b"
                              : c === "Purple"
                                ? "#6b35d9"
                                : "#92979d",
                        }}
                      />
                      {c}
                    </Button>
                  )
                })}
              </div>
            </div>

            {/* Select Your Device No */}
            <div className="flex flex-col gap-2.5">
              <span className="font-mono text-[11px] tracking-[1.2px] text-[#24363f]/64 uppercase dark:text-white/64">
                Select Your Device No (Show Image)
              </span>
              <div className="flex flex-wrap gap-2">
                {DEVICE_NUMBERS.map((num) => {
                  const active = deviceNo === num
                  return (
                    <Button
                      key={num}
                      type="button"
                      size="sm"
                      variant={active ? "default" : "outline"}
                      onClick={() => setDeviceNo(num)}
                      className={`px-3.5 text-[11px] font-normal ${active
                        ? "bg-[#6b35d9] text-white hover:bg-[#6b35d9]/90"
                        : "border-[#24363f]/25 text-[#24363f] dark:border-white/25 dark:text-white"
                        }`}
                    >
                      #{String(num).padStart(3, "0")}
                    </Button>
                  )
                })}
              </div>
              <div className="flex items-center gap-4 rounded-[12px] border border-[#24363f]/20 bg-[#dde5e9]/45 p-3.5 dark:border-white/15 dark:bg-white/5">
                <img
                  src="/device/device.png"
                  alt={`Predict X-100C #${String(deviceNo).padStart(3, "0")}`}
                  className="h-14 w-20 object-contain"
                />
                <div>
                  <p className="text-[14px] font-medium">
                    Edition #{String(deviceNo).padStart(3, "0")} / 100 · {color}
                  </p>
                  <p className="text-[12px] opacity-70">
                    US, UAE &amp; INDIA ONLY · Expected to Ship Q3 2027 · Adults 18+ · iOS &amp; Android 6+
                  </p>
                </div>
              </div>
            </div>

            {/* Email | Notify Me */}
            <form onSubmit={handleNotify} className="flex flex-col gap-2.5">
              {notified ? (
                <div className="flex items-center gap-2.5 rounded-full bg-[#6b35d9]/12 px-5 py-3 text-[13px] font-medium">
                  <img src="/figma-assets/d39e9.svg" alt="" className="size-4" />
                  <span>
                    Reserved notification for {email} (#{String(deviceNo).padStart(3, "0")}, {color})
                  </span>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="h-12 flex-1 rounded-full border-[#24363f]/25 bg-white px-5 text-[14px] dark:border-white/20 dark:bg-black/40"
                  />
                  <GlassButton
                    type="submit"
                    material="tinted"
                    size="lg"
                    className="h-12 shrink-0 rounded-full bg-[#24363f] px-7 text-[12px] font-normal tracking-[1.08px] text-white uppercase dark:bg-white dark:text-[#111518]"
                  >
                    Notify Me
                  </GlassButton>
                </div>
              )}
            </form>

            {/* Pioneer Edition | Hardware | Membership */}
            <div className="flex flex-col gap-3">
              <GlassTabs<EditionTab>
                aria-label="Edition details"
                value={editionTab}
                onValueChange={setEditionTab}
                size="sm"
                options={[
                  { value: "pioneer", label: "Pioneer Edition" },
                  { value: "hardware", label: "Hardware" },
                  { value: "membership", label: "Membership" },
                ]}
              />
              <div className="border-t border-[#24363f]/20 pt-3 dark:border-white/20">
                <p className="text-[14px] font-medium">{activeEdition.title}</p>
                <p className="mt-1 text-[13px] opacity-75">{activeEdition.subtitle}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 font-mono text-[11px] opacity-70 uppercase">
              <Link href="/about" className="hover:underline">Return Policy</Link>
              <span>|</span>
              <Link href="/about" className="hover:underline">Limited Warranty</Link>
              <span>|</span>
              <Link href="/about" className="hover:underline">Terms of Sales</Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: DRONE LOCK WITH SEMICIRCULAR DOME ARC & 3-COLUMN STATS */}
      <section
        id="drone-lock"
        className="relative bg-white px-0 lg:h-[220vh] lg:px-6 dark:bg-black"
      >
        <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-end">
          <div className="relative grid grid-cols-1 border-y border-[#24363f]/24 lg:grid-cols-12 dark:border-white/24">
            {/* Semicircular Dome Arc SVG (exact Riotters motif) */}
            <svg
              width="954"
              height="477"
              viewBox="0 0 954 477"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute bottom-full left-1/2 hidden h-auto w-[clamp(440px,46vw,840px)] -translate-x-1/2 lg:block"
            >
              <path
                d="M0.5 477 A 476.5 476.5 0 0 1 477 0.5"
                stroke="currentColor"
                strokeOpacity="0.24"
                strokeWidth="1"
              />
              <path
                d="M953.5 477 A 476.5 476.5 0 0 0 477 0.5"
                stroke="currentColor"
                strokeOpacity="0.24"
                strokeWidth="1"
              />
              <circle
                cx="477"
                cy="477"
                r="427"
                stroke="currentColor"
                strokeOpacity="0.24"
                strokeWidth="8"
                strokeDasharray="1 110.786"
              />
            </svg>

            {/* Center [ TECH ] Circle Badge */}
            <div className="pointer-events-none absolute left-1/2 top-0 hidden size-[96px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#24363f]/24 bg-white lg:flex dark:border-white/24 dark:bg-black">
              <span className="font-mono text-[11px] tracking-[1.2px] text-[#24363f]/70 uppercase dark:text-white/70">
                [ TECH ]
              </span>
            </div>

            <div className="flex flex-col items-center justify-center gap-2 py-10 lg:col-span-4 lg:h-56">
              <p className="font-display-predict text-[40px] leading-[48px] font-light tracking-[-1.6px] md:text-[52px] md:leading-[58px]">
                3,66,900+
              </p>
              <span className="font-mono text-[12px] text-[#24363f]/64 uppercase dark:text-white/64">
                [ MUSCLE RECORDINGS ]
              </span>
            </div>

            <div className="flex flex-col items-center justify-center gap-2 border-y border-[#24363f]/24 py-10 lg:col-span-4 lg:h-56 lg:border-x lg:border-y-0 dark:border-white/24">
              <p className="font-display-predict text-[40px] leading-[48px] font-light tracking-[-1.6px] md:text-[52px] md:leading-[58px]">
                18 years
              </p>
              <span className="font-mono text-[12px] text-[#24363f]/64 uppercase dark:text-white/64">
                [ R&amp;D · SINCE 2015 ]
              </span>
            </div>

            <div className="flex flex-col items-center justify-center gap-2 py-10 lg:col-span-4 lg:h-56">
              <p className="font-display-predict text-[40px] leading-[48px] font-light tracking-[-1.6px] text-[#6b35d9] md:text-[52px] md:leading-[58px]">
                21X
              </p>
              <span className="font-mono text-[12px] text-[#24363f]/64 uppercase dark:text-white/64">
                [ SIGNAL VS EMG ]
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: SOLUTIONS / OUTCOME (bg-white, oversized tabs + metric progress bars + visual) */}
      <section id="solutions" className="relative z-10 flex flex-col bg-white px-0 pb-20 pt-16 md:px-6 dark:bg-black">
        <div className="flex flex-col items-end justify-between gap-6 border-t border-[#24363f]/24 pt-12 pb-8 lg:flex-row lg:items-start lg:pb-16 dark:border-white/20">
          <h2 className="font-display-predict w-full text-xl font-light text-[#c7cccb] md:text-xl lg:text-5xl">
            Outcome
          </h2>
          <div className="flex h-8 shrink-0 items-center justify-center rounded-full border border-[#24363f]/24 px-4 dark:border-white/24">
            <span className="font-mono text-[13px] text-[#24363f]/64 dark:text-white/64">
              4
            </span>
          </div>
        </div>

        {/* Horizontal Tab Switcher */}
        <div className="w-full">
          {/* Phones: sideways scroll only, scrollbar hidden. Wider screens fit
              all four tabs, so no overflow at all (the glass lens can draw
              past the pill while it slides). */}
          <div className="overflow-x-auto overflow-y-hidden border-b border-[#24363f]/24 py-1 pb-4 [scrollbar-width:none] sm:overflow-visible dark:border-white/20 [&::-webkit-scrollbar]:hidden">
            <GlassTabs
              aria-label="Outcome"
              value={solutionKey}
              onValueChange={setSolutionKey}
              size="lg"
              options={SOLUTIONS.map((sol) => ({ value: sol.key, label: sol.label }))}
            />
          </div>

          {/* 12-Col Content + Visual */}
          <div
            key={activeSolution.key}
            className="grid grid-cols-1 gap-10 pt-10 lg:grid-cols-12"
          >
            <div className="flex flex-col justify-between gap-10 lg:col-span-5">
              <div className="flex flex-col gap-5 text-[20px] leading-[28px] font-light md:text-[24px] md:leading-[32px]">
                <p>{activeSolution.desc1}</p>
                <p className="opacity-75">{activeSolution.desc2}</p>
              </div>

              {/* Riotters-style 2-Col Metric Rows with Hairline Fill */}
              <div className="grid grid-cols-2">
                {activeSolution.metrics.map((m, i) => (
                  <div
                    key={m.label}
                    className={`relative flex h-[82px] flex-col justify-center border-t border-[#24363f]/24 px-3 ${i >= activeSolution.metrics.length - 2 ? "border-b" : ""
                      } dark:border-white/20`}
                  >
                    <span className="relative font-mono text-[11px] text-[#24363f]/64 uppercase dark:text-white/64">
                      {m.label}
                    </span>
                    <span className="relative font-display-predict text-[24px] font-light md:text-[30px]">
                      {m.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="relative h-[360px] w-full overflow-hidden rounded-[8px] md:h-[580px]">
                <img
                  src={activeSolution.videoImage}
                  alt={activeSolution.label}
                  className="size-full object-cover"
                />
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                {activeSolution.tags.map((tag) => (
                  <GlassBadge
                    key={tag}
                    className="bg-primary text-primary-foreground"
                  >
                    {tag}
                  </GlassBadge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: CAPABILITIES / SCIENCE (bg-white, 3-col sticky architectural selector) */}
      <section id="capabilities" className="relative z-10 border-t border-[#24363f]/24 bg-white px-0 py-16 md:px-6 dark:border-white/20 dark:bg-black">
        <div className="flex flex-col items-end justify-between gap-6 pb-10 lg:flex-row lg:items-start">
          <h2 className="font-display-predict w-full text-xl font-light text-[#c7cccb] md:text-xl lg:text-5xl">
            Science
          </h2>
          <div className="flex h-8 shrink-0 items-center justify-center rounded-full border border-[#24363f]/24 px-4 dark:border-white/24">
            <span className="font-mono text-[13px] text-[#24363f]/64 dark:text-white/64">
              5
            </span>
          </div>
        </div>

        <Tabs
          orientation="vertical"
          value={capKey}
          onValueChange={(val) => setCapKey(String(val))}
          className="relative overflow-hidden rounded-[28px] bg-[#f5f5f7] text-[#1d1d1f] lg:h-[760px] dark:bg-[#141416] dark:text-[#f5f5f7]"
        >
          <div className="relative z-10 flex h-full flex-col justify-between gap-6 p-4 sm:p-6 md:p-12 lg:flex-row lg:items-center lg:gap-8">
            {/* Left: Vertical Pill Tabs + Active Detail */}
            <div className="flex w-full flex-col gap-4 sm:gap-6 lg:max-w-[420px]">
              <TabsList className="w-full gap-1.5 rounded-[22px] border border-black/8 bg-white/75 p-1.5 backdrop-blur-xl sm:p-2 dark:border-white/10 dark:bg-white/6">
                {CAPABILITIES.map((cap) => (
                  <TabsTrigger
                    key={cap.title}
                    value={cap.title}
                    className="font-display-predict justify-between rounded-[14px] px-3 py-2 text-base font-normal text-[#1d1d1f]/65 data-active:bg-[#1d1d1f] data-active:text-white sm:px-4 sm:py-2.5 sm:text-lg md:text-xl dark:text-white/65 dark:data-active:bg-white dark:data-active:text-[#1d1d1f]"
                  >
                    <span>{cap.title}</span>
                    <span className="font-mono text-[10px] tracking-[1px] opacity-70 uppercase">
                      {cap.tag}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {CAPABILITIES.map((cap) => (
                <TabsContent
                  key={cap.title}
                  value={cap.title}
                  className="flex flex-col gap-3 rounded-[20px] border border-black/8 bg-white/80 p-5 backdrop-blur-xl dark:border-white/10 dark:bg-white/6"
                >
                  <p className="font-display-predict text-[28px] leading-[34px] font-light text-[#6b35d9] md:text-[34px]">
                    {cap.metric}
                  </p>
                  <p className="text-[15px] leading-[23px] font-normal text-[#1d1d1f]/80 dark:text-[#f5f5f7]/80">
                    {cap.desc}
                  </p>
                </TabsContent>
              ))}
            </div>
          </div>
          <div className="pointer-events-none h-[300px] w-full sm:h-[380px] md:h-[440px] lg:absolute lg:inset-0 lg:z-0 lg:h-full">
            <ShowcaseDevice3D color={color} activeIndex={activeCapIdx} />
          </div>
        </Tabs>
      </section>

      {/* SECTION 7: SOFTWARE / ECOSYSTEM HOTSPOT CANVAS (bg-white) */}
      <section id="software" className="relative z-10 flex flex-col bg-white px-0 py-16 md:px-6 dark:bg-black">
        <div className="flex flex-col items-end justify-between gap-6 border-t border-[#24363f]/24 pt-12 pb-8 lg:flex-row lg:items-start lg:pb-16 dark:border-white/20">
          <h2 className="font-display-predict w-full text-xl font-light text-[#c7cccb] md:text-xl lg:text-5xl">
            Ecosystem
          </h2>
          <div className="flex h-8 shrink-0 items-center justify-center rounded-full border border-[#24363f]/24 px-4 dark:border-white/24">
            <span className="font-mono text-[13px] text-[#24363f]/64 dark:text-white/64">
              6
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-8 pb-12 lg:flex-row">
          <div className="flex items-center gap-2 lg:flex-1">
            <div className="size-1.5 bg-[#24363f]/48 dark:bg-white/48" />
            <span className="font-mono text-[12px] text-[#24363f]/64 uppercase dark:text-white/64">
              GETS INSIDE THE PHONE
            </span>
          </div>
          <p className="text-[20px] leading-[30px] font-light md:text-[26px] md:leading-[36px] lg:flex-1">
            Hyper-personalized nutrition &amp; exercise protocols, gamification, family integration &amp; continuum care, and Predict Twin — synced from your joint band to your phone.
          </p>
        </div>

        {/* Interactive Hotspot Canvas (exact Riotters + markers) */}
        <div className="relative h-[480px] w-full overflow-hidden rounded-[8px] bg-[#dfe5e8] md:h-[680px] dark:bg-[#192127]">
          <img
            src={HOTSPOTS.find((h) => h.id === activeHotspot)?.image ?? "/landing/ecosystem-supplements.jpg"}
            alt="Predict Ecosystem"
            className="size-full object-cover opacity-85 transition-all duration-500"
          />

          {HOTSPOTS.map((spot) => {
            const isOpen = activeHotspot === spot.id
            return (
              <div
                key={spot.id}
                className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                style={{ left: spot.left, top: spot.top }}
              >
                <Button
                  type="button"
                  size="icon-lg"
                  onClick={() => setActiveHotspot(spot.id)}
                  aria-label={`Inspect ${spot.title}`}
                  className={`transition-transform hover:scale-110 ${isOpen
                    ? "bg-[#6b35d9] text-white"
                    : "bg-[#24363f] text-white"
                    }`}
                >
                  {isOpen ? "×" : "+"}
                </Button>

                {isOpen && (
                  <div className="mt-3 hidden w-[310px] bg-[#24363f] text-white shadow-2xl sm:block">
                    <div className="flex items-center justify-between border-b border-white/24 px-4 py-2 font-mono text-[13px]">
                      <span>{spot.id}</span>
                      <span>ECOSYSTEM</span>
                    </div>
                    <div className="flex flex-col gap-2 px-4 py-4">
                      <p className="text-[17px] font-medium leading-6">{spot.title}</p>
                      <p className="text-[13px] leading-5 text-white/75">{spot.body}</p>
                    </div>
                    <div className="flex items-center justify-between border-t border-white/24 px-4 py-2 font-mono text-[12px]">
                      <span>{spot.level}</span>
                      <div className="flex h-2 items-center gap-1">
                        {[1, 2, 3].map((b) => (
                          <div
                            key={b}
                            className={`h-full w-1.5 ${b <= spot.bars ? "bg-white" : "bg-white/25"
                              }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}

          {/* Phone: card docks to the canvas bottom so it is never clipped */}
          {HOTSPOTS.filter((h) => h.id === activeHotspot).map((spot) => (
            <React.Fragment key={spot.id}>
              <div className="absolute inset-x-3 bottom-3 z-30 bg-[#24363f] text-white shadow-2xl sm:hidden">
                      <div className="flex items-center justify-between border-b border-white/24 px-4 py-2 font-mono text-[13px]">
                        <span>{spot.id}</span>
                        <span>ECOSYSTEM</span>
                      </div>
                      <div className="flex flex-col gap-2 px-4 py-4">
                        <p className="text-[17px] font-medium leading-6">{spot.title}</p>
                        <p className="text-[13px] leading-5 text-white/75">{spot.body}</p>
                      </div>
                      <div className="flex items-center justify-between border-t border-white/24 px-4 py-2 font-mono text-[12px]">
                        <span>{spot.level}</span>
                        <div className="flex h-2 items-center gap-1">
                          {[1, 2, 3].map((b) => (
                            <div
                              key={b}
                              className={`h-full w-1.5 ${b <= spot.bars ? "bg-white" : "bg-white/25"
                                }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* SECTION 8: COLLABORATORS + FINAL LANDING SECTION */}
      <section
        id="landing-section"
        className="relative z-10 flex flex-col justify-between gap-16 bg-white px-0 py-16 md:px-6 dark:bg-black"
      >
        <div className="flex flex-col gap-1 font-mono text-[11px] text-[#24363f]/64 uppercase sm:flex-row sm:items-center sm:justify-between sm:text-[12px] dark:text-white/64">
          <p>[ PREDICT · COLLABORATORS ]</p>
          <p>[ X-100C · BATCH 01 ]</p>
        </div>

        <div className="group/logos flex gap-[var(--marquee-gap)] overflow-hidden [--marquee-duration:50s] [--marquee-gap:1rem] [--marquee-loop-count:infinite]">
          {[false, true].map((duplicate) => (
            <ul
              key={duplicate ? "repeat" : "original"}
              aria-hidden={duplicate}
              className="flex min-w-full shrink-0 justify-around gap-[var(--marquee-gap)] motion-safe:animate-marquee-left group-hover/logos:[animation-play-state:paused] motion-reduce:grid motion-reduce:grid-cols-2 motion-reduce:aria-hidden:hidden sm:motion-reduce:grid-cols-3 lg:motion-reduce:grid-cols-5"
            >
              {COLLABORATORS.map((org) => (
                <li
                  key={org.src}
                  className="shrink-0 overflow-hidden rounded-md border border-[#24363f]/20 bg-white motion-safe:w-40 sm:motion-safe:w-52 dark:border-white/20"
                >
                  <img
                    src={org.src}
                    alt={org.name}
                    title={org.name}
                    width={389}
                    height={189}
                    loading="lazy"
                    className="aspect-[389/189] size-full object-contain"
                  />
                </li>
              ))}
            </ul>
          ))}
        </div>

        <div className="mx-auto flex max-w-[960px] flex-col items-center gap-6 py-8 text-center">
          <p className="font-mono text-[12px] tracking-[1.3px] text-[#24363f]/64 uppercase dark:text-white/64">
            Experience the future
          </p>
          <h2 className="font-display-predict text-xl font-light md:text-xl lg:text-5xl">
            Muscle Intelligence
          </h2>
          <div className="flex items-center gap-3">
            <p className="text-[18px]">Become a member</p>
            <span className="font-display-predict flex size-9 items-center justify-center rounded-full bg-[#6b35d9] text-[18px] text-white">
              X
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <GlassButton
              asChild
              material="tinted"
              size="lg"
              className="rounded-full bg-[#24363f] px-8 py-4 text-[12px] font-normal tracking-[1.08px] text-white uppercase dark:bg-white dark:text-[#111518]"
            >
              <Link href="/shop/predict-x">Pre-order live</Link>
            </GlassButton>
            <Button
              render={<Link href="/waitlist" />}
              nativeButton={false}
              variant="outline"
              size="lg"
              className="border-[#24363f] px-8 text-[12px] font-normal tracking-[1.08px] text-[#24363f] uppercase dark:border-white dark:text-white"
            >
              Join waitlist
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-1 font-mono text-[11px] text-[#24363f]/64 uppercase sm:flex-row sm:items-center sm:justify-between sm:text-[12px] dark:text-white/64">
          <p>[ PREDICT ]</p>
          <p>[ RESEARCH-GRADE NEUROMUSCULAR DATA ]</p>
        </div>
      </section>
    </main>
  )
}
