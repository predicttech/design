export const finishes = {
  Cobalt: { shell: "#2455d9", tint: "64 106 215" },
  Violet: { shell: "#7026da", tint: "122 73 228" },
  Graphite: { shell: "#292938", tint: "82 88 117" },
  Silver: { shell: "#c3c5cd", tint: "134 154 188" },
}

export type Finish = keyof typeof finishes
export type View =
  | "hero"
  | "number"
  | "print"
  | "layers"
  | "board"
  | "electrodes"
  | "sound"
  | "touch"
  | "heat"
  | "fes"
  | "bend"
  | "bridge"
  | "contact"
  | "signal"
  | "movement"
  | "recovery"
  | "meal"
  | "glucose"
  | "uptake"

export type ModelState = {
  view: View
  finish: Finish
  number: number
  bend: number
  progress: number
  paused: boolean
}

export const concepts = [
  {
    view: "sound",
    name: "Sound",
    title: "Microphone",
    text: "A microphone could record joint sounds alongside the motion trace to show when each sound occurs.",
  },
  {
    view: "touch",
    name: "Haptics",
    title: "A cue you can feel",
    text: "A brief vibration in the pod could mark the end of a rest interval without asking you to look at your phone.",
  },
  {
    view: "heat",
    name: "Temperature",
    title: "Skin temperature",
    text: "A sensor against the skin could follow local temperature changes over the course of a session.",
  },
  {
    view: "fes",
    name: "FES",
    title: "Functional electrical stimulation",
    text: "This concept explores sending electrical pulses through contact pads. The preview shows the proposed contact side only.",
  },
] as const

export const chapters = [
  {
    title: "Hardware",
    steps: [
      {
        view: "layers",
        label: "Layers",
        title: "A day with X.",
        text: "This is the first time you will be able to talk to the organ that matters most — muscle.",
      },
      {
        view: "board",
        label: "Circuits",
        title: "Follow the signal.",
        text: "Copper traces light up as you scroll. Each component drops onto its pads on the flexible board.",
      },
      {
        view: "electrodes",
        label: "Sensors",
        title: "Against your skin.",
        text: "Turn the band over. The round metal contacts pick up electrical activity from the muscles underneath.",
      },
      {
        view: "sound",
        label: "Inputs & cues",
        title: "Sensing and feedback.",
        text: "Four concepts for future hardware.",
      },
    ],
  },
  {
    title: "Ergonomics",
    steps: [
      {
        view: "bend",
        label: "Fit",
        title: "Made to bend.",
        text: "Curve the four arms of the band to see how the flexible shell follows the shape of a joint.",
      },
      {
        view: "bridge",
        label: "Bridge",
        title: "Room to move.",
        text: "A woven bridge joins the pods and lets the centre flex.",
      },
      {
        view: "contact",
        label: "Contact",
        title: "A closer fit.",
        text: "The tapered arms place each contact near the edge of the band.",
      },
    ],
  },
] as const

// Single words set in the plane behind the product. The foreground heading
// always carries the complete meaning, even when the model eclipses a letter.
const titles: Partial<Record<View, string>> = {
  layers: "Layers",
  board: "Circuit",
  electrodes: "Sense",
  sound: "Sound",
  touch: "Touch",
  heat: "Heat",
  fes: "Pulse",
  bend: "Flex",
  bridge: "Weave",
  contact: "Fit",
  signal: "Signal",
  movement: "Move",
  recovery: "Rest",
  meal: "Fuel",
  glucose: "Glucose",
  uptake: "Uptake",
}

// Each stop is addressable both by native scroll and the direct controls.
export const tour = chapters.flatMap(({ steps }, chapter) =>
  steps.flatMap(({ view, label }, step) => {
    const views: { view: View; label: string; concept: number }[] =
      view === "sound"
        ? concepts.map((item, concept) => ({
            view: item.view,
            label: item.name,
            concept,
          }))
        : [{ view, label, concept: 0 }]
    return views.map((item) => ({
      ...item,
      chapter,
      step,
      titleCard: titles[item.view] ?? item.label,
    }))
  })
)

export const detailLabels: Partial<Record<View, string>> = {
  layers: "Sensor pod",
  board: "Copper traces",
  electrodes: "Electrodes",
  bend: "Flexible arm",
  bridge: "Woven bridge",
  contact: "Skin contact",
  signal: "EMG signal",
}

export const isAnatomy = (view: View) =>
  view === "movement" ||
  view === "recovery" ||
  view === "glucose" ||
  view === "uptake"

export const serial = (n: number) => String(n).padStart(3, "0")

// Fictional CGM series from the Predict X demonstration, sampled every 15 minutes.
export const readings = [96, 107, 129, 148, 142, 129, 117, 108, 101]
export const peakIndex = readings.indexOf(Math.max(...readings))
export const peakTime = peakIndex / (readings.length - 1)

export function contraction(view: View, progress: number) {
  if (view === "uptake") return Math.sin(progress * Math.PI * 4) ** 2
  if (view === "glucose") return 0
  const phase = Math.min(1, progress * (view === "recovery" ? 2.5 : 1.4))
  return Math.sin(phase * Math.PI) ** 2
}
