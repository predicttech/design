"use client"

import { lazy, Suspense, useEffect, useRef, useState } from "react"
import { Dashboard } from "./dashboard"

const ScreenBrowser = lazy(() => import("./screen-browser"))

export function AppTour() {
  const demo = useRef<HTMLElement>(null)
  const [start, setStart] = useState<{ slug: string; id: number }>()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setStart(
            (current) =>
              current ?? { id: 0, slug: "onboarding-1-welcome-and-number" }
          )
          observer.disconnect()
        }
      },
      { rootMargin: "250px" }
    )
    if (demo.current) observer.observe(demo.current)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <Dashboard
        open={(slug) => {
          setStart((current) => ({ slug, id: (current?.id ?? 0) + 1 }))
          demo.current?.scrollIntoView()
          demo.current?.focus({ preventScroll: true })
        }}
      />
      <section
        ref={demo}
        id="experience"
        tabIndex={-1}
        aria-label="Predict app demo"
        className="bg-tint px-4 py-12 outline-none md:px-8"
      >
        {start ? (
          <Suspense fallback={<Placeholder />}>
            <ScreenBrowser key={start.id} initialSlug={start.slug} />
          </Suspense>
        ) : (
          <Placeholder />
        )}
      </section>
    </>
  )
}

function Placeholder() {
  return (
    <p role="status" className="grid min-h-[70svh] place-items-center">
      Loading Predict demo…
    </p>
  )
}
