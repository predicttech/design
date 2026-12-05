import { EditorialPageView } from "@/src/components/layout/editorial-page"

export default function ResearchPage() {
  return (
    <EditorialPageView
      eyebrow="Research"
      title="Clinical validation & open science"
      leadAccent="Peer-reviewed studies across endurance, biological muscle age, and neuromuscular recovery"
      leadMuted="conducted with leading academic and clinical partners."
      heroImage="/figma-assets/56c11.png"
      heroAlt="Predict Research"
      stats={[
        { value: "+18%", label: "Muscle endurance improvement in 12 weeks" },
        { value: "40", label: "Validated plasma & clinical biomarkers" },
        { value: "6+", label: "Peer-reviewed manuscripts & ongoing trials" },
      ]}
      sections={[
        {
          id: "clinicians",
          eyebrow: "For clinicians",
          title: "Actionable neuromuscular & longevity panels",
          body: "Access structured biomarker reports, reference percentiles, and longitudinal patient trajectories designed for preventive medicine and sports clinics.",
          image: "/figma-assets/2605e.png",
          ctaLabel: "Explore Predict Care",
          ctaHref: "/predict-care",
        },
        {
          id: "organisations",
          eyebrow: "For organisations & independent researchers",
          title: "Prospective cohorts and multi-omic datasets",
          body: "Partner with Predict Lab to run biomarker-powered interventions, athletic performance studies, or GLP-1 lean-mass preservation trials.",
          image: "/figma-assets/e6c6d.png",
          ctaLabel: "Visit Predict Lab",
          ctaHref: "/predict-lab",
        },
      ]}
      ctaTitle="Partner on a clinical study"
      ctaBody="Reach out to our research team for protocol design, assay access, or cohort collaboration."
      ctaLabel="Collaborate"
      ctaHref="/collaboration"
    />
  )
}
