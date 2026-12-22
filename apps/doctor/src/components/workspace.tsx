"use client"

import { openChart, invitations } from "@/src/lib/records"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { ChevronRight, Check } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Card } from "@workspace/ui/components/card"
import { transition, type Workflow, type Action } from "@/src/lib/workflow"
import { useClinic } from "./session"
import { Content, Icon, Row, selected } from "./blocks"
import {
  FormFields,
  forms,
  initials,
  mealTotal,
  PatientSearch,
  patients,
  Summary,
  days,
} from "./forms"

const danger =
  /^(stop (protocol|block)|remove$|delete |cancel it|discard draft|end plan|withdraw consent)/i
function download(rows: string[][], json: boolean) {
  const content = json
    ? JSON.stringify(rows, null, 2)
    : rows
        .map((r) => r.map((s) => '"' + s.replaceAll('"', '""') + '"').join(","))
        .join("\n")
  const blob = new Blob([content], {
    type: json ? "application/json" : "text/csv",
  })
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = "predict-demo." + (json ? "json" : "csv")
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
export function Workspace({ page: p }: { page: Workflow }) {
  const { data, update, reset } = useClinic()
  const router = useRouter()
  const [notice, setNotice] = useState("")
  const id = p.key
  const clinic = id === "D004"
  const list = id === "S0363"
  const search = ["D006", "S0373"].includes(id)
  const profile = ["D030", "D037"].includes(id)
  const patient = String(data.patient || "Rohan K.")
  const visit = String(data.visit || "Asha Menon")
  const filter = String(data["D004:Friday, 18 December"] || "All visits")
  function show(text: string) {
    if (id === "S0376" && text === p.subtitle)
      return data.permission
        ? "The demo invitation is ready. The patient chooses what to share."
        : "Share this invitation code directly with the patient."
    if (id === "D010" && data.savedVisit) {
      if (text === "Friday 18 Dec") return String(data.savedDay)
      if (text === "10:30 am") return String(data.savedTime)
      if (text === "Asha Menon") return String(data.savedPatient || text)
    }
    if (text === "RK" && !list) return initials(patient)
    if (text === "AM" && !clinic) return initials(visit)
    if (text === "Send to Rohan") return "Send to " + patient.split(" ")[0]
    if (text === "Messaging" && id === "S0384") return "Permission"
    if (text === "Permission required" && id === "S0384")
      return data.show_messages ? "Agreed" : "Off"
    if (text === "01" && id === "D103")
      return String(data.setNumber || 1).padStart(2, "0")
    if (text === "Set 1" && id === "D104") return "Set " + (data.setNumber || 1)
    if (text === "12 Nov · Waiting 13 days" && data.reviewed)
      return "12 Nov · Reviewed"
    if (text === "None recorded here" && data.allergy)
      return String(data.allergy)
    if (text === "Squat" && data.exercise) return String(data.exercise)
    if (text === "Knee assessment" && id === "D057" && data.base)
      return String(data.base)
    if (text === "Shivam K." && data.shivam) return String(data.shivam)
    if (text.startsWith("$")) return String(data[text.slice(1)] ?? "")
    if (id === "D005" && text === "Asha Menon")
      return String(data.bookingName || text)
    if (id === "S0376" && text === "Sent" && !data.permission)
      return "Code only"
    if (id === "S0376" && text === "Neha R.")
      return String(data.invited || text)
    if (["D015", "D016"].includes(id) && text === "15 minutes")
      return (data.duration || 15) + " minutes"
    if (text === "09:00 to 17:00")
      return (data.opens || "09:00") + " to " + (data.closes || "17:00")
    if (text === "2 × 10" || text === "2 sets × 10 repetitions")
      return (data.sets || 2) + " × " + (data.reps || 10)
    if (text === "138°" && (data.recordedAngle || data.angle))
      return (data.recordedAngle || data.angle) + "°"
    if (
      text === "1 / 10" &&
      (data.recordedPain !== undefined || data.painScore)
    )
      return (data.recordedPain ?? data.painScore) + " / 10"
    if (text === "Muscle gain" && data.diet) return String(data.diet)
    if (text === "Vitamin B12" && data.drug) return String(data.drug)
    return text
      .replaceAll(
        "Predict Test Clinic",
        String(data.clinic || "Predict Test Clinic")
      )
      .replaceAll("Dr Priya Shah", String(data.clinician || "Dr Priya Shah"))
      .replaceAll("Rohan K.", list || search ? "Rohan K." : patient)
      .replaceAll("Asha Menon", clinic || search ? "Asha Menon" : visit)
  }
  const run = (action: Action, group = id + ":option") => {
    const label = action.label
    if (id === "S0384" && label === "Send") {
      if (!data.show_messages) {
        router.push("/patients/messages?step=messaging-is-unavailable")
        return
      }
      if (!String(data.message || "").trim()) {
        setNotice("Write a message first.")
        return
      }
      update({
        messages: [data.messages, data.message].filter(Boolean).join("\n"),
        message: "",
      })
      return
    }
    if (label === "Sign out") {
      reset()
      return
    }
    const result = transition(data, action)
    const next = result.state
    let href = result.href
    if (result.notice) {
      setNotice(result.notice)
      return
    }
    setNotice("")
    if (!href) next[group] = label
    if (clinic && label === "Book") next.bookingName = "Asha Menon"
    if (
      id === "D001" &&
      label === "Sign in" &&
      !String(data.doctor ?? "Demo doctor").trim()
    )
      href = "/sign-in?step=sign-in-unsuccessful"
    if (
      id === "D018" &&
      label === "Join with this code" &&
      String(data.code ?? "CL7K9M") !== "CL7K9M"
    ) {
      setNotice("Check the demo invitation code.")
      return
    }
    if (
      id === "S0370" &&
      label.startsWith("Send") &&
      !String(data.afterVisit || "").trim()
    ) {
      setNotice("Enter an after-visit note.")
      return
    }
    if (id === "S0370" && label === "Retest Vitamin D in March")
      next.afterVisit = label
    if (
      id === "S0401" &&
      label === "Continue" &&
      !String(data.drug || "").trim()
    ) {
      setNotice("Enter the medicine name.")
      return
    }
    if (
      id === "S0405" &&
      label === "Record allergy" &&
      !String(data.allergy || "").trim()
    ) {
      setNotice("Enter the medicine name.")
      return
    }
    if (
      id === "S0408" &&
      label === "Add to draft" &&
      (!(Number(data.exerciseSets ?? 3) > 0) ||
        !(Number(data.exerciseReps ?? 10) > 0))
    ) {
      setNotice("Enter positive sets and repetitions.")
      return
    }
    if (id === "S0413" && label.startsWith("Next")) {
      for (let i = 0; i <= 6; i += 2)
        if (
          data["target" + i] &&
          data["target" + (i + 1)] &&
          Number(data["target" + i]) > Number(data["target" + (i + 1)])
        ) {
          setNotice("Check the low and high targets.")
          return
        }
    }
    if (id === "D006") next.findVisit = ""
    if (id === "D061" || id === "D062" || id === "D078" || id === "D064") {
      if (label === "Clear filters") next.librarySearch = ""
      if (
        ["Quad set", "Heel slide", "Straight-leg raise", "Knee bend"].includes(
          label
        )
      )
        next.task = label
    }
    if (["D119", "D134"].includes(id) && !href) next.finding = label
    if (id === "D057" && /^(Add|Remove)/.test(label))
      next.taskCount = Math.max(
        1,
        Number(data.taskCount || 2) + (label.startsWith("Add") ? 1 : -1)
      )
    if (id === "D142" && ["CBC", "X-ray", "MRI", "Surgeon"].includes(label))
      Object.assign(next, {
        order: label,
        orderIdentity: false,
        orderReviewed: false,
      })
    if (id === "D142" && href?.includes("prescription-signed"))
      next.issued = String(data.order || "Imaging order")
    if (id === "D157" && /^[123] set/.test(label)) next.sets = label[0]!
    if (id === "D016" && /^\d+$/.test(label)) next.duration = label
    if (id === "D159" && label.startsWith("Toggle "))
      next["D159" + label.slice(7, 10)] = !data["D159" + label.slice(7, 10)]
    if (
      (id === "S0380" && label === "Message Anita") ||
      label === "Message patient"
    )
      href = "/patients/messages"
    if (id === "S0604" && label === "Edit plan")
      href = "/patients/nutrition?step=choose-a-diet-type"
    if (id === "S0605" && label === "Assign exercise")
      href = "/patients/exercise?step=choose-an-exercise"
    if (id === "S0606" && label === "New prescription")
      href = "/patients/medicines?step=find-a-medicine"
    if (id === "S0613" && label === "Save changes")
      next.shivam = data.editName || "Shivam K."
    if (id === "S0396" && label.endsWith(" Stop"))
      href = "/patients/medicines?step=stop-vitamin-d"
    if (id === "S0404" && label === "Stop") {
      next.stopped = true
      href = "/patients/medicines"
    }
    if (id === "S0404" && label === "New prescription")
      href = "/patients/medicines?step=find-a-medicine"
    if (id === "S0405" && label.startsWith("No known"))
      next.allergy = "No known drug allergies"
    if (id === "S0376" && label === "Send again") {
      setNotice(
        data.permission
          ? "Demo invitation renewed."
          : "WhatsApp permission is required."
      )
      return
    }
    if (id === "S0384" && ["Add", "Message"].includes(label)) {
      document.querySelector<HTMLInputElement>('input[name="message"]')?.focus()
      return
    }
    if (label === "Copy link") {
      navigator.clipboard?.writeText(location.origin + "/display").then(
        () => setNotice("Display link copied."),
        () => setNotice("Copy the display address from your browser.")
      )
      return
    }
    if (/^Call |call 112|emergency/i.test(label) && !href) {
      setNotice("Demo only. No call was placed.")
      return
    }
    if (
      clinic &&
      ["Asha Menon", "Ramesh Iyer", "Open cleared patient"].includes(label)
    ) {
      next.visit = label === "Ramesh Iyer" ? label : "Asha Menon"
      next.visitName = next.visit
    }
    if (id === "D006" && href === "/bookings") next.bookingName = label
    if (id === "D007" && label === "Save") {
      if (!data.newName || !data.newPhone) {
        setNotice("Enter a name and phone number to book this visit.")
        return
      }
      next.bookingName = data.newName
    }
    if (["D005", "D007"].includes(id) && label === "Save") {
      next.savedVisit = true
      next.savedDay = String(data.deskDay)
      next.savedTime = String(data.deskTime)
      next.savedPatient = String(next.bookingName || "Asha Menon")
    }
    if (id === "D005" && label === "Save" && next.savedPatient === "Asha Menon")
      next.ashaStatus = String(data.deskTime) + " · Check due"
    if (id === "D010" && label === "Cancel it") {
      if (data.savedVisit && data.savedPatient !== "Asha Menon")
        next.ashaStatus = String(data.ashaStatus)
      next.savedVisit = false
      next.savedPatient = ""
    }
    if (profile && label.startsWith("Save")) {
      if (!data[id + "consent"]) {
        setNotice("Confirm consent and identity before saving.")
        return
      }
      next.visit = String(data.visitName || visit)
    }
    if (
      id === "D016" &&
      label.startsWith("Save") &&
      String(data.opens || "09:00") >= String(data.closes || "17:00")
    ) {
      setNotice("Closing time must be after opening time.")
      return
    }
    if (id === "D112" && label === "Save session") {
      next.recordedAngle = data.angle || 138
      next.recordedPain = data.painScore ?? 2
    }
    if (id === "D021" && !href) next.updateStatus = label
    if (id === "D090" && label === "All reviewed")
      Object.assign(next, { safety1: true, safety2: true, safety3: true })
    if (id === "D104" && label === "Repeat set")
      next.setNumber = Number(data.setNumber || 1) + 1
    if (
      id === "D106" &&
      (Number(data.painScore) < 0 || Number(data.painScore) > 10)
    ) {
      setNotice("Enter a score from 0 to 10.")
      return
    }
    if (id === "D112" && label === "Save session") next.sessionSaved = true
    if (id === "D131" && href?.includes("signed-report"))
      next.signed = String(data.diagnosis || "Signed by Dr Priya Shah")
    if (id === "D155" && href?.includes("approved-plan"))
      next.planStatus = "Approved"
    if (id === "D168" && label === "End plan") next.planStatus = "Ended"
    if (
      label.startsWith("Download raw") ||
      label === "Download JSON" ||
      label === "Export session"
    )
      download(
        p.blocks.flatMap((b) => (b.kind === "details" ? b.rows : [])),
        label.includes("JSON")
      )
    if ((label === "Print or save PDF" && !href) || label === "Export PDF")
      window.print()
    if (/^Copy code/.test(label)) {
      navigator.clipboard?.writeText(id === "D022" ? "AS7N2K" : "CL7K9M").then(
        () => setNotice("Code copied."),
        () => setNotice("Select the invitation code to copy it.")
      )
      return
    }
    if (label === "Ask PREDICT") href = "/patient/ask"
    if (
      (list || id === "S0373") &&
      (patients.includes(label) || invitations(data).includes(label))
    ) {
      openChart(next, label)
      href = "/patients/overview"
    }
    if (
      ["S0375", "S0378", "S0592"].includes(id) &&
      /Make invite|Send invite/.test(label)
    ) {
      if (
        !data.inviteName ||
        !data.birth ||
        !/^\+?\d{7,15}$/.test(
          String(data.invitePhone || "").replace(/[ -]/g, "")
        )
      ) {
        setNotice("Check the patient’s name, phone number and birth date.")
        return
      }
      next.invited = data.inviteName
      next["invite:" + data.inviteName] = data.invitePhone!
      next["removed:" + data.inviteName] = false
      next.permission = !!data[id + "consent"]
      next.inviteName = ""
      next.invitePhone = ""
      next.birth = ""
      next[id + "consent"] = false
      href = "/patients/invite?step=invitation-ready"
    }
    if (id === "S0387" && label === "Save changes") {
      next["name:" + String(data.original || patient)] = String(
        data.editName || patient
      )
      next.patient = String(data.editName || patient)
    }
    if (id === "S0389" && label === "Remove") {
      next["removed:" + String(data.original || patient)] = true
      openChart(
        next,
        patients.find((name) => !next["removed:" + name]) || "New patient"
      )
    }
    if (label === "Mark as reviewed") next.reviewed = true
    if (id === "S0370" && label.startsWith("Send"))
      next.afterSent = data.afterVisit || "Note sent"
    if (id === "S0397" && label.startsWith("Vitamin")) {
      next.drug = label.split(" Supplement")[0] || label
      href = "/patients/medicines?step=dose-and-timing"
    }
    if (id === "S0401" && label === "Continue")
      href = "/patients/medicines?step=dose-and-timing"
    if (
      id === "S0398" &&
      label === "Add to draft" &&
      !(Number(data.dose) > 0)
    ) {
      setNotice("Enter a dose greater than zero.")
      return
    }
    if (id === "S0399" && label.startsWith("Issue"))
      next.rxIssued = data.drug || "Vitamin B12"
    if (id === "S0407" && label.includes(" Add")) {
      next.exercise = label.split(" ")[0] || "Squat"
      href = "/patients/exercise?step=set-up-the-squat"
    }
    if (id === "S0409" && label.startsWith("Issue"))
      next.exerciseIssued = data.exercise || "Squat"
    if (id === "S0412" && !href) next.diet = label
    if (id === "S0414" && label.startsWith("Next") && mealTotal(data) !== 100) {
      setNotice("Meal shares must add up to 100%.")
      return
    }
    if (id === "S0415" && label.startsWith("Approve"))
      next.dietIssued = data.diet || "Muscle gain"
    update(next)
    if (href) {
      router.push(href)
      window.scrollTo(0, 0)
    } else if (!action.effects && !group.includes(":choice"))
      setNotice(label + " selected.")
  }
  const excluded = (a: Action) => {
    if (id === "S0396" && data.stopped && a.label.endsWith(" Stop")) return true
    if (id === "S0404" && a.label.endsWith(" Stop")) return true
    if (id === "S0370" && a.label.startsWith("What I want")) return true

    if (id === "S0384" && ["Message", "Add", "Messages"].includes(a.label))
      return true
    if (
      id === "S0397" &&
      a.label.startsWith("Vitamin") &&
      data.findDrug &&
      !a.label.toLowerCase().includes(String(data.findDrug).toLowerCase())
    )
      return true
    if (
      id === "S0407" &&
      a.label.endsWith(" Add") &&
      data.findExercise &&
      !a.label.toLowerCase().includes(String(data.findExercise).toLowerCase())
    )
      return true
    if (a.href || a.effects) return false
    if (forms[id]?.some(([name]) => name === a.label)) return true
    if (["S0398", "S0408", "D159"].includes(id) && days.includes(a.label))
      return true
    return (
      profile ||
      search ||
      id === "S0414" ||
      id === "D106" ||
      id === "D105" ||
      id === "D001" ||
      id === "S0375" ||
      id === "S0378" ||
      id === "S0592" ||
      id === "S0387"
    )
  }
  const promoted =
    /^(Save and link to visit|Save new version|Block complete|Remove)$/
  const actions = [
    ...p.more.filter((a) => promoted.test(a.label) && a.href),
    ...p.actions,
  ].filter((a) => !excluded(a))
  const others = p.more.filter(
    (a) =>
      !excluded(a) &&
      !promoted.test(a.label) &&
      (!clinic ||
        (a.href &&
          ![
            "Book a patient",
            "Open visit requests",
            "Open doctor app",
            "AM · Asha Menon",
            "Knee replacement",
            "Open Asha’s visit",
          ].includes(a.label)))
  )
  const choices = others.filter((a) => !a.href && !a.alternate)
  const links = others.filter((a) => a.href && !a.alternate)
  const alternates = others.filter((a) => a.alternate)
  function renderLinks(items: Action[]) {
    return (
      <div className="grid gap-x-4 gap-y-2 md:grid-cols-2 lg:grid-cols-3">
        {items.map((a, i) => (
          <button
            key={i}
            onClick={() => run(a)}
            className="flex min-h-12 items-center justify-between gap-3 rounded-[18px] border border-[var(--line)] bg-card px-4 py-3 text-left text-[15px] hover:bg-tint hover:text-brand"
          >
            {show(a.label)}
            <ChevronRight className="shrink-0 text-brand" size={16} />
          </button>
        ))}
      </div>
    )
  }
  return (
    <main className="frame pt-5 pb-16 md:pt-8">
      <div className="mb-5 flex items-center justify-between md:mb-7">
        <span className="flex items-center gap-2.5 text-xs font-semibold tracking-widest text-brand">
          <Icon name={p.icon} />
          {p.role}
        </span>
        <span
          title="Use fictional data only"
          className="rounded-full bg-lavender px-3 py-1.5 text-xs font-medium text-brand"
        >
          Fictional data
        </span>
      </div>
      <p className="text-xs font-semibold tracking-[.11em] text-brand lg:text-[13px]">
        {p.section}
      </p>
      <h1 className="mt-2 text-[30px] leading-[1.14] font-medium tracking-[-.045em] md:text-[36px] lg:text-[44px]">
        {show(p.title)}
      </h1>
      <p className="mt-2 max-w-[840px] text-base leading-snug text-subtle lg:text-lg">
        {show(p.subtitle)}
      </p>
      <div className="workspace mt-5 grid items-start gap-4 md:mt-[26px] md:grid-cols-2 md:gap-6 lg:grid-cols-[1.24fr_1fr]">
        <Card className="panel min-w-0">
          {search ? (
            <PatientSearch booking={id === "D006"} run={run} />
          ) : (
            p.blocks.map((b, i) => {
              const group =
                id +
                ":" +
                (b.kind === "choices" && b.text !== "Choose an option"
                  ? b.text
                  : "choice" + i)
              if (b.kind === "row") {
                if (
                  clinic &&
                  ((filter === "First visits" && i === 3) ||
                    (filter === "Revisits" && i === 4))
                )
                  return null
                if (list) {
                  const action = b.action
                  const name = action.label
                  if (data["removed:" + name]) return null
                  return (
                    <Row
                      key={i}
                      mark={initials(String(data["name:" + name] || name))}
                      title={String(data["name:" + name] || name)}
                      note={b.note}
                      onClick={() => run(action)}
                    />
                  )
                }
              }
              if (b.kind === "heading" && b.text === p.title) return null
              if (
                b.kind === "details" &&
                ["D061", "D062", "D078", "D064"].includes(id) &&
                data.librarySearch
              ) {
                const rows = b.rows.filter((row) =>
                  row
                    .join(" ")
                    .toLowerCase()
                    .includes(String(data.librarySearch).toLowerCase())
                )
                if (!rows.length) return <p key={i}>No matching results</p>
                b = { ...b, rows }
              }
              if (b.kind === "row" && b.text === "RK")
                b = { ...b, text: initials(patient) }
              if (id === "D001" && b.kind === "details")
                b = { ...b, rows: b.rows.filter(([k]) => k !== "Account") }
              return (
                <Content
                  key={i}
                  block={b}
                  group={group}
                  run={run}
                  show={show}
                />
              )
            })
          )}
          {clinic && data.savedVisit && data.savedPatient !== "Asha Menon" && (
            <Row
              title={String(data.savedPatient)}
              mark={initials(String(data.savedPatient))}
              note={data.savedDay + " · " + data.savedTime}
              onClick={() => {
                update({
                  visit: String(data.savedPatient),
                  visitName: String(data.savedPatient),
                })
                router.push("/visits")
              }}
            />
          )}
          {list &&
            invitations(data).map((name) => (
              <Row
                key={name}
                title={String(data["name:" + name] || name)}
                mark={initials(name)}
                note="Invited"
                onClick={() => run({ label: name })}
              />
            ))}
          {id === "S0376" && !data.permission && (
            <div className="rounded-2xl bg-lavender p-4 text-center text-xl tracking-widest text-brand">
              AS7N2K
            </div>
          )}
          {id === "S0384" && !!data.messages && (
            <p className="rounded-2xl bg-tint p-4 whitespace-pre-line">
              {data.messages}
            </p>
          )}
          {id === "D057" && <p>Tasks in template · {data.taskCount || 2}</p>}
          {["D119", "D134"].includes(id) && !!data.finding && (
            <div className="rounded-2xl bg-tint p-4">
              <strong>{data.finding}</strong>
              <p>
                {data.finding === "Range of motion"
                  ? "Knee bend · " + (data.angle || 138) + "°"
                  : data.finding === "Strength and power"
                    ? "Single-leg hop · Jump height"
                    : "Knee assessment · " + visit}
              </p>
            </div>
          )}
          <FormFields id={id} />
          <Summary id={id} />
        </Card>
        <aside className="controls flex min-w-0 flex-col gap-2.5 md:gap-3">
          <h2 className="hidden py-1 text-[18px] font-medium md:block">
            Next step
          </h2>
          {p.checks && (
            <div className="flex flex-wrap gap-2">
              {p.checks.map(([key, label]) => (
                <span
                  key={key}
                  className={
                    "flex items-center gap-1 rounded-full px-3 py-1.5 text-xs " +
                    (data[key]
                      ? "bg-lavender text-brand"
                      : "bg-tint text-subtle")
                  }
                >
                  {!!data[key] && <Check size={14} />}
                  {label}
                </span>
              ))}
            </div>
          )}
          {["D129", "D136", "D150"].includes(id) && (
            <Button className="action" onClick={() => window.print()}>
              Print or save PDF
            </Button>
          )}
          {actions.map((a, i) => (
            <Button
              key={i}
              className={
                "action " +
                (!i ? "min-h-[52px] " : "") +
                (danger.test(a.label)
                  ? "bg-danger-soft text-danger shadow-none hover:bg-danger-soft/80"
                  : "")
              }
              aria-pressed={
                !a.href && !a.effects
                  ? data[id + ":option"] === a.label
                  : undefined
              }
              variant={i ? "secondary" : "default"}
              onClick={() => run(a)}
            >
              {show(a.label)}
            </Button>
          ))}
          {p.notes?.map((s) => (
            <p className="text-sm text-subtle" key={s}>
              {s}
            </p>
          ))}
        </aside>
      </div>
      {choices.length > 0 && (
        <div className="related mt-6 flex flex-wrap gap-2">
          {choices.map((a, i) => (
            <Button
              variant="outline"
              className="h-auto min-h-10 max-w-full bg-card py-2 whitespace-normal aria-pressed:bg-lavender"
              aria-pressed={!!selected(a, data, id + ":option")}
              key={i}
              onClick={() => run(a)}
            >
              {a.label}
            </Button>
          ))}
        </div>
      )}
      {links.length > 0 && (
        <section className="related mt-7">
          <h2 className="mb-3 text-xl font-medium tracking-tight">
            Other actions
          </h2>
          {renderLinks(links)}
        </section>
      )}
      {alternates.length > 0 && (
        <details className="related mt-5">
          <summary className="mb-3 text-sm font-medium text-brand">
            Other outcomes
          </summary>
          {renderLinks(alternates)}
        </details>
      )}
      {notice && (
        <button
          role="status"
          className="fixed inset-x-4 bottom-5 z-20 mx-auto max-w-md rounded-3xl bg-brand px-6 py-4 text-sm text-white shadow-lg"
          onClick={() => setNotice("")}
        >
          {notice}
        </button>
      )}
    </main>
  )
}
