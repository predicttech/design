import { test } from "node:test"
import assert from "node:assert/strict"
import { pageStarts, textParts } from "../src/lib/pagination.ts"

const item = (height, heading = false) => ({ height, heading })
test("Pagination only reserves controls when the panel needs another page", () => {
  const rows = [item(70), item(60), item(40)]
  assert.deepEqual(pageStarts(rows, 190, 10, 40), [0])
  assert.deepEqual(pageStarts(rows, 189, 10, 40), [0, 2])
  assert.deepEqual(pageStarts(rows, 130, 10, 40), [0, 1, 2])
})
test("Section headings travel with their first field", () => {
  assert.deepEqual(
    pageStarts([item(60), item(24, true), item(70), item(50)], 160, 10, 40),
    [0, 1, 3]
  )
})
test("Long entries can be paged and reassembled without losing text", () => {
  const text = "This is a message 👋 ".repeat(17) + "🙂".repeat(188)
  const parts = textParts(text)
  assert.equal(parts.join(""), text)
  assert.ok(parts.every((part) => Array.from(part).length <= 90))
})
