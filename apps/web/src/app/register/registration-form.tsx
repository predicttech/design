"use client"

import { ArrowRight, CircleCheck } from "lucide-react"
import { useState, useTransition } from "react"
import { register } from "./actions"
import { categories } from "./categories"

const fields = [
  { name: "name", label: "Full name", autoComplete: "name", placeholder: "Your name" },
  { name: "email", label: "Email", autoComplete: "email", placeholder: "you@example.com", type: "email", maxLength: 254, pattern: ".+@.+[.].+" },
  { name: "designation", label: "Designation", autoComplete: "organization-title", placeholder: "Your job title" },
  { name: "phone", label: "Phone number", autoComplete: "tel", placeholder: "+971 50 123 4567", type: "tel", maxLength: 30 },
]

export function RegistrationForm() {
  const [pending, startTransition] = useTransition()
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (submitted) {
    return (
      <p role="status" className="flex items-center gap-3">
        <CircleCheck /> Thank you. Your registration is complete.
      </p>
    )
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setError(null)
        startTransition(async () => {
          try {
            const message = await register(data)
            if (message) setError(message)
            else setSubmitted(true)
          } catch {
            setError("We couldn’t confirm your registration. Please try again.")
          }
        })
      }}
    >
      {fields.map((field) => (
        <label key={field.name} className="grid gap-1.5 text-sm">
          {field.label}
          <input
            required
            type={field.type ?? "text"}
            name={field.name}
            autoComplete={field.autoComplete}
            placeholder={field.placeholder}
            maxLength={field.maxLength ?? 100}
            pattern={field.pattern ?? ".*\\S.*"}
            className="h-11 min-w-0 rounded-lg border border-slate-300 bg-white px-3.5 text-base placeholder:text-slate-500 focus:outline-2 focus:outline-[#061631]"
          />
        </label>
      ))}
      <fieldset>
        <legend className="mb-2 text-sm">Category</legend>
        <div className="grid grid-cols-2 gap-2">
          {categories.map((category) => (
            <label key={category} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2.5 text-sm hover:bg-slate-50 has-checked:border-[#061631] has-checked:bg-blue-50">
              <input type="radio" name="category" value={category} required className="size-4 accent-[#061631]" />
              {category}
            </label>
          ))}
        </div>
      </fieldset>
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      <button type="submit" disabled={pending} className="mt-2 flex h-12 cursor-pointer items-center justify-center gap-3 rounded-full bg-[#061631] text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-70">
        {pending ? "Registering…" : "Register"}
        <ArrowRight size={18} />
      </button>
    </form>
  )
}
