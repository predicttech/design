import styles from "./device.module.css"

type Point = { title: string; note?: string }

// What Predict X brings to a day, in four groups. Shown beside the band in
// the Hardware story.
const groups = [
  {
    key: "tech",
    name: "Tech",
    points: [
      { title: "Non-invasive sEMG" },
      { title: "Functional electrical stimulation" },
      { title: "Motion & temperature sensors" },
      { title: "Inbuilt AI companion" },
    ],
  },
  {
    key: "outcome",
    name: "Outcome",
    points: [
      { title: "Joint & muscle monitoring" },
      { title: "Injury prediction & feedback" },
      {
        title: "Context-aware auto recovery",
        note: "Senses muscle stiffness and turns recovery mode on.",
      },
      { title: "Glucose stabilisation" },
    ],
  },
  {
    key: "ecosystem",
    name: "Ecosystem",
    points: [
      { title: "Hyper-personalised nutrition & exercise protocols" },
      { title: "Gamification" },
      { title: "Family integration & continuum care" },
      { title: "Predict Twin" },
    ],
  },
  {
    key: "ergonomics",
    name: "Ergonomics",
    points: [
      { title: "Sits on the joint" },
      { title: "All-day comfort & support" },
      { title: "Built to last" },
      { title: "8-day battery life" },
    ],
  },
] as const satisfies readonly {
  key: string
  name: string
  points: readonly Point[]
}[]

// Scrolling through the Layers step brings the groups in one at a time:
// earlier groups fold to their heading, later ones wait greyed out.
export function DayCard({ active }: { active: number }) {
  return (
    <div className={styles.card}>
      <ol className={styles.dayGroups} aria-label="A day with X">
        {groups.map((group, i) => (
          <li
            key={group.key}
            data-state={i < active ? "done" : i === active ? "active" : "next"}
            aria-current={i === active ? "step" : undefined}
          >
            <h3>{group.name}</h3>
            {i === active && (
              <ul className={styles.dayPoints} aria-live="polite">
                {group.points.map((point: Point) => (
                  <li key={point.title}>
                    <strong>{point.title}</strong>
                    {point.note && <span>{point.note}</span>}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
