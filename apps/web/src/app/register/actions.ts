"use server"

import { appendFile, mkdir } from "node:fs/promises"
import { join } from "node:path"
import { categories } from "./categories"

export async function register(data: FormData) {
  function field(key: string) {
    const value = data.get(key)
    return typeof value === "string" ? value.trim() : ""
  }

  const name = field("name")
  const email = field("email")
  const designation = field("designation")
  const phone = field("phone")
  const category = field("category")

  if (
    !name || name.length > 100 ||
    !designation || designation.length > 100 ||
    email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    phone.length > 30 || !/^\+?[\d ().-]+$/.test(phone) ||
    !/^\d{7,15}$/.test(phone.replace(/\D/g, "")) ||
    !categories.includes(category)
  ) {
    return "Check your details and enter a phone number with 7 to 15 digits."
  }

  const directory = join(process.cwd(), ".registrations")
  const entry = { name, email, designation, phone, category, createdAt: new Date() }
  try {
    await mkdir(directory, { recursive: true, mode: 0o700 })
    await appendFile(join(directory, "entries.jsonl"), JSON.stringify(entry) + "\n", {
      mode: 0o600,
    })
    return null
  } catch {
    return "We couldn’t save your registration. Please try again."
  }
}
