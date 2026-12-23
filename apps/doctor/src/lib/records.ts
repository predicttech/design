import type { State } from "./workflow"

// Keep the editable demo chart separate from the clinic and appointment roster.
const chartFields =
  /^(editNotes|stopped|reviewed|reviewNote|afterVisit|afterSent|messages|message|rxIssued|allergy|reaction|drug|dose|unit|form|course|instructions|findDrug|findExercise|exercise.*|diet.*|target\d+|meals?|meal\d+|share\d+|time\d+|S0(39|40|41).*)$/
export function openChart(next: State, name: string) {
  const previous = String(next.original || "Rohan K.")
  const fields = Object.keys(next).filter((k) => chartFields.test(k))
  next["chart:" + previous] = JSON.stringify(
    Object.fromEntries(fields.map((k) => [k, next[k]]))
  )
  for (const key of fields) next[key] = ""
  Object.assign(next, JSON.parse(String(next["chart:" + name] || "{}")))
  next.original = name
  next.patient = String(next["name:" + name] || name)
  next.editName = next.patient
  next.findPatient = ""
  if (!next.meals) next.meals = 4
}

export function invitations(data: State): string[] {
  return Object.keys(data)
    .filter((k) => k.startsWith("invite:") && !data["removed:" + k.slice(7)])
    .map((k) => k.slice(7))
}

// The demo calendar is anchored to Friday 18 December, independent of the device clock.
export const clinicDay = "Fri 18 Dec"

export function visitMinutes(time: string) {
  const match = /^(\d{1,2}):(\d{2}) (am|pm)$/i.exec(time)
  if (!match) return Infinity
  return (
    ((Number(match[1]) % 12) + (match[3]?.toLowerCase() === "pm" ? 12 : 0)) *
      60 +
    Number(match[2])
  )
}

export function saveBooking(next: State) {
  next.savedVisit = true
  next.savedDay = next.deskDay ?? clinicDay
  next.savedTime = next.deskTime ?? "10:30 am"
  next.savedPatient = next.bookingName || "Asha Menon"
  if (next.savedPatient === "Asha Menon" && next.savedDay === clinicDay)
    next.ashaStatus = next.savedTime + " · Check due"
}
