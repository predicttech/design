export type Value = string | boolean | number
export type State = Record<string, Value>
type Expression = Value | { ref: string } | [string, Expression, Expression?]
type Effect =
  | { set: string; value: Expression }
  | { go: string }
  | { branches: [Expression, Effect[]][] }
export type Action = {
  label: string
  href?: string
  alternate?: boolean
  effects?: Effect[]
}
export type Block =
  | { kind: "details"; rows: [string, string][]; when?: string }
  | {
      kind: "row" | "check" | "permission"
      text: string
      note?: string
      action: Action
    }
  | { kind: "choices" | "twin"; text?: string; items: Action[] }
  | {
      kind:
        | "heading"
        | "image"
        | "code"
        | "counts"
        | "timer"
        | "chart"
        | "shapes"
        | "week"
        | "notice"
      text: string
      note?: string
    }
export type Workflow = {
  key: string
  role: string
  icon: string
  section: string
  title: string
  subtitle: string
  blocks: Block[]
  actions: Action[]
  more: Action[]
  checks?: [string, string][]
  notes?: string[]
}

// A transition can update several fields before choosing a destination. Evaluate
// each check against the latest values, then commit the entire change at once.
export function transition(state: State, action: Action) {
  const next = { ...state }
  let href = action.href
  function value(x: Expression): Value {
    if (typeof x !== "object") return x
    if ("ref" in x) return next[x.ref] ?? ""
    const [op, a, b] = x
    const left = value(a)
    const right = b === undefined ? false : value(b)
    switch (op) {
      case "AND":
        return !!left && !!right
      case "OR":
        return !!left || !!right
      case "NOT":
        return !left
      case "EQUALS":
        return left === right
      case "NOT_EQUAL":
        return left !== right
      default:
        throw new Error("Unknown workflow condition " + op)
    }
  }
  function apply(effects: Effect[]) {
    for (const effect of effects) {
      if ("go" in effect) href = effect.go
      else if ("set" in effect) next[effect.set] = value(effect.value)
      else if ("branches" in effect) {
        const branch = effect.branches.find(([when]) => value(when))
        if (branch) apply(branch[1])
      }
    }
  }
  if (action.effects) apply(action.effects)
  const notice = String(next.Result || "")
  delete next.Result
  delete next.Selection
  return { state: next, href: notice ? undefined : href, notice }
}
