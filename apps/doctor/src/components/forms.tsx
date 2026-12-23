"use client"

import { invitations } from "@/src/lib/records"
import { Input } from "@workspace/ui/components/input"
import { Button } from "@workspace/ui/components/button"
import { useClinic } from "./session"
import type { Action, Block, State } from "@/src/lib/workflow"
import { Details, Row } from "./blocks"

type Field = [label: string, key: string, initial?: string, type?: string]
const invite: Field[] = [
  ["Name", "inviteName"],
  ["Phone", "invitePhone", "", "tel"],
  ["Birth date", "birth", "", "date"],
]
const edit: Field[] = [
  ["Name", "editName"],
  ["Notes", "editNotes"],
]
const profile: Field[] = [
  ["Patient details", "visitName", "Ramesh Iyer"],
  ["Body measures", "measures"],
  ["The problem", "problem"],
  ["Joints and nerves", "joints"],
  ["Health and medicines", "health"],
  ["Exercise preferences", "preferences"],
]
export const forms: Record<string, Field[]> = {
  D001: [["Clinic account", "doctor", "Demo doctor"]],
  D002: [
    ["Full name", "doctor"],
    ["Demo email", "doctorEmail", "", "email"],
  ],
  D007: [
    ["Name", "newName"],
    ["Phone", "newPhone", "", "tel"],
  ],
  D015: [
    ["Clinic", "clinic", "Predict Test Clinic"],
    ["Clinician", "clinician", "Dr Priya Shah"],
  ],
  D016: [
    ["Open", "opens", "09:00", "time"],
    ["Close", "closes", "17:00", "time"],
    ["Visit length (minutes)", "duration", "15", "number"],
    ["Closed date", "closed", "2026-12-25", "date"],
  ],
  D018: [["Invitation code", "code", "CL7K9M"]],
  D021: [["Your decision note", "reply"]],
  D030: profile,
  D037: profile,
  D045: [["Falls and symptoms", "symptoms"]],
  D057: [["Template name", "base", "Knee assessment"]],
  D061: [["Search exercises", "librarySearch", "", "search"]],
  D062: [["Search exercises", "librarySearch", "", "search"]],
  D078: [["Search tasks", "librarySearch", "", "search"]],
  D105: [
    ["Knee bend (degrees)", "angle", "138", "number"],
    ["Note for this side", "sideNote"],
  ],
  D106: [["Pain score (0–10)", "painScore", "2", "number"]],
  D131: [["Your diagnosis (optional)", "diagnosis"]],
  D138: [["Reason for amendment", "amend"]],
  D142: [["Test or referral", "order", "Imaging order"]],
  D152: [
    ["Test date", "testDate", "2026-12-18", "date"],
    ["Result", "result"],
  ],
  D156: [
    ["Patient’s goal", "goal", "Return to usual activity"],
    ["Target", "target"],
    ["Follow-up", "followUp", "2027-01-17", "date"],
  ],
  D157: [
    ["Sets", "sets", "2", "number"],
    ["Repetitions", "reps", "10", "number"],
    ["Hold (seconds)", "holdTime", "10", "number"],
    ["Rest (seconds)", "rest", "30", "number"],
  ],
  D158: [["Reason for change", "changeReason"]],
  D165: [["Template name", "template"]],
  S0370: [["What I want the patient to read", "afterVisit"]],
  S0375: invite,
  S0378: invite,
  S0592: invite,
  S0387: edit,
  S0613: edit,
  S0384: [["Message", "message"]],
  S0383: [["Note (optional)", "reviewNote"]],
  S0397: [["Search medicines", "findDrug", "", "search"]],
  S0398: [
    ["Dose", "dose", "", "number"],
    ["Unit", "unit"],
    ["Form", "form"],
    ["Time", "doseTime", "08:30", "time"],
    ["Course, days", "course", "", "number"],
    ["Instructions", "instructions"],
  ],
  S0401: [["Name", "drug"]],
  S0405: [
    ["Medicine", "allergy"],
    ["Reaction (optional)", "reaction"],
  ],
  S0407: [["Search the library", "findExercise", "", "search"]],
  S0408: [
    ["Sets", "exerciseSets", "3", "number"],
    ["Reps", "exerciseReps", "10", "number"],
    ["Instructions for the patient (optional)", "exerciseNote"],
  ],
  S0413: [
    "Energy low, kcal",
    "Energy high, kcal",
    "Carbs low, g",
    "Carbs high, g",
    "Protein low, g",
    "Protein high, g",
    "Fat low, g",
    "Fat high, g",
    "Fibre min, g",
    "GI cap",
    "Polyph. min, mg",
  ].map((label, i) => [label, "target" + i, "", "number"]),
}
export function FieldInput({
  spec: [label, key, initial = "", type = "text"],
}: {
  spec: Field
}) {
  const { data, field, update } = useClinic()
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm">
      {label}
      <Input
        type={type}
        name={key}
        min={type === "number" ? 0 : undefined}
        max={key === "painScore" ? 10 : undefined}
        autoComplete="off"
        className="bg-background"
        value={String(data[key] ?? initial)}
        onChange={(e) => {
          if (key === "order")
            update({
              order: e.target.value,
              orderIdentity: false,
              orderReviewed: false,
            })
          else if (key === "diagnosis")
            update({ diagnosis: e.target.value, reportIdentity: false })
          else field(key, e.target.value)
        }}
      />
    </label>
  )
}
export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
export function mealTotal(data: State) {
  return Array.from({ length: Number(data.meals ?? 4) }, (_, i) =>
    Number(data["share" + i] ?? 25)
  ).reduce((sum, n) => sum + n, 0)
}
export function FormFields({ id }: { id: string }) {
  const { data, field } = useClinic()
  const fields = forms[id] || []
  if (id === "S0414")
    return (
      <>
        {Array.from({ length: Number(data.meals ?? 4) }, (_, i) => (
          <div
            className="meal-row grid grid-cols-2 gap-2 lg:grid-cols-3"
            key={i}
          >
            <FieldInput
              spec={[
                "Meal",
                "meal" + i,
                ["Breakfast", "Lunch", "Snack", "Dinner"][i],
              ]}
            />
            <FieldInput
              spec={[
                "Time",
                "time" + i,
                ["08:00", "13:00", "16:00", "20:00"][i],
                "time",
              ]}
            />
            <FieldInput spec={["Share, %", "share" + i, "25", "number"]} />
          </div>
        ))}
        <span>Total {mealTotal(data)}%</span>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => field("meals", Number(data.meals ?? 4) + 1)}
          >
            Add a meal time
          </Button>
          <Button
            disabled={data.meals === 1}
            variant="outline"
            onClick={() => field("meals", Number(data.meals ?? 4) - 1)}
          >
            Remove last
          </Button>
        </div>
      </>
    )
  return (
    <>
      {Array.from({ length: Math.ceil(fields.length / 2) }, (_, i) => (
        <div key={i} className="field-pair grid gap-2">
          {fields.slice(2 * i, 2 * i + 2).map((spec) => (
            <FieldInput key={spec[1]} spec={spec} />
          ))}
        </div>
      ))}
      {["S0375", "S0378", "S0592", "D030", "D037"].includes(id) && (
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            className="size-5 accent-brand"
            checked={!!data[id + "consent"]}
            onChange={(e) => field(id + "consent", e.target.checked)}
          />
          {id.startsWith("D")
            ? "Consent and identity confirmed"
            : "Permission to send by WhatsApp"}
        </label>
      )}
      {["D159", "S0408", "S0398"].includes(id) && (
        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => (
            <Button
              key={day}
              className="choice px-0 text-xs"
              variant="ghost"
              aria-pressed={!!data[id + day]}
              onClick={() => field(id + day, !data[id + day])}
            >
              {day}
            </Button>
          ))}
        </div>
      )}
    </>
  )
}

export const patients = [
  "Rohan K.",
  "Usha Sethi",
  "Suresh Sharma",
  "Anjali Bansal",
  "Vivaan Mehta",
  "Rakesh Kumar",
]
export function PatientSearch({
  booking,
  run,
  roster,
}: {
  roster?: Block[]
  booking: boolean
  run: (action: Action) => void
}) {
  const { data, field } = useClinic()
  const key = booking ? "findVisit" : "findPatient"
  const notes = new Map(
    roster?.flatMap((b) =>
      b.kind === "row" ? [[b.action.label, b.note] as const] : []
    )
  )
  const list = booking
    ? ["Asha Menon", "Ramesh Iyer"]
    : [...patients, ...invitations(data)]
  const matches = list.filter(
    (name, i) =>
      !data["removed:" + name] &&
      (
        String(data["name:" + name] || name) +
        " PR-DEMO" +
        (i + 1) +
        " " +
        String(data["invite:" + name] || "")
      )
        .toLowerCase()
        .includes(String(data[key] || "").toLowerCase())
  )
  return (
    <>
      <Input
        type="search"
        aria-label="Search patients"
        placeholder="Search by name, study ID or phone"
        value={String(data[key] || "")}
        onChange={(e) => field(key, e.target.value)}
      />
      {matches.length === 0 && <p>No matching patients</p>}
      {matches.map((name) => (
        <Row
          key={name}
          title={String(data["name:" + name] || name)}
          mark={initials(name)}
          note={
            booking
              ? "Select patient"
              : roster
                ? notes.get(name) || "Invited"
                : "Open patient chart"
          }
          onClick={() => {
            field(key, "")
            run({
              label: name,
              href: booking ? "/bookings" : "/patients/overview",
            })
          }}
        />
      ))}
    </>
  )
}
export function initials(name: string) {
  return name
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
}
export function Summary({ id }: { id: string }) {
  const { data } = useClinic()
  const rows: string[][] = []
  if (["D155", "D160", "D167", "D162"].includes(id)) {
    if (data.goal) rows.push(["Goal", String(data.goal)])
    if (data.target) rows.push(["Target", String(data.target)])
    if (data.followUp) rows.push(["Follow-up", String(data.followUp)])
    const active = days.filter((day) => data["D159" + day])
    if (active.length) rows.push(["Scheduled days", active.join(", ")])
  }
  if (["S0399", "S0400"].includes(id) && data.dose)
    rows.push([
      String(data.drug || "Vitamin B12"),
      [data.dose, data.unit, data.form, data.doseTime, data.instructions]
        .filter(Boolean)
        .join(" · "),
    ])
  if (["S0409", "S0410"].includes(id))
    rows.push([
      String(data.exercise || "Squat"),
      (data.exerciseSets || 3) + " × " + (data.exerciseReps || 10),
    ])
  if (["S0415", "S0416"].includes(id)) {
    for (let i = 0; i < Number(data.meals ?? 4); i++)
      rows.push([
        String(
          data["meal" + i] ||
            ["Breakfast", "Lunch", "Snack", "Dinner"][i] ||
            "Meal"
        ),
        String(data["share" + i] ?? 25) + "%",
      ])
    forms.S0413?.forEach(([label, key]) => {
      if (data[key]) rows.push([label, String(data[key])])
    })
  }
  if (id === "D021" && data.updateStatus)
    rows.push(["Decision", String(data.updateStatus)])
  if (["S0364", "S0395"].includes(id)) {
    if (data.reviewed) rows.push(["Report", "Reviewed"])
    if (data.afterSent) rows.push(["After-visit note", String(data.afterSent)])
    if (data.rxIssued) rows.push(["Medicines", String(data.rxIssued)])
    if (data.exerciseIssued)
      rows.push(["Exercise", String(data.exerciseIssued)])
    if (data.dietIssued) rows.push(["Nutrition", String(data.dietIssued)])
  }
  if (["D116", "D119", "D134", "D136", "D137"].includes(id) && data.signed)
    rows.push(["Released report", String(data.signed)])
  if (["D140", "D146", "D148"].includes(id) && data.order)
    rows.push(["Requested", String(data.order)])
  if (id === "D154" && data.planStatus)
    rows.push(["Plan", String(data.planStatus)])
  return rows.length ? <Details rows={rows} /> : null
}
