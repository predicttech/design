"use client"

import React, { useState } from "react"
import Link from "next/link"
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"
import { GlassCard } from "@workspace/ui/components/liquid-glass/glass-card"
import { GlassBadge } from "@workspace/ui/components/liquid-glass/glass-badge"
import { GlassTabs } from "@workspace/ui/components/liquid-glass/glass-tabs"
import { Badge } from "@workspace/ui/components/badge"
import {
  COMMUNITY_REVIEWS,
  LATEST_NEWS,
  PRODUCTS,
} from "@/src/lib/predict-data"
import { usePredictStore } from "@/src/components/store/predict-store"

type StudyTab = "endurance" | "biological-age" | "strength"

const STUDY_DATA: Record<
  StudyTab,
  {
    headline: string
    baselinePct: string
    baselineHeight: number
    baselineLabel: string
    predictPct: string
    predictHeight: number
    predictLabel: string
    footnote: string
  }
> = {
  endurance: {
    headline:
      "Muscle endurance improved by 18% after 12 weeks of training guided by Predict X†",
    baselinePct: "+6%",
    baselineHeight: 120,
    baselineLabel: "Usual training",
    predictPct: "+18%",
    predictHeight: 300,
    predictLabel: "With Predict",
    footnote: "Predict validation study, 2025",
  },
  "biological-age": {
    headline:
      "Members reduced their Muscle Age Clock by an average of 3.4 years over 6 months†",
    baselinePct: "-0.8y",
    baselineHeight: 110,
    baselineLabel: "Control group",
    predictPct: "-3.4y",
    predictHeight: 290,
    predictLabel: "With Predict",
    footnote: "Predict longitudinal cohort, 2025",
  },
  strength: {
    headline:
      "Peak neuromuscular force output increased 22% with targeted recovery windows†",
    baselinePct: "+8%",
    baselineHeight: 130,
    baselineLabel: "Standard plan",
    predictPct: "+22%",
    predictHeight: 310,
    predictLabel: "With Predict",
    footnote: "Predict sENMG trial, 2025",
  },
}

const COMPARISON_ROWS = [
  {
    criteria: "Measures muscle endurance",
    predict: "yes" as const,
    p32: "no" as const,
    magnali: "no" as const,
    timeline: "no" as const,
  },
  {
    criteria: "Biological age from your blood",
    predict: "yes" as const,
    p32: "no" as const,
    magnali: "no" as const,
    timeline: "no" as const,
  },
  {
    criteria: "Continuous daily monitoring",
    predict: "yes" as const,
    p32: "no" as const,
    magnali: "no" as const,
    timeline: "no" as const,
  },
  {
    criteria: "Clinician follow-up",
    predict: "yes" as const,
    p32: "Partial" as const,
    magnali: "no" as const,
    timeline: "no" as const,
  },
]

export function HomeView() {
  const { region } = usePredictStore()
  const [heroPaused, setHeroPaused] = useState(false)
  const [studyTab, setStudyTab] = useState<StudyTab>("endurance")

  const activeStudy = STUDY_DATA[studyTab]

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[120px] px-4 pb-16 pt-4 md:gap-[160px] md:px-[48px]">
      {/* Hero Video / Visual */}
      <section className="relative h-[480px] w-full overflow-hidden rounded-[8px] bg-[var(--pn-surface)] md:h-[756px]">
        <img
          src="/figma-assets/e0d62.png"
          alt="Predict Muscle Intelligence"
          className={`size-full object-cover transition-transform duration-700 ${
            heroPaused ? "scale-100" : "scale-[1.01]"
          }`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
        <GlassButton
          type="button"
          onClick={() => setHeroPaused((p) => !p)}
          aria-label={heroPaused ? "Play hero visual" : "Pause hero visual"}
          className="absolute bottom-6 left-6 size-[44px] rounded-full bg-white/85 p-0"
        >
          <img
            src="/figma-assets/92245.svg"
            alt=""
            className="size-[14px]"
          />
        </GlassButton>
      </section>

      {/* Description (Scroll reveal statement) */}
      <section className="max-w-[1020px]">
        <h1 className="font-display-predict text-[34px] leading-[42px] font-normal md:text-[52px] md:leading-[62px]">
          <span className="text-[var(--pn-accent)]">
            At Predict, we combine advanced muscle science, cutting-edge biosensor and biomarker diagnostics,{" "}
          </span>
          <span className="text-[#d9d3e6] dark:text-white/30">
            and personalised nutrition to help people unlock their full potential.
          </span>
        </h1>
      </section>

      {/* Stats */}
      <section className="flex flex-col items-start gap-12">
        <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
          {[
            {
              value: "24",
              title: "Novel biomarkers",
              desc: "Read from a single blood test with Predict Omni.",
            },
            {
              value: "7",
              title: "Body systems",
              desc: "Biomarkers grouped across seven systems for a whole-body view.",
            },
            {
              value: "1st",
              title: "Muscle age clock",
              desc: "The world’s first muscle age clock, built on years of research.",
            },
            {
              value: "24/7",
              title: "Muscle monitoring",
              desc: "Predict X and the Predict app track your muscle between tests.",
            },
          ].map((stat, idx) => (
            <div
              key={stat.title}
              className={`flex flex-col gap-3 ${
                idx > 0
                  ? "lg:border-l lg:border-[var(--pn-divider)] lg:px-8"
                  : "lg:pr-8"
              }`}
            >
              <p className="font-display-predict text-[56px] leading-[64px] font-normal text-[var(--pn-text-strong)] md:text-[72px] md:leading-[76px]">
                {stat.value}
              </p>
              <p className="text-[16px] font-medium text-[var(--pn-text-strong)]">
                {stat.title}
              </p>
              <p className="text-[14px] leading-[20px] text-[var(--pn-text-muted)]">
                {stat.desc}
              </p>
            </div>
          ))}
        </div>

        <GlassButton
          asChild
          size="lg"
          className="rounded-full border border-[var(--pn-text-strong)] bg-transparent px-7 py-3.5 text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-strong)] uppercase"
        >
          <Link href="/science">Discover our science</Link>
        </GlassButton>
      </section>

      {/* Clinical Evidence */}
      <section className="flex flex-col gap-8">
        <div className="grid grid-cols-1 items-center gap-10 rounded-[8px] bg-[var(--pn-toggle-bg)] p-6 md:p-14 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-7 lg:col-span-7">
            <p className="text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
              Clinical evidence
            </p>

            <GlassTabs<StudyTab>
              aria-label="Clinical evidence metric"
              value={studyTab}
              onValueChange={setStudyTab}
              size="md"
              options={[
                { value: "endurance", label: "Endurance" },
                { value: "biological-age", label: "Biological age" },
                { value: "strength", label: "Strength" },
              ]}
            />

            <h2 className="font-display-predict text-[32px] leading-[40px] font-normal text-[var(--pn-text-strong)] md:text-[44px] md:leading-[52px]">
              {activeStudy.headline}
            </h2>

            <GlassButton
              asChild
              size="lg"
              className="rounded-full border border-[var(--pn-text-strong)] bg-transparent px-7 py-3.5 text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-strong)] uppercase"
            >
              <Link href="/research">See study details</Link>
            </GlassButton>

            <p className="text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
              {activeStudy.footnote}
            </p>
          </div>

          <GlassCard className="flex items-end justify-center gap-10 rounded-[6px] bg-[var(--pn-bg)] px-8 pb-8 pt-10 lg:col-span-5">
            <div className="flex flex-col items-center gap-3">
              <p className="font-display-predict text-[28px] text-[var(--pn-text-muted)]">
                {activeStudy.baselinePct}
              </p>
              <div
                className="w-[100px] rounded-t-[4px] bg-[var(--pn-divider)] transition-all duration-500 sm:w-[120px]"
                style={{ height: `${activeStudy.baselineHeight}px` }}
              />
              <p className="text-[11px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                {activeStudy.baselineLabel}
              </p>
            </div>
            <div className="flex flex-col items-center gap-3">
              <p className="font-display-predict text-[28px] text-[var(--pn-accent)]">
                {activeStudy.predictPct}
              </p>
              <div
                className="w-[100px] rounded-t-[4px] bg-[var(--pn-accent)] transition-all duration-500 sm:w-[120px]"
                style={{ height: `${activeStudy.predictHeight}px` }}
              />
              <p className="text-[11px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                {activeStudy.predictLabel}
              </p>
            </div>
          </GlassCard>
        </div>

        {/* Scientist Video Strip */}
        <div className="flex flex-col items-start gap-6 rounded-[8px] bg-[var(--pn-toggle-bg)] p-6 sm:flex-row sm:items-center sm:gap-8">
          <Link
            href="/science"
            className="group relative size-[160px] shrink-0 overflow-hidden rounded-[6px] sm:size-[200px]"
          >
            <img
              src="/figma-assets/cd227.png"
              alt="Predict Scientists"
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute left-1/2 top-1/2 flex size-[44px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-sm">
              <img src="/figma-assets/b78bd.svg" alt="Play" className="ml-0.5 h-[16px] w-[14px]" />
            </span>
          </Link>
          <div className="flex flex-col items-start gap-4">
            <p className="font-display-predict text-[28px] leading-[36px] text-[var(--pn-text-strong)] md:text-[36px] md:leading-[44px]">
              Hear from our scientists about the research behind Predict
            </p>
            <Link
              href="/science"
              className="border-b border-[var(--pn-text-strong)] pb-1 text-[12px] tracking-[1.08px] text-[var(--pn-text-strong)] uppercase"
            >
              Watch now
            </Link>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="flex flex-col gap-10">
        <div className="flex flex-col gap-3">
          <p className="text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
            Compare us to other brands
          </p>
          <h2 className="font-display-predict text-[36px] leading-[44px] font-normal text-[var(--pn-text-strong)] md:text-[52px] md:leading-[60px]">
            The full picture of your muscle
          </h2>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse">
            <thead>
              <tr className="border-b border-[var(--pn-divider)]">
                <th className="py-5 pr-4 text-left text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                  Comparison criteria
                </th>
                <th className="w-[200px] bg-[var(--pn-accent-soft)] px-4 py-5 text-center text-[12px] font-normal tracking-[1.08px] text-[var(--pn-accent)] uppercase">
                  Predict
                </th>
                <th className="w-[200px] px-4 py-5 text-center text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                  Protocol32
                </th>
                <th className="w-[200px] px-4 py-5 text-center text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                  Magnali
                </th>
                <th className="w-[200px] px-4 py-5 text-center text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                  Timeline
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.criteria} className="border-b border-[var(--pn-divider)]">
                  <td className="font-display-predict py-5 pr-4 text-[16px] text-[var(--pn-text-strong)]">
                    {row.criteria}
                  </td>
                  <td className="bg-[var(--pn-accent-soft)] px-4 py-5 text-center">
                    <img
                      src="/figma-assets/d39e9.svg"
                      alt="Yes"
                      className="mx-auto size-[24px]"
                    />
                  </td>
                  <td className="px-4 py-5 text-center">
                    {row.p32 === "Partial" ? (
                      <span className="text-[14px] text-[var(--pn-text-muted)]">
                        Partial
                      </span>
                    ) : (
                      <img
                        src="/figma-assets/db914.svg"
                        alt="No"
                        className="mx-auto size-[24px]"
                      />
                    )}
                  </td>
                  <td className="px-4 py-5 text-center">
                    <img
                      src="/figma-assets/db914.svg"
                      alt="No"
                      className="mx-auto size-[24px]"
                    />
                  </td>
                  <td className="px-4 py-5 text-center">
                    <img
                      src="/figma-assets/db914.svg"
                      alt="No"
                      className="mx-auto size-[24px]"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[12px] text-[var(--pn-text-muted)]">
          Based on each brand’s public website, November 2026. To be reviewed by the Predict clinical team before launch.
        </p>
      </section>

      {/* Products in the Predict ecosystem */}
      <section className="flex flex-col gap-10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="font-display-predict text-[36px] leading-[44px] font-normal text-[var(--pn-text-strong)] md:text-[52px] md:leading-[60px]">
            Products in the Predict ecosystem
          </h2>
          <GlassButton
            asChild
            size="lg"
            className="rounded-full border border-[var(--pn-text-strong)] bg-transparent px-7 py-3.5 text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-strong)] uppercase"
          >
            <Link href="/shop">Shop all</Link>
          </GlassButton>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {PRODUCTS.map((product) => (
            <Link
              key={product.slug}
              href={`/shop/${product.slug}`}
              className="group flex flex-col"
            >
              <div className="relative h-[440px] w-full overflow-hidden rounded-[6px] bg-[var(--pn-surface)]">
                <img
                  src={product.image}
                  alt={product.name}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <GlassBadge className="absolute left-5 top-5 bg-[var(--pn-text)] text-[11px] font-normal tracking-[1.08px] text-[var(--pn-bg)] uppercase">
                  {product.badge}
                </GlassBadge>
              </div>
              <div className="flex flex-col gap-2 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[17px] tracking-[-0.25px] text-[var(--pn-text)]">
                    <span className="font-black">
                      {product.name.replace(` ${product.subtitle}`, "")}
                    </span>
                    {product.name !== product.subtitle && (
                      <span className="font-light">{` ${product.subtitle}`}</span>
                    )}
                  </p>
                  <div className="flex items-center gap-1">
                    <img src="/figma-assets/02128.svg" alt="" className="size-[16px]" />
                    <span className="text-[13px] text-[var(--pn-text)]">
                      {product.rating} ({product.reviewsCount})
                    </span>
                  </div>
                </div>
                <p className="text-[13px] text-[var(--pn-text)]">
                  {product.description}
                </p>
                <p className="text-[13px] text-[var(--pn-text)]">
                  {region.currency}
                  {product.price}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Loved by our community */}
      <section className="flex flex-col items-center gap-10">
        <h2 className="font-display-predict w-full text-[36px] leading-[44px] font-normal text-[var(--pn-text-strong)] md:text-[52px] md:leading-[60px]">
          Loved by our community
        </h2>

        <div className="flex w-full gap-6 overflow-x-auto pb-2">
          {COMMUNITY_REVIEWS.map((item, idx) =>
            item.type === "photo" ? (
              <div
                key={idx}
                className="h-[400px] w-[296px] shrink-0 overflow-hidden rounded-[8px] bg-[var(--pn-surface)]"
              >
                <img
                  src={item.image}
                  alt="Predict community member"
                  className="size-full object-cover"
                />
              </div>
            ) : (
              <div
                key={idx}
                className="flex h-[400px] w-[296px] shrink-0 flex-col items-center justify-center gap-5 rounded-[8px] bg-[var(--pn-toggle-bg)] px-7 py-8 text-center"
              >
                <p className="text-[16px] text-[var(--pn-text-strong)]">★★★★★</p>
                <p className="font-display-predict text-[28px] leading-[34px] text-[var(--pn-text-strong)]">
                  {item.quote}
                </p>
                <p className="text-[14px] leading-[20px] text-[var(--pn-text-muted)]">
                  {item.body}
                </p>
                <div className="flex flex-col gap-1">
                  <p className="text-[12px] font-medium tracking-[1.08px] text-[var(--pn-text-strong)] uppercase">
                    {item.author}
                  </p>
                  <p className="text-[11px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                    {item.role}
                  </p>
                </div>
              </div>
            )
          )}
        </div>

        <GlassButton
          asChild
          size="lg"
          className="rounded-full border border-[var(--pn-text-strong)] bg-transparent px-7 py-3.5 text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-strong)] uppercase"
        >
          <Link href="/about">Read all reviews</Link>
        </GlassButton>
      </section>

      {/* Expert Quote */}
      <section className="flex flex-col items-center gap-7 py-10 text-center">
        <div className="flex items-center">
          {[
            "/figma-assets/859b3.png",
            "/figma-assets/6b7b5.png",
            "/figma-assets/554b6.png",
            "/figma-assets/9f19a.png",
          ].map((src, i) => (
            <img
              key={src}
              src={src}
              alt="Predict founder"
              className={`size-[48px] rounded-full border-2 border-[var(--pn-bg)] object-cover ${
                i > 0 ? "-ml-2.5" : ""
              }`}
            />
          ))}
        </div>

        <blockquote className="font-display-predict max-w-[960px] text-[32px] leading-[42px] text-[var(--pn-text-strong)] md:text-[48px] md:leading-[58px]">
          “Muscle is one of the strongest signals of how well we age, yet almost no one measures it. We built Predict so everyone can see it, track it and act on it.”
        </blockquote>

        <div className="flex flex-col gap-1">
          <p className="text-[14px] font-medium text-[var(--pn-text-strong)]">
            The Predict founders
          </p>
          <p className="text-[13px] text-[var(--pn-text-muted)]">
            Founding team, Predict
          </p>
        </div>
      </section>

      {/* Latest News */}
      <section id="latest-news" className="flex flex-col gap-10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="font-display-predict text-[36px] leading-[44px] font-normal text-[var(--pn-text-strong)] md:text-[52px] md:leading-[60px]">
            Latest news
          </h2>
          <GlassButton
            asChild
            size="lg"
            className="rounded-full border border-[var(--pn-text-strong)] bg-transparent px-7 py-3.5 text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-strong)] uppercase"
          >
            <Link href="/research">Our blog</Link>
          </GlassButton>
        </div>

        <div className="flex gap-6 overflow-x-auto pb-2">
          {LATEST_NEWS.map((article) => (
            <Link
              key={article.title}
              href={article.href}
              className="group flex w-[296px] shrink-0 flex-col gap-3.5"
            >
              <div className="h-[224px] w-full overflow-hidden rounded-[6px] bg-[var(--pn-surface)]">
                <img
                  src={article.image}
                  alt={article.title}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <Badge
                variant="secondary"
                className="w-fit rounded-full px-2.5 py-0.5 text-[11px] font-normal tracking-[1.08px] uppercase"
              >
                {article.category}
              </Badge>
              <h3 className="font-display-predict text-[24px] leading-[30px] font-normal text-[var(--pn-text-strong)] group-hover:underline">
                {article.title}
              </h3>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
