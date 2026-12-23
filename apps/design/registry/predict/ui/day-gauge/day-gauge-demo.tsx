"use client"

import { DayGauge, type DayGaugeDay } from "@workspace/ui/predict/day-gauge"

function log(
  day: string,
  date: number,
  score: number,
  morning: number,
  snack: string,
  evening: number
): DayGaugeDay {
  return {
    day,
    date: `${date} December, 2026`,
    score,
    entries: [
      { label: "Walk", value: `${morning} Min` },
      { label: "Snack", value: snack },
      { label: "Walk", value: `${evening} Min` },
    ],
  }
}

const week = [
  log("Sunday", 20, 72, 35, "Apple", 20),
  log("Monday", 21, 64, 25, "Almonds", 30),
  log("Tuesday", 22, 81, 40, "Yogurt", 25),
  log("Wednesday", 23, 25, 40, "Roasted Chana", 40),
  log("Thursday", 24, 58, 20, "Banana", 35),
  log("Friday", 25, 76, 45, "Walnuts", 30),
  log("Saturday", 26, 92, 50, "Orange", 40),
]

export function DayGaugeDemo() {
  return <DayGauge days={week} defaultIndex={4} />
}
