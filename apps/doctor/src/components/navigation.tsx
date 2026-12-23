"use client"

import Link from "next/link"
import { Paged } from "./paged"
import { Fragment } from "react"
import { PredictLogo } from "@workspace/ui/predict/logo"
import { GlassCard } from "@workspace/ui/components/liquid-glass/glass-card"
import { Avatar } from "./imagery"
import { Input } from "@workspace/ui/components/input"
import { usePathname } from "next/navigation"
import { useState } from "react"
import {
  Menu,
  ChevronRight,
  CalendarDays,
  Users,
  Files,
  ClipboardList,
  Search,
  HeartPulse,
  House,
  ChartNoAxesCombined,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@workspace/ui/components/sheet"
import { useClinic } from "./session"

const sections: Record<string, Record<string, string>> = {
  Clinic: {
    "sign-in": "Clinic sign-in",
    clinic: "Clinic today",
    bookings: "Book a visit",
    requests: "Visit requests",
    settings: "Clinic settings",
    updates: "Patient updates",
    visits: "Patient profile and checks",
    patients: "Patients",
    profile: "My profile",
  },
  "Patient care": {
    "patients/overview": "Patient overview",
    "patients/data": "Wearable data",
    "patients/messages": "Messages",
    "patients/invite": "Invite a patient",
    "patients/plan": "Patient plan",
    "patients/medicines": "Medicines and supplements",
    "patients/exercise": "Exercise programme",
    "patients/nutrition": "Nutrition and diet",
    "patients/dashboard": "Patient dashboard",
  },
  "Assessment and review": {
    library: "Templates and exercises",
    "body-map": "Body map & tests",
    protocols: "Tasks & protocols",
    bands: "Band setup",
    assessment: "Assessment & recording",
    reports: "Reports & sign-off",
    prescriptions: "Prescriptions & orders",
    treatment: "Treatment plans",
    assignments: "Booking & sharing",
    live: "Live assessment",
    review: "Reports & home plans",
    "follow-up": "Practice & follow-up",
    appointments: "Visit management",
    equipment: "Equipment & display",
    replies: "Home follow-up",
  },
  "Connected visit": {
    "front-desk": "Front desk",
    display: "Patient display",
    journeys: "Choose a journey",
  },
  "Patient app": {
    "patient/booking": "Access & booking",
    "patient/plan": "Today and plan",
    "patient/practice": "Home practice",
    "patient/progress": "Progress & calendar",
    "patient/reports": "Patient reports",
    "patient/care": "Care & referrals",
    "patient/requests": "Requests & replies",
    "patient/settings": "Reminders & settings",
    "patient/sharing": "Booking & sharing",
    "patient/assessment": "Reports & home plans",
    "patient/follow-up": "Practice & follow-up",
    "predict-x": "Predict X",
    runner: "Runner",
    "patient/privacy": "Sharing & privacy",
    "patient/consent": "Consent & choices",
    "patient/access": "Patient sign in",
    "patient/log": "Quick log",
    "patient/today": "Today",
    "patient/twin": "Twin and blood reports",
    "patient/devices": "Devices and readings",
    "patient/metrics": "Metric details",
    "patient/plans": "Plans",
    "patient/ask": "Predict AI",
    "patient/account": "Care and account",
    "patient/family": "Family",
  },
}
export function Navigation() {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const { data, reset } = useClinic()
  const patient = path.startsWith("/patient/")
  const [query, setQuery] = useState("")
  const main = patient
    ? [
        { label: "Today", to: "patient/today", icon: House },
        { label: "Plan", to: "patient/plan", icon: ClipboardList },
        {
          label: "Progress",
          to: "patient/progress",
          icon: ChartNoAxesCombined,
        },
        { label: "Care", to: "patient/care", icon: HeartPulse },
      ]
    : [
        { label: "Clinic", to: "clinic", icon: CalendarDays },
        { label: "Patients", to: "patients", icon: Users },
        { label: "Reports", to: "reports", icon: Files },
        { label: "Plans", to: "treatment", icon: ClipboardList },
      ]
  const matches = Object.entries(sections)
    .map(([section, links]) => ({
      section,
      links: Object.entries(links).filter(([, label]) =>
        (section + " " + label)
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      ),
    }))
    .filter((group) => group.links.length)
  const profile = patient
    ? "Rohan K."
    : String(data.clinician || "Dr Priya Shah")
  return (
    <header className="app-header">
      <div className="frame flex h-[74px] items-center justify-between gap-3 md:h-[92px]">
        <Link
          href={patient ? "/patient/today" : "/clinic"}
          aria-label="Predict home"
          className="flex items-center gap-2"
        >
          <PredictLogo className="w-[108px] text-brand sm:w-[138px]" />
          <span className="rounded-full bg-lavender/80 px-2 py-1 text-[10px] font-semibold tracking-wider text-brand uppercase max-[359px]:hidden md:max-lg:hidden">
            Demo
          </span>
        </Link>
        <nav className="primary-nav" aria-label="Main">
          <GlassCard
            blur={14}
            tint={0.68}
            className="nav-glass flex items-center gap-1 rounded-full p-1.5"
          >
            {main.map(({ label, to, icon: Symbol }) => {
              const active =
                path === "/" + to ||
                path.startsWith("/" + to + "/") ||
                (to === "clinic" &&
                  ["/bookings", "/settings", "/requests", "/updates"].includes(
                    path
                  ))
              return (
                <Link
                  key={to}
                  href={"/" + to}
                  aria-current={active ? "page" : undefined}
                  className="nav-item"
                >
                  <Symbol size={17} />
                  {label}
                </Link>
              )
            })}
          </GlassCard>
        </nav>
        <div className="flex items-center gap-2">
          {!patient && (
            <Link
              href="/patients?step=find-a-patient"
              aria-label="Find a patient"
              className="nav-icon"
            >
              <Search size={19} />
            </Link>
          )}
          <Link
            href={patient ? "/patient/account" : "/profile"}
            aria-label="My profile"
          >
            <Avatar
              name={profile}
              mark={patient ? "RK" : "PS"}
              className="profile-image"
            />
          </Link>
          <Sheet
            open={open}
            onOpenChange={(value) => {
              setOpen(value)
              if (!value) setQuery("")
            }}
          >
            <SheetTrigger
              render={
                <Button
                  aria-label="Open navigation"
                  size="icon"
                  variant="ghost"
                  className="nav-icon"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent className="workspace-sheet w-[92%] gap-3 rounded-l-[32px] border-white/80 bg-white/90 p-6 backdrop-blur-2xl">
              <SheetTitle className="text-2xl tracking-tight">
                Workspace
              </SheetTitle>
              <SheetDescription>
                Demo workspace · Use fictional data only.
              </SheetDescription>
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search workspace"
                placeholder="Search workspace"
              />
              <Paged label="workspace pages" key={query}>
                {!matches.length && <p>No matching pages</p>}
                {matches.map(({ section, links }) => (
                  <Fragment key={section}>
                    <h2 className="my-2 text-sm font-semibold text-brand">
                      {section}
                    </h2>
                    {links.map(([to, label]) => (
                      <Link
                        prefetch={false}
                        onClick={() => {
                          setOpen(false)
                          setQuery("")
                        }}
                        key={to}
                        href={"/" + to}
                        className="flex min-h-11 items-center justify-between border-b border-foreground/10 text-sm hover:text-brand"
                      >
                        {label}
                        <ChevronRight size={16} />
                      </Link>
                    ))}
                  </Fragment>
                ))}
              </Paged>
              <Button
                variant="secondary"
                onClick={() => {
                  reset()
                  setOpen(false)
                }}
              >
                Reset demo and sign out
              </Button>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
