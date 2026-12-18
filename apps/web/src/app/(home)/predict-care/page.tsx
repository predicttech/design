import { EditorialPageView } from "@/src/components/layout/editorial-page"

export default function PredictCarePage() {
  return (
    <EditorialPageView
      eyebrow="Predict Care"
      title="Clinician-guided muscle longevity"
      leadAccent="Every biomarker report is paired with clear clinical interpretation"
      leadMuted="and ongoing follow-up for patients and providers."
      heroImage="/figma-assets/73229.png"
      heroAlt="Predict Care"
      sections={[
        {
          eyebrow: "For patients",
          title: "1-on-1 biomarker walkthroughs",
          body: "Within days of your Predict O results arriving, a Predict clinician reviews every marker with you and outlines practical training, recovery, and nutrition steps.",
          image: "/figma-assets/56c11.png",
          ctaLabel: "Book Predict O",
          ctaHref: "/shop/predict-o",
        },
        {
          eyebrow: "For care teams",
          title: "Longitudinal monitoring between visits",
          body: "Track patient adherence, sENMG recovery trends, and quarterly biomarker shifts from a single unified provider view.",
          image: "/figma-assets/36681.png",
          ctaLabel: "Provider Home",
          ctaHref: "/providers",
        },
      ]}
      ctaTitle="Experience Predict Care"
      ctaBody="Join the waitlist for priority clinical onboarding for yourself or your practice."
      ctaLabel="Join Waitlist"
      ctaHref="/waitlist"
    />
  )
}
