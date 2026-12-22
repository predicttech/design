import { useState } from "react"
import Image from "next/image"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { PredictButton } from "@workspace/ui/predict/app/predict-button"
import { SurfaceCard } from "@workspace/ui/predict/app/surface-card"
import { ScoreRing } from "@workspace/ui/predict/health/daily-score-card"
import { TodayTile } from "@workspace/ui/predict/health/today-tile"
import portrait from "./portrait.png"
import styles from "./dashboard.module.css"

const topics = [
  {
    name: "Sleep",
    form: "sleep",
    slug: "wearable-cards-sleep-week",
    description:
      "See how a member checks last night’s sleep, compares it with the rest of the week and opens their daily brief.",
  },
  {
    name: "Heart",
    form: "nights",
    slug: "wearable-cards-resting-heart-rate",
    description:
      "Follow a member’s resting heart rate across the week and see how it compares with their usual range.",
  },
  {
    name: "Activity",
    form: "totals",
    slug: "wearable-cards-steps",
    description:
      "See how a member tracks daily steps and looks back at the days they moved most.",
  },
  {
    name: "Blood oxygen",
    form: "spot",
    slug: "wearable-cards-blood-oxygen",
    description:
      "Explore how Predict shows a member’s overnight oxygen estimates alongside separate spot checks.",
  },
] as const

export function Dashboard({ open }: { open: (slug: string) => void }) {
  const [selected, setSelected] = useState(0)
  const topic = topics[selected] ?? topics[0]
  return (
    <section className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 pt-6 pb-12 md:px-12 lg:grid-cols-2 lg:py-16">
      <div className="max-w-xl max-lg:mx-auto max-lg:text-center">
        <p className="text-sm font-medium text-brand">
          Predict for organisations
        </p>
        <h1 className="mt-5 text-[clamp(2.65rem,5.5vw,5rem)] leading-[1.03] tracking-[-0.065em]">
          A day with Predict,
          <br />
          <span className="text-brand">through your members’ eyes.</span>
        </h1>
        <div
          className="mt-8 flex flex-wrap gap-1 max-lg:justify-center"
          role="group"
          aria-label="Member health metrics"
        >
          {topics.map(({ name }, index) => (
            <PredictButton
              key={name}
              size="sm"
              className="px-3"
              variant={selected === index ? "soft" : "ghost"}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              {name}
            </PredictButton>
          ))}
        </div>
        <p
          aria-live="polite"
          className="mt-4 min-h-20 max-w-md text-base leading-relaxed text-subtle max-lg:mx-auto"
        >
          {topic.description}
        </p>
        <div className="mt-6 flex flex-wrap gap-2 max-lg:justify-center">
          <PredictButton onClick={() => open(topic.slug)}>
            Explore {topic.name.toLowerCase()} <ArrowRight />
          </PredictButton>
          <PredictButton
            variant="outline"
            onClick={() => open("onboarding-1-welcome-and-number")}
          >
            Start full demo
          </PredictButton>
        </div>
      </div>
      <SurfaceCard
        padding="none"
        tone="lavender"
        className="app-light relative mx-auto aspect-[1.03] w-full max-w-[670px]"
      >
        <div className={styles.dial} aria-hidden />
        <Image
          src={portrait}
          alt=""
          preload
          sizes="(min-width:1024px) 36vw, 80vw"
          className={styles.portrait}
        />
        <span className="absolute top-[6%] left-[6%] text-xs text-brand">
          Sample data
        </span>
        <button
          className="absolute top-[5%] right-[5%] flex cursor-pointer items-center gap-2 rounded-full bg-background/85 p-2 pr-4 text-sm shadow-glass backdrop-blur-lg hover:bg-background"
          onClick={() => open("today-4-scrolled-score-due-now-next-step")}
        >
          <ScoreRing value={80} size={60} /> Daily score{" "}
          <ArrowUpRight size={16} />
        </button>
        <TodayTile
          key={topic.form}
          form={topic.form}
          date={selected < 2 ? "Last night" : "Today"}
          onOpen={() => open(topic.slug)}
          className="absolute bottom-[7%] left-[5%] origin-bottom-left bg-background/80 backdrop-blur-xl max-sm:scale-75"
        />
        <PredictButton
          size="md"
          variant="soft"
          className="absolute right-[5%] bottom-[7%]"
          onClick={() => open("today-2-daily-brief-open")}
        >
          Daily brief <ArrowUpRight />
        </PredictButton>
      </SurfaceCard>
    </section>
  )
}
