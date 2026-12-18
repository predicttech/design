import { EditorialPageView } from "@/src/components/layout/editorial-page"

export default function CollaborationPage() {
  return (
    <EditorialPageView
      eyebrow="Collaboration"
      title="Bring muscle intelligence into your practice"
      leadAccent="Seamless hospital EHR integration, accredited lab logistics, and dedicated clinical onboarding"
      leadMuted="built for health systems and longevity clinics."
      heroImage="/figma-assets/7bf3a.png"
      heroAlt="Predict Collaboration"
      sections={[
        {
          id: "hospital",
          eyebrow: "Hospital integration",
          title: "HL7 / FHIR pipelines out of the box",
          body: "Receive structured Predict O biomarker results and Predict X sENMG summaries directly inside your existing clinical workflow with zero manual re-entry.",
          image: "/figma-assets/eb490.png",
        },
        {
          id: "catalogue",
          eyebrow: "Service catalogue & visits",
          title: "Accredited assays and on-site Lab tours",
          body: "Review our full assay catalogue, specimen collection SLAs, and schedule a visit to Predict Lab with your clinical leadership team.",
          image: "/figma-assets/73229.png",
          ctaLabel: "Explore Predict Lab",
          ctaHref: "/predict-lab",
        },
      ]}
      ctaTitle="Plan a visit or integration call"
      ctaBody="Connect with our partnerships team to scope a pilot for your hospital, clinic, or sports organisation."
      ctaLabel="Join Provider Waitlist"
      ctaHref="/waitlist"
    />
  )
}
