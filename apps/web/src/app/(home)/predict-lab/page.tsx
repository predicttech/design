import { EditorialPageView } from "@/src/components/layout/editorial-page"

export default function PredictLabPage() {
  return (
    <EditorialPageView
      eyebrow="Predict Lab"
      title="Inside Predict Lab"
      leadAccent="High-throughput myokine and proteomic processing"
      leadMuted="turning a single blood draw into your Muscle Age Clock in 5 days."
      heroImage="/figma-assets/0a5ad.png"
      heroAlt="Predict Lab"
      sections={[
        {
          id: "services",
          eyebrow: "Lab services",
          title: "Precision assays at clinical scale",
          body: "Every Predict O kit is processed under strict quality-control standards, quantifying 24 novel muscle biomarkers alongside 16 core metabolic and hormonal markers.",
          image: "/figma-assets/4f9c9.png",
        },
        {
          id: "biotech",
          eyebrow: "Biotech consultation",
          title: "Custom assay & predictive modelling support",
          body: "We work with biotech and nutrition teams to validate muscle-preserving interventions using our Muscle Age Clock and sENMG endpoints.",
          image: "/figma-assets/a30ba.png",
          ctaLabel: "View Research",
          ctaHref: "/research",
        },
      ]}
      ctaTitle="Work with Predict Lab"
      ctaBody="Speak with our laboratory directors about sample processing, custom panels, or trial endpoints."
      ctaLabel="Get in touch"
      ctaHref="/waitlist"
    />
  )
}
