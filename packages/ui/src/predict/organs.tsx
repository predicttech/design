"use client"

import type { ComponentType } from "react"

import { Adrenals, adrenalsModel } from "./organs/adrenals"
import { Brain, brainModel } from "./organs/brain"
import { Gallbladder, gallbladderModel } from "./organs/gallbladder"
import { Heart, heartModel } from "./organs/heart"
import { Joints, jointsModel } from "./organs/joints"
import { Kidneys, kidneysModel } from "./organs/kidneys"
import { Liver, liverModel } from "./organs/liver"
import { Lungs, lungsModel } from "./organs/lungs"
import { Muscles, musclesModel } from "./organs/muscles"
import { Nerves, nervesModel } from "./organs/nerves"
import type { OrganModel, OrganViewerProps } from "./organs/organ-viewer"
import { Skeleton, skeletonModel } from "./organs/skeleton"
import { Vessels, vesselsModel } from "./organs/vessels"

export * from "./organs/organ-viewer"
export {
  Adrenals,
  adrenalsModel,
  Brain,
  brainModel,
  Gallbladder,
  gallbladderModel,
  Heart,
  heartModel,
  Joints,
  jointsModel,
  Kidneys,
  kidneysModel,
  Liver,
  liverModel,
  Lungs,
  lungsModel,
  Muscles,
  musclesModel,
  Nerves,
  nervesModel,
  Skeleton,
  skeletonModel,
  Vessels,
  vesselsModel,
}

export type OrganProps = Omit<OrganViewerProps, "model">

/** Every organ, in alphabetical order, for galleries and pickers. */
export const ORGANS: {
  id: string
  name: string
  model: OrganModel
  Component: ComponentType<OrganProps>
}[] = [
  { id: "adrenals", name: "Adrenals", model: adrenalsModel, Component: Adrenals },
  { id: "brain", name: "Brain", model: brainModel, Component: Brain },
  { id: "gallbladder", name: "Gallbladder", model: gallbladderModel, Component: Gallbladder },
  { id: "heart", name: "Heart", model: heartModel, Component: Heart },
  { id: "joints", name: "Joints", model: jointsModel, Component: Joints },
  { id: "kidneys", name: "Kidneys", model: kidneysModel, Component: Kidneys },
  { id: "liver", name: "Liver", model: liverModel, Component: Liver },
  { id: "lungs", name: "Lungs", model: lungsModel, Component: Lungs },
  { id: "muscles", name: "Muscles", model: musclesModel, Component: Muscles },
  { id: "nerves", name: "Nerves", model: nervesModel, Component: Nerves },
  { id: "skeleton", name: "Skeleton", model: skeletonModel, Component: Skeleton },
  { id: "vessels", name: "Vessels", model: vesselsModel, Component: Vessels },
]
