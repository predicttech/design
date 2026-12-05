import { EditorialPageView } from "@/src/components/layout/editorial-page"

export default function AboutPage() {
  return (
    <EditorialPageView
      eyebrow="About Predict"
      title="Making muscle measurable for everyone"
      leadAccent="Muscle is one of the strongest signals of how well we age, yet almost no one measures it."
      leadMuted="We built Predict so everyone can see it, track it, and act on it."
      heroImage="/figma-assets/36681.png"
      heroAlt="About Predict"
      sections={[
        {
          id: "vision",
          eyebrow: "Our vision",
          title: "Muscle-first preventive healthcare",
          body: "Routine check-ups look at cholesterol and fasting glucose decades after metabolic drift begins. Predict brings neuromuscular and myokine intelligence into everyday preventive care.",
          image: "/figma-assets/ed0fc.png",
        },
        {
          id: "founders",
          eyebrow: "Founding team",
          title: "Scientists, hardware engineers, and clinicians",
          body: "Born out of translational physiology and bio-electronic sensing research, our team works across lab assays, sENMG wearables, and clinical care.",
          image: "/figma-assets/f6c69.png",
          ctaLabel: "Collaborate with us",
          ctaHref: "/collaboration",
        },
      ]}
      ctaTitle="Be part of the first cohort"
      ctaBody="Join the Predict waitlist for early access to Predict O, Predict X, and clinician-guided onboarding."
      ctaLabel="Join Waitlist"
      ctaHref="/waitlist"
    />
  )
}
