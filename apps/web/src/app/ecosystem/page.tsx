import { EditorialPageView } from "@/src/components/layout/editorial-page"

export default function EcosystemPage() {
  return (
    <EditorialPageView
      eyebrow="Ecosystem"
      title="One connected loop for your muscles"
      leadAccent="Blood diagnostics, continuous sENMG sensing, and targeted daily nutrition"
      leadMuted="unified inside the Predict app."
      heroImage="/figma-assets/ebad9.png"
      heroAlt="Predict Ecosystem"
      sections={[
        {
          id: "hardware",
          eyebrow: "Predict O + Predict X",
          title: "Lab precision meets 24/7 neuromuscular telemetry",
          body: "Your Predict O baseline calibrates what the Predict X biosensor watches every day — translating raw fibre recruitment and fatigue into clear recovery windows.",
          image: "/figma-assets/ee5e4.png",
          ctaLabel: "Shop the bundle",
          ctaHref: "/shop/muscle-intelligence-bundle",
        },
        {
          id: "app",
          eyebrow: "Predict App & Care",
          title: "Guidance you can act on every morning",
          body: "Every score comes with plain-language context, daily training readiness, and 1-on-1 clinician follow-up whenever your biomarkers shift.",
          image: "/figma-assets/e060f.png",
          ctaLabel: "Join waitlist",
          ctaHref: "/waitlist",
        },
      ]}
      ctaTitle="Get the complete Predict ecosystem"
      ctaBody="Save $30 when you bundle Predict O, Predict X, and Predict + Bio Supplement together."
      ctaLabel="View Bundle"
      ctaHref="/shop/muscle-intelligence-bundle"
    />
  )
}
