"use client"

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import { useRouter } from "next/navigation"
import defaults from "@/src/flows/defaults.json"
import type { State, Value } from "@/src/lib/workflow"

type Session = {
  data: State
  update: (values: State) => void
  field: (key: string, value: Value) => void
  reset: () => void
}
const Context = createContext<Session | null>(null)
const storageKey = "predict.clinic.demo.v1"

function createSession() {
  let data: State = defaults
  const listeners = new Set<() => void>()
  try {
    if (typeof window !== "undefined")
      data = {
        ...defaults,
        ...JSON.parse(sessionStorage.getItem(storageKey) || "{}"),
      }
  } catch {
    // Storage can be disabled. The in-memory session still works.
  }
  function commit(next: State) {
    data = next
    try {
      if (data === defaults) sessionStorage.removeItem(storageKey)
      else sessionStorage.setItem(storageKey, JSON.stringify(data))
    } catch {
      // Continue without reload persistence.
    }
    listeners.forEach((listener) => listener())
  }
  return {
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    snapshot: () => data,
    update: (patch: State) => commit({ ...data, ...patch }),
    reset: () => commit(defaults),
  }
}
export function ClinicSession({ children }: { children: ReactNode }) {
  const [store] = useState(createSession)
  const data = useSyncExternalStore(
    store.subscribe,
    store.snapshot,
    () => defaults
  )
  const router = useRouter()
  const reset = () => {
    store.reset()
    router.replace("/sign-in")
  }
  return (
    <Context.Provider
      value={{
        data,
        update: store.update,
        field: (k, v) => store.update({ [k]: v }),
        reset,
      }}
    >
      {children}
    </Context.Provider>
  )
}
export function useClinic() {
  const value = useContext(Context)
  if (!value) throw new Error("Clinic session missing")
  return value
}
