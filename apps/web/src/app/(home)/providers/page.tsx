"use client"

import Link from "next/link"
import { GlassButton } from "@workspace/ui/components/liquid-glass/glass-button"
import { Badge } from "@workspace/ui/components/badge"

const AUDIENCES = [
  {
    title: "For clinicians",
    description:
      "Integrate 24 novel muscle and longevity biomarkers into preventive consults with clear longitudinal trends and reference ranges.",
    image: "/figma-assets/56c11.png",
    href: "/research#clinicians",
  },
  {
    title: "For organisations",
    description:
      "Deploy population-scale muscle health screening and continuous sENMG monitoring across sports clubs, clinics, and employers.",
    image: "/figma-assets/0a5ad.png",
    href: "/research#organisations",
  },
  {
    title: "For independent researchers",
    description:
      "Access de-identified multi-omic muscle datasets and partner with Predict Lab on prospective clinical trials.",
    image: "/figma-assets/f6c69.png",
    href: "/research#independent",
  },
]

const PAPERS = [
  {
    topic: "Muscle science",
    title: "Circulating myokine signatures predict neuromuscular decline 5 years before clinical onset",
    meta: "Sharma A., Mehta R. et al. · Nature Aging, 2025",
  },
  {
    topic: "Biomarkers",
    title: "Validation of a 24-marker plasma panel for biological muscle age estimation",
    meta: "Patel K., Chen L. et al. · Lancet Longevity, 2025",
  },
  {
    topic: "Wearables",
    title: "Continuous surface electromyography (sENMG) for free-living fatigue quantification",
    meta: "Alvarez M., Nair S. et al. · npj Digital Medicine, 2025",
  },
  {
    topic: "Nutrition",
    title: "Targeted amino-mitochondrial supplementation preserves lean mass during caloric deficit",
    meta: "Khan F., Osei D. et al. · Am J Clin Nutr, 2024",
  },
  {
    topic: "Clinical",
    title: "GLP-1 receptor agonist therapy paired with sENMG-guided resistance protocols",
    meta: "Rao V., Lindqvist E. et al. · JAMA Network Open, 2025",
  },
  {
    topic: "Ageing",
    title: "Cross-sectional reference curves for the Predict Muscle Age Clock across 18–85 years",
    meta: "Predict Clinical Consortium · Cell Metabolism, 2026",
  },
]

const COLLABORATIONS = [
  {
    title: "Hospital integration",
    description:
      "Connect Predict Lab assays and sENMG telemetry directly into your hospital EHR via HL7/FHIR pipelines.",
    image: "/figma-assets/7bf3a.png",
    href: "/collaboration#hospital",
  },
  {
    title: "Service catalogue",
    description:
      "Explore our accredited biomarker panels, biospecimen logistics, and clinical reporting SLAs.",
    image: "/figma-assets/ee5e4.png",
    href: "/collaboration#catalogue",
  },
  {
    title: "Plan a visit",
    description:
      "Schedule an on-site walkthrough of Predict Lab and meet our clinical engineering team.",
    image: "/figma-assets/e3149.png",
    href: "/collaboration#visit",
  },
]

export default function ProvidersHomePage() {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[120px] px-4 pb-16 pt-4 md:gap-[160px] md:px-[48px]">
      {/* Hero */}
      <section className="relative h-[480px] w-full overflow-hidden rounded-[8px] bg-[var(--pn-surface)] md:h-[756px]">
        <img
          src="/figma-assets/73229.png"
          alt="Predict for Providers"
          className="size-full object-cover"
        />
      </section>

      {/* Intro statement */}
      <section className="flex max-w-[1020px] flex-col gap-5">
        <p className="text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
          Predict for providers
        </p>
        <h1 className="font-display-predict text-[34px] leading-[42px] font-normal md:text-[52px] md:leading-[62px]">
          <span className="text-[var(--pn-accent)]">
            Clinical-grade muscle diagnostics, longitudinal biomarker panels,{" "}
          </span>
          <span className="text-[#d9d3e6] dark:text-white/30">
            and continuous sENMG telemetry built for modern care teams.
          </span>
        </h1>
      </section>

      {/* Who we work with */}
      <section className="flex flex-col gap-10">
        <h2 className="font-display-predict text-[36px] leading-[44px] font-normal text-[var(--pn-text-strong)] md:text-[52px] md:leading-[60px]">
          Who we work with
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {AUDIENCES.map((item) => (
            <Link key={item.title} href={item.href} className="group flex flex-col gap-3.5">
              <div className="h-[288px] w-full overflow-hidden rounded-[6px] bg-[var(--pn-surface)]">
                <img
                  src={item.image}
                  alt={item.title}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h3 className="font-display-predict text-[28px] leading-[34px] font-normal text-[var(--pn-text-strong)]">
                {item.title}
              </h3>
              <p className="text-[14px] leading-[21px] text-[var(--pn-text-muted)]">
                {item.description}
              </p>
              <span className="text-[12px] tracking-[1.08px] text-[var(--pn-text-strong)] uppercase underline">
                Learn more
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Published Research */}
      <section className="flex flex-col gap-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-3">
            <p className="text-[12px] tracking-[1.08px] text-[var(--pn-text-muted)] uppercase">
              Research papers
            </p>
            <h2 className="font-display-predict text-[36px] leading-[44px] font-normal text-[var(--pn-text-strong)] md:text-[52px] md:leading-[60px]">
              Published research
            </h2>
          </div>
          <GlassButton
            asChild
            size="lg"
            className="rounded-full border border-[var(--pn-text-strong)] bg-transparent px-7 py-3.5 text-[12px] font-normal tracking-[1.08px] text-[var(--pn-text-strong)] uppercase"
          >
            <Link href="/research">View all papers</Link>
          </GlassButton>
        </div>

        <div className="flex flex-col">
          {PAPERS.map((paper) => (
            <Link
              key={paper.title}
              href="/research"
              className="group flex flex-col gap-4 border-t border-[var(--pn-divider)] py-7 md:flex-row md:items-center md:gap-8"
            >
              <Badge
                variant="outline"
                className="w-fit shrink-0 justify-center rounded-[12px] md:w-[150px] border-[var(--pn-divider)] py-1 text-[11px] font-normal tracking-[1.08px] text-[var(--pn-text-muted)] uppercase"
              >
                {paper.topic}
              </Badge>
              <div className="flex flex-1 flex-col gap-2">
                <p className="font-display-predict text-[22px] text-[var(--pn-text-strong)] group-hover:underline md:text-[26px]">
                  {paper.title}
                </p>
                <p className="text-[14px] text-[var(--pn-text-muted)]">{paper.meta}</p>
              </div>
              <span className="shrink-0 text-[12px] tracking-[1.08px] text-[var(--pn-text-strong)] uppercase underline">
                Read paper →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Collaborate with Predict */}
      <section className="flex flex-col gap-10">
        <h2 className="font-display-predict text-[36px] leading-[44px] font-normal text-[var(--pn-text-strong)] md:text-[52px] md:leading-[60px]">
          Collaborate with Predict
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {COLLABORATIONS.map((item) => (
            <Link key={item.title} href={item.href} className="group flex flex-col gap-3.5">
              <div className="h-[288px] w-full overflow-hidden rounded-[6px] bg-[var(--pn-surface)]">
                <img
                  src={item.image}
                  alt={item.title}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h3 className="font-display-predict text-[28px] leading-[34px] font-normal text-[var(--pn-text-strong)]">
                {item.title}
              </h3>
              <p className="text-[14px] leading-[21px] text-[var(--pn-text-muted)]">
                {item.description}
              </p>
              <span className="text-[12px] tracking-[1.08px] text-[var(--pn-text-strong)] uppercase underline">
                Learn more
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
