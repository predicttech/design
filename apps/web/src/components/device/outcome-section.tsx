"use client"

import Image from "next/image"
import { useState } from "react"
import { GlassBadge } from "@workspace/ui/components/liquid-glass/glass-badge"
import { GlassTabs } from "@workspace/ui/components/liquid-glass/glass-tabs"

// Carried over from the earlier device page, unchanged in content.
const SOLUTIONS = [
  {
    key: "joint",
    label: "Joint & Muscle",
    desc1:
      "Continuous neuromuscular telemetry monitors joint & muscle load in real time, predicting injury risk before strain occurs.",
    desc2:
      "Non-invasive sENMG pairs with motion & temperature units to surface asymmetry and fatigue numbers instantly.",
    metrics: [
      { label: "Risk of Injury", value: "12%" },
      { label: "Signal vs EMG", value: "21X" },
      { label: "Symmetry", value: "94%" },
      { label: "Recordings", value: "3,66,900+" },
      { label: "Battery Life", value: "8 Days" },
      { label: "Placement", value: "Joint" },
    ],
    image: "/device/outcome-joint.jpg",
    tags: [
      "Non-invasive sENMG",
      "Motion Units",
      "Temperature Sensor",
      "Injury Prediction",
    ],
  },
  {
    key: "recovery",
    label: "Auto Recovery",
    desc1:
      "Context-aware auto recovery mode detects rising muscle stiffness and activates targeted functional electrical stimulation.",
    desc2:
      "Built-in haptic feedback guides movement pacing while acoustic listening tracks joint mechanics.",
    metrics: [
      { label: "Stiffness Trigger", value: "Auto" },
      { label: "Recovery Mode", value: "ON" },
      { label: "FES Channels", value: "Dual" },
      { label: "Haptic Cues", value: "Live" },
      { label: "Build Rating", value: "IP68" },
      { label: "R&D Roots", value: "2015" },
    ],
    image: "/device/outcome-recovery.jpg",
    tags: [
      "FES Recovery",
      "Haptic Feedback",
      "Muscle Stiffness",
      "All-day Comfort",
    ],
  },
  {
    key: "glucose",
    label: "Glucose Control",
    desc1:
      "The only wearable which monitors your muscle health and helps you recover & regulate your blood glucose.",
    desc2:
      "Targeted micro-contraction protocols activate skeletal muscle glucose uptake to smooth post-meal excursions.",
    metrics: [
      { label: "Peak Reduction", value: "-24%" },
      { label: "Mean Glucose", value: "92 mg/dL" },
      { label: "AI Companion", value: "Active" },
      { label: "Adults", value: "18+" },
      { label: "OS Support", value: "iOS/And 6+" },
      { label: "Batch Limit", value: "100" },
    ],
    image: "/device/outcome-glucose.jpg",
    tags: [
      "Glucose Stabilization",
      "Inbuilt AI",
      "Metabolic Health",
      "Telemetry",
    ],
  },
  {
    key: "ergonomics",
    label: "Ergonomics",
    desc1:
      "Sits on Joint with all-day comfort & support. Built to last with an 8-day battery life for uninterrupted wear.",
    desc2:
      "Engineered since 2015 across 18 years of neuromuscular research with DRDO, IIT Delhi, Harvard, Stanford, NID, Apollo, IISc, and AIIMS.",
    metrics: [
      { label: "Battery Life", value: "8 Days" },
      { label: "Heritage", value: "18 Yrs" },
      { label: "Since", value: "2015" },
      { label: "Collaborators", value: "8 Labs" },
      { label: "Regions", value: "US/UAE/IN" },
      { label: "Shipping", value: "Q3 2027" },
    ],
    image: "/device/outcome-ergonomics.jpg",
    tags: [
      "Sits on Joint",
      "All-day Comfort",
      "Built to Last",
      "8 Days Battery",
    ],
  },
] as const

type SolutionKey = (typeof SOLUTIONS)[number]["key"]

export function OutcomeSection() {
  const [key, setKey] = useState<SolutionKey>("joint")
  const active = SOLUTIONS.find((item) => item.key === key) ?? SOLUTIONS[0]

  return (
    <section
      id="solutions"
      aria-labelledby="outcome-heading"
      className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col bg-background px-4 pt-16 pb-20 md:px-[48px]"
    >
      <div className="flex flex-col items-end justify-between gap-6 border-t border-border pt-12 pb-8 lg:flex-row lg:items-start lg:pb-16">
        <h2
          id="outcome-heading"
          className="w-full text-xl font-light text-muted-foreground lg:text-5xl"
        >
          Outcome
        </h2>
        <div className="flex h-8 shrink-0 items-center justify-center rounded-full border border-border px-4">
          <span className="text-[13px] text-muted-foreground tabular-nums">
            4
          </span>
        </div>
      </div>

      {/* Phones scroll the tabs sideways with the scrollbar hidden; wider
          screens fit all four, so the lens can draw past the pill. */}
      <div className="overflow-x-auto overflow-y-hidden border-b border-border py-1 pb-4 [scrollbar-width:none] sm:overflow-visible [&::-webkit-scrollbar]:hidden">
        <GlassTabs
          aria-label="Outcome"
          value={key}
          onValueChange={setKey}
          size="lg"
          options={SOLUTIONS.map((item) => ({
            value: item.key,
            label: item.label,
          }))}
        />
      </div>

      <div
        key={active.key}
        className="grid grid-cols-1 gap-10 pt-10 lg:grid-cols-12"
      >
        <div className="flex flex-col justify-between gap-10 lg:col-span-5">
          <div className="flex flex-col gap-5 text-[20px] leading-[28px] font-light md:text-[24px] md:leading-[32px]">
            <p>{active.desc1}</p>
            <p className="opacity-75">{active.desc2}</p>
          </div>

          <dl className="grid grid-cols-2">
            {active.metrics.map((metric, i) => (
              <div
                key={metric.label}
                className={`flex h-[82px] flex-col justify-center border-t border-border px-3 ${
                  i >= active.metrics.length - 2 ? "border-b" : ""
                }`}
              >
                <dt className="text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
                  {metric.label}
                </dt>
                <dd className="text-[24px] font-light md:text-[30px]">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-7">
          <div className="relative h-[360px] w-full overflow-hidden rounded-[8px] md:h-[580px]">
            <Image
              src={active.image}
              alt={active.label}
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            {active.tags.map((tag) => (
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
    </section>
  )
}
