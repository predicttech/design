import { EditorialPageView } from "@/src/components/layout/editorial-page"

export default function SciencePage() {
  return (
    <EditorialPageView
      eyebrow="Science of Predict™"
      title="The science of muscle intelligence"
      leadAccent="24 novel biomarkers, 7 body systems, and the world’s first Muscle Age Clock"
      leadMuted="built on years of clinical muscle research."
      heroImage="/figma-assets/cd227.png"
      heroAlt="Predict Science"
      stats={[
        { value: "24", label: "Novel muscle-specific biomarkers" },
        { value: "7", label: "Interconnected body systems" },
        { value: "1st", label: "Validated Muscle Age Clock" },
      ]}
      sections={[
        {
          id: "how-it-works",
          eyebrow: "How it works",
          title: "From a single blood draw to your Muscle Age Clock",
          body: "Predict O analyses 40 clinical and novel myokine markers from one venous draw, revealing how your neuromuscular, metabolic, and inflammatory systems are ageing together.",
          image: "/figma-assets/8c8f6.png",
          ctaLabel: "Order Predict O",
          ctaHref: "/shop/predict-o",
        },
        {
          id: "muscle-intelligence",
          eyebrow: "Muscle intelligence",
          title: "Why muscle is the organ of longevity",
          body: "Skeletal muscle governs glucose disposal, resting metabolic rate, bone density, and resilience against hospitalisation. Measuring it directly changes how you train, eat, and recover.",
          image: "/figma-assets/e3149.png",
          ctaLabel: "Explore research",
          ctaHref: "/research",
        },
      ]}
      ctaTitle="Ready to measure your Muscle Age?"
      ctaBody="Start with Predict O or pair it with Predict X for continuous daily neuromuscular insight."
      ctaLabel="Book a Test"
      ctaHref="/shop/predict-o"
    />
  )
}
