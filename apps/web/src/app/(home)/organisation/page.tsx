import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { PredictLogo } from "@workspace/ui/predict/logo"
import { PredictButton } from "@workspace/ui/predict/app/predict-button"
import { SurfaceCard } from "@workspace/ui/predict/app/surface-card"
import { AppTour } from "./app-tour"

export const metadata = {
  title: "For Organisations",
  description:
    "Explore how members use Predict to follow muscle health, track daily habits and prepare for their next clinical review.",
}

const partners = [
  {
    title: "Clinics",
    image: "ecosystem-tablet",
    text: "Give patients a place to revisit lab results and keep questions for their next appointment.",
    href: "/predict-care",
  },
  {
    title: "Sports teams",
    image: "ecosystem-runner",
    text: "Help athletes see how their activity and recovery change across a training week.",
    href: "/device",
  },
  {
    title: "Wellness programmes",
    image: "ecosystem-yoga",
    text: "Give members a small daily goal and a way to see their progress between check-ins.",
    href: "/ecosystem",
  },
]

export default function OrganisationPage() {
  return (
    <div className="bg-background text-foreground">

      <AppTour />
      <section
        id="organisations"
        className="mx-auto max-w-[1440px] px-4 py-16 md:px-12 md:py-24"
      >
        <h2 className="text-4xl tracking-[-0.055em] md:text-6xl">
          Who uses Predict?
        </h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {partners.map(({ title, image, text, href }) => (
            <Link href={href} key={title} className="group">
              <SurfaceCard
                tone="white"
                padding="sm"
                className="h-full transition-shadow group-hover:shadow-surface-raised"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
                  <Image
                    src={`/landing/${image}.jpg`}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                  />
                </div>
                <h3 className="mx-2 mt-5 flex items-center justify-between text-2xl tracking-tight">
                  {title}
                  <ArrowUpRight size={22} />
                </h3>
                <p className="mx-2 mt-2 mb-3 leading-relaxed text-subtle">
                  {text}
                </p>
              </SurfaceCard>
            </Link>
          ))}
        </div>
      </section>
      <footer className="bg-lavender">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-6 px-5 py-14 md:px-12">
          <h2 className="text-3xl tracking-tight">
            Bring Predict to your members.
          </h2>
          <PredictButton
            render={<Link href="/waitlist" />}
            nativeButton={false}
          >
            Join the provider waitlist <ArrowUpRight />
          </PredictButton>
        </div>
      </footer>
    </div>
  )
}
