import { useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Maximize2,
  Minimize2,
  Moon,
  Search,
  Sun,
} from "lucide-react"
import { PredictButton } from "@workspace/ui/predict/app/predict-button"
import { AppScaledProvider } from "@workspace/ui/predict/app/app-glass"
import { screenGroups } from "../../../../../design/src/components/screens/registry"
import { screenSizes } from "../../../../../design/src/components/screens/types"

// Only connect actions that have a corresponding screen in the demo.
const destinations: Record<string, string> = {
  Today: "today-1-today-top",
  Twin: "twin-1-twin-home",
  "Ask PREDICT": "ai-1-ai-home",
  "Open daily brief": "today-2-daily-brief-open",
  "Open your systems": "twin-systems-list",
  "Send me a code": "onboarding-2-code",
  "Continue with Apple": "onboarding-3-find-your-test",
  "Change number": "onboarding-1-welcome-and-number",
  "Open WhatsApp": "onboarding-3-find-your-test",
  "Read the full notice": "onboarding-4a-privacy-notice",
  "Agree and continue": "onboarding-5-first-day-on-today",
}
const entries = screenGroups.flatMap((group) =>
  group.screens.map((screen) => ({ group, screen }))
)
const first = entries[0]!
export default function ScreenBrowser({
  initialSlug,
}: {
  initialSlug: string
}) {
  const [slug, setSlug] = useState(initialSlug)
  const [query, setQuery] = useState("")
  const [dark, setDark] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(0.65)
  const [zoomed, setZoomed] = useState(false)
  const matches = entries.filter(({ screen, group }) =>
    `${group.title} ${screen.title} ${screen.slug}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  )
  const current =
    matches.find((item) => item.screen.slug === slug) ?? matches[0] ?? first
  const { group, screen } = current
  const position = matches.indexOf(current)
  const desktop = screen.platform === "desktop"
  const { width, height } = screenSizes[screen.platform ?? "app"]
  const Component = screen.component
  const scale = desktop && zoomed ? 1 : fit

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      const box = entry.contentRect
      setFit(Math.min(box.width / width, box.height / height, 1))
    })
    if (stage.current) observer.observe(stage.current)
    return () => observer.disconnect()
  }, [height, width])

  useEffect(() => {
    if (!expanded) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false)
    }
    window.addEventListener("keydown", close)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener("keydown", close)
    }
  }, [expanded])

  useEffect(() => {
    const panel = list.current
    const active = panel?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!panel || !active) return
    const top = active.offsetTop
    if (
      top < panel.scrollTop ||
      top + active.offsetHeight > panel.scrollTop + panel.clientHeight
    )
      panel.scrollTop = top
  }, [screen.slug, query, expanded])

  const siblings = query.trim()
    ? matches.map((item) => item.screen)
    : group.screens

  return (
    <div
      className={
        expanded
          ? "fixed inset-0 z-50 flex flex-col overflow-auto bg-background p-3"
          : "mx-auto grid max-w-[1344px] gap-5 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-8"
      }
    >
      <div hidden={expanded} className="mx-auto w-full max-w-xl">
        <h2 className="text-4xl tracking-[-.055em]">Explore the app</h2>
        <p className="mt-3 text-sm leading-relaxed text-subtle">
          {entries.length.toLocaleString("en-GB")} screens across{" "}
          {screenGroups.length} flows. Use sample details only. Some controls
          are illustrative.
        </p>
        <div className="mt-5 grid gap-3 text-sm">
          <label className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 focus-within:ring-2">
            <Search size={17} />
            <input
              type="search"
              aria-label="Search all screens"
              placeholder="Search screens, e.g. sleep"
              className="min-w-0 flex-1 py-3.5 outline-none"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label className="grid gap-1.5">
            Flow
            <select
              className="w-full rounded-xl border border-border bg-background p-3"
              value={query.trim() ? "" : group.slug}
              onChange={(event) => {
                const target = screenGroups.find(
                  (item) => item.slug === event.target.value
                )?.screens[0]
                if (target) {
                  setSlug(target.slug)
                  setQuery("")
                }
              }}
            >
              {query.trim() && <option value="">All flows</option>}
              {screenGroups.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.title} ({item.screens.length})
                </option>
              ))}
            </select>
          </label>
          <label className="grid min-w-0 gap-1.5 lg:hidden">
            {query.trim() ? `Search results (${matches.length})` : "Screen"}
            <select
              className="w-full truncate rounded-xl border border-border bg-background p-3"
              value={screen.slug}
              disabled={!matches.length}
              onChange={(event) => setSlug(event.target.value)}
            >
              {!matches.length && (
                <option>No results. Try another word.</option>
              )}
              {siblings.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div
          ref={list}
          role="group"
          aria-label="Screens"
          className="relative mt-4 hidden h-[clamp(280px,45svh,480px)] overflow-y-auto rounded-3xl bg-background p-2 lg:block"
        >
          {siblings.map((item, index) => (
            <button
              key={item.slug}
              aria-current={item.slug === screen.slug}
              onClick={() => setSlug(item.slug)}
              className="flex w-full cursor-pointer items-baseline gap-3 rounded-2xl px-3 py-3 text-left text-sm hover:bg-tint aria-current:bg-lavender aria-current:font-medium aria-current:text-brand"
            >
              <span className="min-w-6 text-xs text-subtle tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              {item.title.replace(/^\d+\s+/, "")}
            </button>
          ))}
          {!matches.length && (
            <p className="p-3 text-sm text-subtle">
              No matching screens. Try another word.
            </p>
          )}
        </div>
      </div>
      <div className={expanded ? "flex min-h-0 flex-1 flex-col" : "min-w-0"}>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="min-w-0" aria-live="polite">
            <p className="text-xs text-subtle">
              {matches.length
                ? `${group.title} · ${position + 1} / ${matches.length}`
                : "No matching screen"}
            </p>
            <h3 className="truncate font-medium">
              {matches.length ? screen.title : "Try a different search"}
            </h3>
          </div>
          <div className="flex shrink-0 gap-1">
            {desktop && (
              <PredictButton
                size="icon"
                variant="ghost"
                aria-pressed={zoomed}
                onClick={() => setZoomed(!zoomed)}
              >
                {zoomed ? "Fit" : "1:1"}
              </PredictButton>
            )}
            <PredictButton
              size="icon"
              variant="ghost"
              aria-label="Dark preview"
              aria-pressed={dark}
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </PredictButton>
            <PredictButton
              size="icon"
              variant="soft"
              aria-label={expanded ? "Exit full screen" : "Full screen"}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <Minimize2 /> : <Maximize2 />}
            </PredictButton>
          </div>
        </div>
        <div
          ref={stage}
          className={`grid ${desktop && zoomed ? "place-items-start overflow-auto" : "place-items-center overflow-hidden"} rounded-[40px] bg-gradient-to-b from-lavender to-background p-4 shadow-surface ${expanded ? "flex-1" : desktop ? "h-[clamp(260px,45vw,660px)]" : "h-[clamp(480px,73svh,760px)]"}`}
        >
          {matches.length > 0 && (
            <div
              key={screen.slug}
              className={`overflow-hidden shadow-2xl ring-1 ring-black/10 ${desktop ? "rounded-lg" : "rounded-[32px]"} ${dark ? "app-dark" : "app-light"}`}
              style={{ width: width * scale, height: height * scale }}
              onClickCapture={(event) => {
                if (!(event.target instanceof Element)) return
                const control = event.target.closest("button,a,[role=button]")
                if (!control) return
                if (control.closest("a")) event.preventDefault()
                const label =
                  control.getAttribute("aria-label") ??
                  control.textContent?.trim() ??
                  ""
                const target =
                  screen.slug === "onboarding-3-find-your-test" &&
                    label === "Continue"
                    ? "onboarding-4-what-predict-keeps"
                    : destinations[label]
                if (typeof target === "string") {
                  setQuery("")
                  setSlug(target)
                }
              }}
              onSubmitCapture={(event) => event.preventDefault()}
            >
              <div style={{ zoom: scale }}>
                <AppScaledProvider scaled={scale !== 1}>
                  <Component />
                </AppScaledProvider>
              </div>
            </div>
          )}
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <PredictButton
            size="md"
            variant="soft"
            disabled={position <= 0}
            onClick={() => setSlug(matches[position - 1]!.screen.slug)}
          >
            <ArrowLeft size={16} />
            Previous
          </PredictButton>
          <PredictButton
            size="md"
            disabled={position >= matches.length - 1}
            onClick={() => setSlug(matches[position + 1]!.screen.slug)}
          >
            Next
            <ArrowRight size={16} />
          </PredictButton>
        </div>
      </div>
    </div>
  )
}
