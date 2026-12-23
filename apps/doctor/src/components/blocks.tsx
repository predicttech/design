"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Check, ChevronRight } from "lucide-react"
import type { Action, Block, State } from "@/src/lib/workflow"
import { textParts } from "@/src/lib/pagination"
import { Avatar } from "./imagery"
import { useClinic } from "./session"

export function Icon({ name }: { name: string }) {
  return (
    <span className="inline-grid size-8 shrink-0 place-items-center rounded-full bg-lavender">
      <Image
        src={"/icon-" + name + ".svg"}
        width={18}
        height={18}
        alt=""
        unoptimized
      />
    </span>
  )
}

export function Row({
  title,
  note,
  mark,
  onClick,
  checked,
}: {
  title: string
  note?: string
  mark: string
  onClick: () => void
  checked?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={checked}
      className="record-row flex min-h-[72px] w-full items-center gap-4 rounded-[20px] px-3 py-3 text-left transition-colors hover:bg-lavender/50 aria-pressed:bg-lavender"
    >
      {checked ? (
        <span className="portrait">
          <Check size={18} />
        </span>
      ) : mark.startsWith("Icon / ") ? (
        <Icon name={mark.slice(7)} />
      ) : (
        <Avatar name={title} mark={mark} />
      )}
      <span className="min-w-0 grow">
        <span className="block text-[16px] font-medium tracking-tight lg:text-[17px]">
          {title}
        </span>
        {note && <span className="mt-1 block text-sm text-subtle">{note}</span>}
      </span>
      {checked === undefined && (
        <ChevronRight className="mr-1 shrink-0 text-brand" size={18} />
      )}
    </button>
  )
}

function Timer({ title, note }: { title: string; note?: string }) {
  const [elapsed, setElapsed] = useState(0)
  const live = /^\d+:\d+$/.test(title)
  useEffect(() => {
    if (!live) return
    const start = Date.now()
    const timer = setInterval(
      () => setElapsed(Math.floor((Date.now() - start) / 1000)),
      1000
    )
    return () => clearInterval(timer)
  }, [live])
  const seconds =
    elapsed + Number(title.slice(-2)) + Number(title.slice(0, -3)) * 60
  return (
    <div className="dial relative grid min-h-64 place-content-center rounded-3xl text-center text-brand">
      <span className="text-5xl tracking-[-.055em] tabular-nums lg:text-[56px]">
        {live
          ? [Math.floor(seconds / 60), seconds % 60]
              .map((t) => String(t).padStart(2, "0"))
              .join(":")
          : title}
      </span>
      <span className="mt-2 text-sm">{note}</span>
    </div>
  )
}

function Figure({ name }: { name: string }) {
  const { data } = useClinic()
  if (name === "region")
    name =
      Object.keys(data)
        .find((key) => key.startsWith("region_") && data[key])
        ?.slice(7) || "knees"
  return (
    <div className="dial relative h-72 rounded-[24px] lg:h-[350px]">
      <Image
        src={"/" + name + ".png"}
        alt={name.replaceAll("-", " ")}
        unoptimized
        fill
        className="object-contain p-2"
      />
    </div>
  )
}

export function Details({ rows }: { rows: string[][] }) {
  return (
    <>
      {rows
        .flatMap(([label, value]) =>
          textParts(value ?? "").map((part) => [label, part])
        )
        .map(([label, value], i) => (
          <dl
            key={i}
            className={
              "flex min-h-12 gap-2 py-3 " +
              ((value?.length || 0) > 42
                ? "flex-col"
                : "justify-between gap-x-4")
            }
          >
            <dt className="text-subtle">{label}</dt>
            <dd
              className={
                "font-medium " +
                ((value?.length || 0) > 42 ? "" : "max-w-[60%] text-right")
              }
            >
              {value}
            </dd>
          </dl>
        ))}
    </>
  )
}

export function selected(action: Action, data: State, group: string) {
  const channel = action.effects?.find((e) => "set" in e && e.set === "channel")
  if (channel && "set" in channel) return data.channel === channel.value
  const first = action.effects?.[0]
  if (first && "set" in first && typeof first.value !== "object") {
    if (first.set === "score" || first.set === "pain")
      return data.score === action.label + " of 10"
    if (first.set.endsWith("Response") && first.value === false)
      return !data[first.set] && (data[group] || "Unchecked") === action.label
    if (first.set === "decision")
      return data.decision && data[group] === action.label

    if (first.set.startsWith("region_") && !first.value)
      return data[group] === action.label
    return data[first.set] === first.value
  }
  return data[group] === action.label
}
type Props = {
  block: Block
  run: (a: Action, group?: string) => void
  show: (s: string) => string
  group: string
}
export function Content({ block: b, run, show, group }: Props) {
  const { data, field } = useClinic()
  switch (b.kind) {
    case "heading":
      return (
        <h2
          className={
            b.text.length > 41
              ? "text-sm text-subtle"
              : "text-[17px] font-medium tracking-tight lg:text-xl"
          }
        >
          {show(b.text)}
        </h2>
      )
    case "details":
      return b.when && !data[b.when] ? null : (
        <Details rows={b.rows.map(([k, v]) => [show(k), show(v)])} />
      )
    case "counts":
      return (
        <div className="flex items-center justify-between py-2">
          <h2 className="text-2xl font-medium tracking-tight">{b.text}</h2>
          <span className="rounded-full bg-lavender px-3 py-1.5 text-xs text-brand">
            {b.note}
          </span>
        </div>
      )
    case "image":
      return <Figure name={b.text} />
    case "timer":
      return <Timer title={b.text} note={b.note} />
    case "week":
      return (
        <div className="flex rounded-2xl bg-tint p-1">
          {Array.from("MTWTFSS", (d, i) => (
            <Button
              key={i}
              className="h-14 min-w-0 flex-1 flex-col px-0"
              variant={Number(data.day ?? 18) === 14 + i ? "default" : "ghost"}
              onClick={() => field("day", i + 14)}
            >
              {d}
              <span>{14 + i}</span>
            </Button>
          ))}
        </div>
      )
    case "chart":
      return (
        <div
          role="img"
          aria-label={b.text}
          className="flex h-36 items-end gap-2 rounded-2xl bg-tint p-3"
        >
          {[2, 12, 26, 46, 64, 77].map((v, i) => (
            <div key={i} className="grow text-center text-xs">
              <div
                style={{ height: v }}
                className="mb-2 rounded-t-xl bg-gradient-to-t from-brand to-brand/50"
              />
              M{i + 1}
            </div>
          ))}
        </div>
      )
    case "shapes":
      return (
        <div className="rounded-2xl bg-lavender p-8 text-center text-4xl tracking-widest text-brand">
          {b.text}
        </div>
      )
    case "notice":
      return (
        <div className="rounded-2xl bg-tint p-4">
          <strong>{b.text}</strong>
          <p>{b.note}</p>
        </div>
      )
    case "code":
      return (
        <div className="flex gap-1">
          {Array.from(b.text, (digit, i) => (
            <span
              key={i}
              className="flex-1 rounded-xl bg-tint py-3 text-center text-xl text-brand"
            >
              {digit}
            </span>
          ))}
        </div>
      )
    case "permission": {
      const first = b.action.effects?.[0]
      const enabled =
        first && "set" in first ? !!data[first.set] : b.text === "Shared"
      return (
        <Row
          title={b.action.label}
          note={enabled ? "Shared" : "Private"}
          checked={enabled}
          mark="Icon / lock"
          onClick={() => run(b.action, group)}
        />
      )
    }
    case "check": {
      const key = "safety" + Number(b.text)
      return (
        <Row
          title={b.action.label}
          mark={b.text}
          checked={!!data[key]}
          onClick={() => field(key, !data[key])}
        />
      )
    }
    case "row":
      return (
        <Row
          title={show(b.action.label)}
          note={show(b.note || "")}
          mark={b.text}
          onClick={() => run(b.action, group)}
        />
      )
    case "choices":
    case "twin": {
      const date = b.text === "Choose a day"
      return (
        <>
          {b.kind === "twin" && <Figure name="overview" />}
          <div
            role="group"
            aria-label={b.text}
            className={
              "grid gap-1.5 " + (date ? "rounded-2xl bg-tint p-1" : "")
            }
            style={{
              gridTemplateColumns:
                "repeat(" + b.items.length + ", minmax(0,1fr))",
            }}
          >
            {b.items.map((a, i) => (
              <Button
                key={i}
                variant="ghost"
                className={
                  "choice min-w-0 " +
                  (date || b.items.length > 4 ? "border-none px-0 text-sm" : "")
                }
                aria-pressed={a.href ? undefined : !!selected(a, data, group)}
                onClick={() => run(a, group)}
              >
                {a.label}
              </Button>
            ))}
          </div>
        </>
      )
    }
  }
}
