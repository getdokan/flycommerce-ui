import type * as React from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/index"

function Invite(props: React.ComponentProps<typeof SheetContent>) {
  return (
    <Sheet open>
      <SheetContent {...props}>
        <SheetTitle>Invite a team member</SheetTitle>
        <SheetDescription>They get an email with a link.</SheetDescription>
      </SheetContent>
    </Sheet>
  )
}

const sheet = () => screen.getByRole("dialog", { name: "Invite a team member" })

describe("SheetContent", () => {
  it("is a small right sheet unless told otherwise", () => {
    render(<Invite />)
    expect(sheet().getAttribute("data-side")).toBe("right")
    expect(sheet().getAttribute("data-size")).toBe("sm")
  })

  it("takes a size", () => {
    render(<Invite size="2xl" />)
    expect(sheet().getAttribute("data-size")).toBe("2xl")
  })

  it("names its close button Close by default", () => {
    render(<Invite />)
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy()
  })

  it("takes a translated close label", () => {
    render(<Invite closeLabel="Kapat" />)
    expect(screen.getByRole("button", { name: "Kapat" })).toBeTruthy()
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull()
  })
})

describe("SheetHeader", () => {
  function Titled(props: React.ComponentProps<typeof SheetContent>) {
    return (
      <Sheet open>
        <SheetContent {...props}>
          <SheetHeader className="px-6">
            <SheetTitle>Create shipment for #1026</SheetTitle>
            <SheetDescription>Pick the items and a carrier.</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    )
  }
  const header = () =>
    document.querySelector<HTMLElement>("[data-slot=sheet-header]")!
  const room = "group-data-close-button/sheet-content:pe-12"

  it("keeps a long title clear of the close button, whatever padding the app sets", () => {
    render(<Titled />)
    expect(
      screen
        .getByRole("dialog", { name: "Create shipment for #1026" })
        .hasAttribute("data-close-button")
    ).toBe(true)
    expect(header().classList.contains(room)).toBe(true)
    expect(header().classList.contains("px-6")).toBe(true)
  })

  it("gives the room back when the sheet has no close button", () => {
    render(<Titled showCloseButton={false} />)
    expect(
      screen
        .getByRole("dialog", { name: "Create shipment for #1026" })
        .hasAttribute("data-close-button")
    ).toBe(false)
  })
})
