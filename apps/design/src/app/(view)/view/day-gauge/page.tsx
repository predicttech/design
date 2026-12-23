import { DayGaugeDemo } from "@/registry/predict/ui/day-gauge/day-gauge-demo"

export const metadata = { title: "Day Gauge" }

export default function DayGaugePreview() {
  return (
    <main className="flex min-h-svh items-start justify-center pt-[min(13svh,115px)]">
      <DayGaugeDemo />
    </main>
  )
}
