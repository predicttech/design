"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Menu, ChevronRight } from "lucide-react"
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
  const { reset } = useClinic()
  const patient = path.startsWith("/patient/")
  const main = patient
    ? {
        Today: "patient/today",
        Plan: "patient/plan",
        Progress: "patient/progress",
        Care: "patient/care",
      }
    : {
        Clinic: "clinic",
        Patients: "patients",
        Reports: "reports",
        Plans: "treatment",
      }
  return (
    <header className="bg-background">
      <div className="frame flex h-16 items-center justify-between gap-2">
        <Link
          href={patient ? "/patient/today" : "/clinic"}
          className="flex items-center gap-2 text-[15px] font-semibold tracking-[.11em]"
        >
          <Image
            src="/predict-mark.svg"
            width={21}
            height={24}
            alt=""
            unoptimized
          />
          PREDICT
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {Object.entries(main).map(([label, to], i) => (
            <Link
              key={to}
              href={"/" + to}
              className={`rounded-full px-2 py-2 hover:bg-tint md:px-5 ${i >= 2 ? "hidden sm:block" : ""} ${path === "/" + to || path.startsWith("/" + to + "/") ? "bg-lavender font-medium text-brand" : ""}`}
            >
              {label}
            </Link>
          ))}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  aria-label="Open navigation"
                  size="icon"
                  variant="ghost"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent className="w-[92%] gap-3 overflow-y-auto p-6">
              <SheetTitle>Predict</SheetTitle>
              <SheetDescription>
                Demo workspace · Use fictional data only.
              </SheetDescription>
              {Object.entries(sections).map(([section, links]) => (
                <section key={section}>
                  <h2 className="my-2 text-sm font-semibold text-brand">
                    {section}
                  </h2>
                  {Object.entries(links).map(([to, label]) => (
                    <Link
                      prefetch={false}
                      onClick={() => setOpen(false)}
                      key={to}
                      href={"/" + to}
                      className="flex min-h-11 items-center justify-between border-b border-foreground/10 text-sm hover:text-brand"
                    >
                      {label}
                      <ChevronRight size={16} />
                    </Link>
                  ))}
                </section>
              ))}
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
        </nav>
      </div>
    </header>
  )
}
