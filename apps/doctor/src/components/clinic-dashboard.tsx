"use client"

import "./clinic-dashboard.css"
import { Paged } from "./paged"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import {
  Sheet,
  SheetTrigger,
  SheetTitle,
  SheetContent,
  SheetDescription,
} from "@workspace/ui/components/sheet"
import {
  ArrowUpRight,
  CalendarDays,
  CalendarClock,
  Ellipsis,
  Users,
  UserRoundPlus,
  History,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Plus,
  Settings2,
  Stethoscope,
  UserRoundCheck,
} from "lucide-react"
import { GlassCard } from "@workspace/ui/components/liquid-glass/glass-card"
import { GlassTabs } from "@workspace/ui/components/liquid-glass/glass-tabs"
import {
  GlassSurfaceCard,
  SurfaceCard,
} from "@workspace/ui/predict/app/surface-card"
import { PredictButton } from "@workspace/ui/predict/app/predict-button"
import { clinicDay, visitMinutes } from "@/src/lib/records"
import type { Action, Workflow } from "@/src/lib/workflow"
import { Avatar, photos } from "./imagery"
import { useClinic } from "./session"
import { initials } from "./forms"

const tools = [
  { label: "Exercise library", photo: photos.movement },
  { label: "Base protocols", photo: photos.practice },
  { label: "Templates", photo: photos.tablet },
]

type Props = {
  links: Action[]
  alternates: Action[]
  page: Workflow
  run: (action: Action, group?: string) => void
  show: (value: string) => string
}

export function ClinicDashboard({ page, run, show, links, alternates }: Props) {
  const [more, setMore] = useState(false)
  const [view, setView] = useState("Schedule")
  const { data } = useClinic()
  const [date, clinic] = show(page.subtitle).split(" · ")
  const commands = [...page.actions, ...page.more]
  const trigger = (label: string) =>
    run(commands.find((item) => item.label === label)!)
  const filters = page.blocks.find(
    (b) => b.kind === "choices" && b.text === date
  )
  const group = page.key + ":" + date
  const selected = String(data[group] || "All visits")
  const rows = page.blocks.flatMap((b) => (b.kind === "row" ? [b] : []))
  const visits = rows.map((b) => {
    const [time, status] = show(b.note || "").split(" · ")
    const cancelled = time === "Appointment cancelled"
    return {
      name: b.action.label,
      time: cancelled ? "—" : time,
      status: cancelled ? time : status,
      first: status === "First visit",
      open: () => run(b.action),
    }
  })
  if (
    data.savedVisit &&
    data.savedDay === clinicDay &&
    data.savedPatient &&
    data.savedPatient !== "Asha Menon"
  ) {
    const name = String(data.savedPatient)
    const existing = visits.find((item) => item.name === name)
    if (existing) existing.time = String(data.savedTime)
    else
      visits.push({
        name,
        time: String(data.savedTime),
        first: true,
        status: "First visit",
        open: () => run({ label: name, href: "/visits" }),
      })
  }
  visits.sort((a, b) => visitMinutes(a.time || "") - visitMinutes(b.time || ""))
  const byFilter = (label: string) =>
    visits.filter(
      (v) => label === "All visits" || (label === "First visits") === v.first
    )
  const filtered = byFilter(selected)
  // Page through visits when the available space cannot fit all of the rows.
  const listRef = useRef<HTMLDivElement>(null)
  const [capacity, setCapacity] = useState(2)
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.height > 0)
        setCapacity(Math.max(1, Math.floor(entry.contentRect.height / 50)))
    })
    observer.observe(list)
    return () => observer.disconnect()
  }, [])
  const pageCount = Math.ceil(filtered.length / capacity)
  const current = Math.max(0, Math.min(index, pageCount - 1))
  const due = visits.filter((v) => v.status === "Check due").length
  const menuItem = (a: Action) => (
    <button
      key={a.label}
      className="flex w-full items-center justify-between gap-3 border-b border-black/5 py-3.5 text-left text-[15px] hover:text-brand"
      onClick={() => {
        setMore(false)
        run(a)
      }}
    >
      {show(a.label)}
      <ChevronRight size={17} />
    </button>
  )
  return (
    <>
      <div className="clinic-title">
        <h1>{page.title}</h1>
        <p className="flex min-w-0 items-center gap-2 text-subtle">
          <CalendarDays size={16} className="shrink-0" />
          {date}
          <span className="size-1 shrink-0 rounded-full bg-foreground/30" />
          <span className="truncate">{clinic}</span>
        </p>
        <div className="clinic-actions flex items-center gap-2">
          <Sheet open={more} onOpenChange={setMore}>
            <SheetTrigger
              aria-label="More clinic actions"
              title="More clinic actions"
              className="nav-icon"
            >
              <Ellipsis size={20} />
            </SheetTrigger>
            <SheetContent className="workspace-sheet gap-2 rounded-l-[30px] bg-white/95 p-6 backdrop-blur-xl">
              <SheetTitle className="text-2xl tracking-tight">
                Clinic actions
              </SheetTitle>
              <SheetDescription>
                Demo workspace · Use fictional data only
              </SheetDescription>
              <Paged label="clinic actions">
                {data.savedVisit && (
                  <div className="rounded-2xl bg-lavender p-4 text-sm text-brand">
                    <strong>
                      Visit saved · {data.savedPatient || "Asha Menon"}
                    </strong>
                    <div>
                      {data.savedDay} · {data.savedTime} IST
                    </div>
                    <div>
                      {data.savedClinic} · {data.savedDoctor}
                    </div>
                  </div>
                )}
                {page.actions
                  .filter((a) => a.label === "Clinic settings")
                  .map(menuItem)}
                {links.map(menuItem)}
                <h2 className="text-sm font-medium text-brand">
                  Other outcomes
                </h2>
                {alternates.map(menuItem)}
              </Paged>
            </SheetContent>
          </Sheet>
          <button
            className="nav-icon clinic-settings"
            aria-label="Clinic settings"
            title="Clinic settings"
            onClick={() => trigger("Clinic settings")}
          >
            <Settings2 size={20} />
          </button>
          <PredictButton
            size="md"
            aria-label="Book visit"
            onClick={() => trigger("Book")}
            className="gap-1.5"
          >
            <Plus />
            Book<span className="-ml-0.5 max-[420px]:hidden">visit</span>
          </PredictButton>
        </div>
      </div>
      <div className="clinic-grid" data-view={view}>
        <GlassTabs
          className="clinic-switch"
          value={view}
          options={["Schedule", "Clinic tools"].map((label) => ({
            value: label,
            label,
          }))}
          onValueChange={setView}
          aria-label="Dashboard view"
        />
        <GlassSurfaceCard tint={0.74} blur={14} className="schedule-panel">
          <div className="schedule-heading flex items-center justify-between">
            <h2>Schedule</h2>
            {pageCount > 1 ? (
              <div className="flex items-center gap-1 text-xs text-brand">
                <button
                  aria-label="Previous visits"
                  className="grid size-8 place-items-center rounded-full bg-lavender disabled:opacity-40"
                  disabled={!current}
                  onClick={() => setIndex(current - 1)}
                >
                  <ChevronLeft size={16} />
                </button>
                <span aria-live="polite">
                  {current + 1} / {pageCount}
                </span>
                <button
                  aria-label="Next visits"
                  className="grid size-8 place-items-center rounded-full bg-lavender disabled:opacity-40"
                  disabled={current + 1 === pageCount}
                  onClick={() => setIndex(current + 1)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            ) : (
              <span className="flex items-center gap-1.5 text-sm text-subtle">
                <CheckCircle2 size={16} />
                {due} {due === 1 ? "check" : "checks"} due
              </span>
            )}
          </div>
          {filters?.kind === "choices" && (
            <GlassTabs
              aria-label="Filter appointments"
              className="schedule-tabs"
              value={selected}
              onValueChange={(label) => {
                setIndex(0)
                run(
                  filters.items.find((a) => a.label === label)!,
                  group
                )
              }}
              options={filters.items.map((a) => {
                const Symbol =
                  a.label === "All visits"
                    ? Users
                    : a.label === "First visits"
                      ? UserRoundPlus
                      : History
                return {
                  value: a.label,
                  "aria-label": a.label,
                  label: (
                    <span className="visit-metric">
                      <Symbol size={19} />
                      <span>{a.label}</span>
                      <strong>{byFilter(a.label).length}</strong>
                    </span>
                  ),
                }
              })}
            />
          )}
          {data.savedVisit && (
            <div
              role="status"
              className="saved-visit rounded-2xl bg-lavender/60 text-brand"
            >
              <button
                className="flex w-full items-center gap-1 text-left whitespace-nowrap"
                onClick={() => setMore(true)}
              >
                <CheckCircle2 size={15} className="shrink-0" />
                <span className="saved-label">Visit saved ·</span>
                <span>{data.savedDay}</span> · {data.savedTime} IST
                <span className="saved-name truncate">
                  {" "}
                  · {data.savedPatient || "Asha Menon"}
                </span>
                <ChevronRight className="ml-auto shrink-0" size={14} />
              </button>
            </div>
          )}
          <div ref={listRef} className="visit-list divide-y divide-black/[.07]">
            {filtered
              .slice(current * capacity, (current + 1) * capacity)
              .map(({ name, time, first, status, open }) => (
                <button key={name} className="visit-row" onClick={open}>
                  <span className="visit-time">{time}</span>
                  <Avatar name={name} mark={initials(name)} />
                  <strong className="visit-name truncate" title={name}>
                    {name}
                  </strong>
                  <span className={"visit-status " + (first ? "first" : "")}>
                    {status}
                  </span>
                  <ChevronRight size={18} className="visit-arrow" />
                </button>
              ))}
          </div>
          <h2 className="inbox-heading">Clinic inbox</h2>
          <div
            className="clinic-inbox grid grid-cols-2 gap-2.5"
            aria-label="Clinic inbox"
          >
            {page.blocks
              .flatMap((b) =>
                b.kind === "choices" && b !== filters ? b.items : []
              )
              .map((item, i) => {
                const Symbol = i === 0 ? UserRoundCheck : CalendarClock
                return (
                  <button
                    key={item.label}
                    className="inbox-item"
                    onClick={() => run(item)}
                  >
                    <Symbol size={20} />
                    <span>{item.label}</span>
                    <ArrowUpRight size={17} className="ml-auto max-sm:hidden" />
                  </button>
                )
              })}
          </div>
        </GlassSurfaceCard>
        <SurfaceCard
          tone="lavender"
          padding="none"
          className="assessment-card group"
        >
          <Image
            src={photos.knee}
            alt=""
            fill
            preload
            className="feature-photo"
            sizes="(min-width: 900px) 42vw, 100vw"
          />
          <button
            onClick={() => trigger("Open cleared patient")}
            className="assessment-link absolute inset-0 flex flex-col items-start justify-between text-left"
          >
            <span className="assessment-badge inline-flex items-center gap-2 rounded-full border border-white/70 glass px-4 py-2 text-xs font-medium text-brand">
              <Stethoscope size={16} />
              Predict X
            </span>
            <GlassCard
              tint={0.78}
              blur={16}
              className="assessment-caption flex w-full items-center justify-between gap-2 rounded-[24px]"
            >
              <span>
                <span className="block text-sm">Open cleared patient</span>
                <span className="assessment-name block leading-tight tracking-[-.04em]">
                  Knee assessment
                </span>
              </span>
              <span className="assessment-open grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white shadow-button transition-transform group-hover:rotate-12">
                <ArrowUpRight />
              </span>
            </GlassCard>
          </button>
        </SurfaceCard>

        <GlassSurfaceCard
          tint={0.74}
          blur={14}
          className="clinic-tools"
          role="region"
          aria-label="Clinic tools"
        >
          <h2>Clinic tools</h2>
          {tools.map(({ label, photo }) => (
            <button
              key={label}
              className="tool-link group"
              onClick={() => trigger(label)}
            >
              <span className="tool-photo">
                <Image
                  src={photo}
                  alt=""
                  fill
                  className="feature-photo"
                  sizes="(max-width: 1000px) 30vw, 96px"
                />
              </span>
              <span>{label}</span>
              <ArrowUpRight size={18} className="ml-auto shrink-0 text-brand" />
            </button>
          ))}
        </GlassSurfaceCard>
      </div>
    </>
  )
}
