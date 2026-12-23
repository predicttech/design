import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync, readdirSync, statSync } from "node:fs"
import { transition } from "../src/lib/workflow.ts"
import { openChart, saveBooking, visitMinutes } from "../src/lib/records.ts"

const read = (name) =>
  JSON.parse(
    readFileSync(new URL("../src/flows/" + name, import.meta.url), "utf8")
  )
const defaults = read("defaults.json")
const pages = new Map()
for (const file of readdirSync(new URL("../src/flows/", import.meta.url))) {
  if (!file.endsWith(".json") || file === "defaults.json") continue
  const feature = file
    .slice(0, -5)
    .replace(/^patients?-/, (prefix) => prefix.slice(0, -1) + "/")
  for (const [step, page] of Object.entries(read(file)))
    pages.set("/" + feature + (step === "index" ? "" : "?step=" + step), page)
}
function actions(page) {
  return [
    ...page.actions,
    ...page.more,
    ...page.blocks.flatMap((b) => b.items ?? b.action ?? []),
  ]
}
function click(url, label, state = defaults, occurrence = 0) {
  const a = actions(pages.get(url)).filter((a) => a.label === label)[occurrence]
  assert.ok(a, url + " missing " + label)
  return transition(state, a)
}
test("Every workflow destination and content asset exists", () => {
  const assets = new Set()
  function visit(node) {
    if (typeof node !== "object" || !node) return
    for (const [k, v] of Object.entries(node)) {
      if (k === "href" || k === "go") assert.ok(pages.has(v), "Missing " + v)
      if (k === "ref")
        assert.ok(Object.hasOwn(defaults, v), "Uninitialised " + v)
      visit(v)
    }
  }
  for (const page of pages.values()) {
    visit(page)
    assets.add("icon-" + page.icon + ".svg")
    for (const block of page.blocks) {
      if (block.kind === "image" && block.text !== "region")
        assets.add(block.text + ".png")
    }
    for (const action of actions(page)) transition(defaults, action)
  }
  for (const asset of assets)
    assert.ok(statSync(new URL("../public/" + asset, import.meta.url)).size > 0)
})
test("Slot selection follows the booking back to clinic", () => {
  const day = click("/bookings", "19").state
  const time = click("/bookings", "2:30 pm", day).state
  const saved = click("/bookings", "Save", time)
  assert.equal(saved.href, "/clinic")
  assert.equal(saved.state.savedDay, "Sat 19 Dec")
  assert.equal(saved.state.savedTime, "2:30 pm")
})
test("Incomplete safety, placement and response checks block advancement", () => {
  for (const [url, submit, label] of [
    ["/bands?step=band-placement", "Confirm all placements", "Confirmed"],
    ["/bands?step=response-check", "Ready", "Matches"],
  ]) {
    const left = click(url, label).state
    assert.ok(click(url, submit, left).notice)
    const both = click(url, label, left, 1).state
    assert.ok(click(url, submit, both).href)
  }
  assert.ok(click("/bands", "Confirm safety").notice)
})
test("Report release requires review, a reason for deferral and identity", () => {
  const url = "/reports?step=review-and-sign",
    release = "Sign and release to the patient"
  let state = defaults
  for (const label of ["Confirmed", "Defer", "Verify demo identity"])
    state = click(url, label, state).state
  assert.ok(click(url, release, state).notice)
  state = click(url, "Include a reason", state).state
  assert.ok(click(url, release, state).notice)
  state = click(url, "Verify demo identity", state).state
  assert.equal(click(url, release, state).href, "/reports?step=signed-report")
})
test("A treatment issue must be acknowledged before approval", () => {
  const url = "/treatment?step=treatment-draft"
  assert.ok(click(url, "Approve and sign").notice)
  const issues = click(url, "Review issues")
  const state = click(issues.href, "Include example reason", issues.state).state
  const draft = click(issues.href, "Acknowledge", state)
  const checked = click(draft.href, "Verify demo identity", draft.state)
  assert.equal(
    click(url, "Approve and sign", checked.state).href,
    "/treatment?step=approved-plan"
  )
})
test("A channel change invalidates delivery permission", () => {
  const url = "/prescriptions?step=write-a-prescription"
  const consent = click(url, "Record consent")
  const yes = click(consent.href, "Yes", consent.state)
  const draft = click(consent.href, "Record consent", yes.state)
  assert.equal(draft.state.channelConsent, true)
  const changed = click(url, "WhatsApp", draft.state)
  assert.equal(changed.state.channelConsent, false)
})
test("Switching charts keeps messages and issued plans with the selected patient", () => {
  const state = { ...defaults, messages: "Example", rxIssued: "Demo" }
  openChart(state, "Usha Sethi")
  assert.ok(!state.messages && !state.rxIssued)
  openChart(state, "Rohan K.")
  assert.equal(state.messages, "Example")
  assert.equal(state.rxIssued, "Demo")
})

test("Only same-day bookings update today's schedule", () => {
  const state = {
    ...defaults,
    bookingName: "Asha Menon",
    deskDay: "Sat 19 Dec",
    deskTime: "2:30 pm",
  }
  saveBooking(state)
  assert.equal(state.savedDay, "Sat 19 Dec")
  assert.equal(state.savedTime, "2:30 pm")
  assert.equal(state.ashaStatus, defaults.ashaStatus)
  state.deskDay = "Fri 18 Dec"
  saveBooking(state)
  assert.equal(state.ashaStatus, "2:30 pm · Check due")
  assert.ok(visitMinutes("11:30 am") < visitMinutes("2:30 pm"))
  assert.ok(visitMinutes("12:00 pm") < visitMinutes("2:30 pm"))
  assert.ok(visitMinutes("—") > visitMinutes("2:30 pm"))
})
