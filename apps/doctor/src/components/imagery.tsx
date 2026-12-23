import Image, { type StaticImageData } from "next/image"
import knee from "../../../web/public/figma/predict-x.png"
import tablet from "../../../web/public/landing/ecosystem-tablet.jpg"
import movement from "../../../web/public/landing/ecosystem-runner-woman.jpg"
import exercise from "../../../web/public/landing/ecosystem-yoga.jpg"
import lab from "../../../web/public/landing/ecosystem-blood-tube.jpg"
import medication from "../../../web/public/landing/ecosystem-supplements.jpg"
import practice from "../../../web/public/landing/hero-runner.jpg"
import clinic from "../../../web/public/figma/providers-clinicians.png"
import asha from "../../../design/public/app/doctor/b01/vivaan.png"
import ramesh from "../../../design/public/app/family/b02/avatar-man-lg.png"
import anjali from "../../../design/public/app/doctor/b01/suresh.png"
import vivaan from "../../../design/public/app/doctor/b01/anjali.png"
import rohan from "../../../design/public/app/avatar-rohan.png"
import suresh from "../../../design/public/app/app-map/b14/avatar-suresh-large.png"
import clinician from "../../../design/public/app/family/b02/avatar-meera-lg.png"

export const photos = {
  knee,
  tablet,
  movement,
  exercise,
  lab,
  medication,
  practice,
  clinic,
}
const people: Record<string, StaticImageData> = {
  "Asha Menon": asha,
  "Ramesh Iyer": ramesh,
  "Anjali Bansal": anjali,
  "Vivaan Mehta": vivaan,
  "Rohan K.": rohan,
  "Suresh Sharma": suresh,
  "Dr Priya Shah": clinician,
}
export function Avatar({
  name,
  mark,
  className = "",
}: {
  name: string
  mark: string
  className?: string
}) {
  const src = Object.hasOwn(people, name) ? people[name] : null
  return (
    <span aria-hidden className={"portrait " + className}>
      {src ? (
        <Image src={src} sizes="64px" className="object-cover" fill alt="" />
      ) : (
        mark
      )}
    </span>
  )
}

export function featurePhoto(feature: string) {
  switch (feature) {
    case "patients":
    case "profile":
    case "sign-in":
    case "visits":
    case "patients/overview":
    case "patient/today":
      return tablet
    case "reports":
    case "review":
    case "patients/data":
    case "patient/reports":
    case "patient/twin":
      return lab
    case "treatment":
    case "patients/exercise":
    case "patient/plan":
    case "patient/practice":
      return exercise
    case "prescriptions":
    case "patients/medicines":
      return medication
    case "library":
    case "protocols":
    case "runner":
      return movement
    case "equipment":
    case "assessment":
    case "bands":
      return knee
    case "bookings":
    case "settings":
    case "requests":
    case "front-desk":
      return clinic
  }
}
