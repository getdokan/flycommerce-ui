import { describe, expect, it } from "vitest"

import { buttonIconFor, buttonIconSide } from "@/lib/button-intent"

describe("buttonIconFor", () => {
  it.each([
    ["Add category", "add"],
    ["Delete product", "delete"],
    ["Cancel order", "close"],
    ["Export orders", "export"],
    ["Save changes", "check"],
    ["Back", "back"],
    ["Continue", "forward"],
    ["Upgrade plan", "grow"],
  ] as const)("gives %s the %s icon", (label, icon) => {
    expect(buttonIconFor(label)).toBe(icon)
  })

  it.each([
    ["Get the CSV", "export"],
    ["Get the PDF", "export"],
    ["Start over", "refresh"],
    ["Start with Pro", "grow"],
    ["Add file", "import"],
    ["Add files", "import"],
    ["Renewal settings", "settings"],
    ["Cancel orders", "close"],
    ["Keep changes", "check"],
    ["Leave a review", "add"],
  ] as const)("lets the specific phrase in %s win: %s", (label, icon) => {
    expect(buttonIconFor(label)).toBe(icon)
  })

  it("matches whole words, so a longer word is not read as a verb", () => {
    for (const label of [
      "Ready to ship",
      "Enterprise",
      "Seed demo data",
      "Subscribers",
      "Buyer details",
      "Manager",
      "Installments",
    ])
      expect(buttonIconFor(label)).toBeNull()
  })

  it("reads Cancel and the other dismissals only as a whole phrase", () => {
    for (const label of [
      "Cancel adding",
      "Cancel adjustments",
      "Keep editing",
      "Leave",
      "Stay on this page",
      "Maybe later",
      "Skip for now",
    ])
      expect(buttonIconFor(label)).toBeNull()
  })

  it("gives a dismiss and an unknown or empty label none", () => {
    for (const label of ["Cancel", "Not now", "Ajouter", "", "  "])
      expect(buttonIconFor(label)).toBeNull()
  })
})

describe("buttonIconSide", () => {
  it("trails an icon that says where the action goes and leads the rest", () => {
    for (const name of ["forward", "next", "external", "expand"] as const)
      expect(buttonIconSide(name)).toBe("inline-end")
    for (const name of ["add", "delete", "back"] as const)
      expect(buttonIconSide(name)).toBe("inline-start")
  })
})
