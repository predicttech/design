"use client"

import React from "react"
import Link from "next/link"
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"
import { GlassCard } from "@workspace/ui/components/liquid-glass/glass-card"
import { GlassBadge } from "@workspace/ui/components/liquid-glass/glass-badge"
import { Separator } from "@workspace/ui/components/separator"

export type EditorialSection = {
  id?: string
  eyebrow: string
  title: string
  body: string
  image: string
  ctaLabel?: string
  ctaHref?: string
}

export type EditorialStat = {
  value: string
  label: string
}

export type EditorialPageProps = {
  eyebrow: string
  title: string
  leadAccent: string
  leadMuted: string
  heroImage: string
  heroAlt: string
  stats?: EditorialStat[]
  sections: EditorialSection[]
  ctaTitle: string
  ctaBody: string
  ctaLabel: string
  ctaHref: string
}

export function EditorialPageView({
  eyebrow,
  title,
  leadAccent,
  leadMuted,
  heroImage,
  heroAlt,
  stats,
  sections,
  ctaTitle,
  ctaBody,
  ctaLabel,
  ctaHref,
}: EditorialPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[100px] px-4 pb-20 pt-8 md:gap-[140px] md:px-[48px]">
      {/* Page Header + Hero */}
      <section className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <GlassBadge className="w-fit bg-[var(--pn-toggle-bg)] text-[11px] font-normal tracking-[1.08px] text-[var(--pn-text-strong)] uppercase">
            {eyebrow}
          </GlassBadge>
          <h1 className="font-display-predict text-[44px] leading-[52px] font-normal text-[var(--pn-text-strong)] md:text-[64px] md:leading-[72px]">
            {title}
          </h1>
        </div>

        <div className="relative h-[420px] w-full overflow-hidden rounded-[8px] bg-[var(--pn-surface)] md:h-[640px]">
          <img
            src={heroImage}
            alt={heroAlt}
            className="size-full object-cover"
          />
        </div>
      </section>

      {/* Lead Statement */}
      <section className="max-w-[1020px]">
        <p className="font-display-predict text-[30px] leading-[40px] font-normal md:text-[48px] md:leading-[58px]">
          <span className="text-[var(--pn-accent)]">{leadAccent} </span>
          <span className="text-[#d9d3e6] dark:text-white/30">{leadMuted}</span>
        </p>
      </section>

      {/* Optional Stats */}
      {stats && stats.length > 0 && (
        <section className="grid grid-cols-1 gap-8 border-y border-[var(--pn-divider)] py-10 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col gap-2">
              <p className="font-display-predict text-[48px] leading-[56px] text-[var(--pn-text-strong)] md:text-[60px] md:leading-[68px]">
                {s.value}
              </p>
              <p className="text-[14px] text-[var(--pn-text-muted)]">{s.label}</p>
            </div>
          ))}
        </section>
      )}

      {/* Alternating Sections */}
      <div className="flex flex-col gap-20 md:gap-28">
        {sections.map((sec, idx) => {
          const reversed = idx % 2 === 1
          return (
            <section
              key={sec.title}
              id={sec.id}
              className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
            >
              <div
                className={`flex flex-col items-start gap-5 lg:col-span-5 ${
                  reversed ? "lg:order-2" : ""
                }`}
              >
                <p className="text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
                  {sec.eyebrow}
                </p>
                <h2 className="font-display-predict text-[32px] leading-[40px] font-normal text-[var(--pn-text-strong)] md:text-[42px] md:leading-[50px]">
                  {sec.title}
                </h2>
                <p className="text-[16px] leading-[25px] text-[var(--pn-text-muted)]">
                  {sec.body}
                </p>
                {sec.ctaLabel && sec.ctaHref && (
                  <GlassButton
                    asChild
                    size="lg"
                    className="mt-2 rounded-full border border-[var(--pn-text-strong)] bg-transparent px-7 py-3.5 text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-strong)] uppercase"
                  >
                    <Link href={sec.ctaHref}>{sec.ctaLabel}</Link>
                  </GlassButton>
                )}
              </div>

              <div
                className={`h-[360px] overflow-hidden rounded-[8px] bg-[var(--pn-surface)] md:h-[480px] lg:col-span-7 ${
                  reversed ? "lg:order-1" : ""
                }`}
              >
                <img
                  src={sec.image}
                  alt={sec.title}
                  className="size-full object-cover"
                />
              </div>
            </section>
          )
        })}
      </div>

      <Separator className="bg-[var(--pn-divider)]" />

      {/* Bottom Glass CTA */}
      <GlassCard className="flex flex-col items-start justify-between gap-6 rounded-[12px] bg-[var(--pn-toggle-bg)] p-8 md:flex-row md:items-center md:p-12">
        <div className="flex max-w-[640px] flex-col gap-3">
          <h2 className="font-display-predict text-[32px] leading-[40px] font-normal text-[var(--pn-text-strong)] md:text-[40px] md:leading-[48px]">
            {ctaTitle}
          </h2>
          <p className="text-[15px] leading-[23px] text-[var(--pn-text-muted)]">
            {ctaBody}
          </p>
        </div>
        <GlassButton
          asChild
          material="tinted"
          size="lg"
          className="shrink-0 rounded-full bg-[var(--pn-text-strong)] px-7 py-4 text-[12px] font-normal tracking-[1.08px] text-[var(--pn-bg)] uppercase"
        >
          <Link href={ctaHref}>{ctaLabel}</Link>
        </GlassButton>
      </GlassCard>
    </div>
  )
}
