import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Badge } from "@/index"

import { applyTailwind } from "./tailwind"

describe("Badge", () => {
  it("draws a static dot, hidden from assistive tech, for dot and dot={true}", () => {
    const { container } = render(
      <>
        <Badge dot>Active</Badge>
        <Badge dot={true}>Active</Badge>
      </>
    )
    for (const badge of container.querySelectorAll("[data-slot=badge]")) {
      const dot = badge.querySelector("[data-slot=badge-dot]")!
      expect(dot.getAttribute("aria-hidden")).toBe("true")
      expect(dot.querySelector("[data-slot=badge-dot-ping]")).toBeNull()
      expect(badge.textContent).toBe("Active")
    }
  })

  it("draws no dot by default or with dot={false}", () => {
    const { container } = render(
      <>
        <Badge>Draft</Badge>
        <Badge dot={false}>Draft</Badge>
      </>
    )
    expect(container.querySelector("[data-slot=badge-dot]")).toBeNull()
  })

  it('adds a ping inside the dot with dot="pulse", which reads nothing and hides under reduced motion', async () => {
    const { container } = render(
      <Badge variant="success" dot="pulse">
        Live on maisonoriel.com
      </Badge>
    )
    await applyTailwind()
    const badge = container.querySelector("[data-slot=badge]")!
    const dot = badge.querySelector("[data-slot=badge-dot]")!
    expect(dot.getAttribute("aria-hidden")).toBe("true")
    const ping = dot.querySelector("[data-slot=badge-dot-ping]")!
    expect(getComputedStyle(ping).position).toBe("absolute")
    expect(badge.textContent).toBe("Live on maisonoriel.com")
  })

  it('rounds a badge fully by default and gives shape="square" 6px corners', () => {
    const { container } = render(
      <>
        <Badge>Processing</Badge>
        <Badge shape="square">Red</Badge>
        <Badge shape="square" variant="outline">
          Blue
        </Badge>
      </>
    )
    const [pill, square, outline] =
      container.querySelectorAll("[data-slot=badge]")
    expect(pill.hasAttribute("data-shape")).toBe(false)
    expect(pill.classList.contains("rounded-full")).toBe(true)
    for (const badge of [square, outline]) {
      expect(badge.getAttribute("data-shape")).toBe("square")
      expect(badge.classList.contains("rounded-md")).toBe(true)
      expect(badge.classList.contains("rounded-full")).toBe(false)
    }
    expect(outline.getAttribute("data-variant")).toBe("outline")
  })

  it("draws a pill when a wrapper passes shape={null} at run time", () => {
    const shape = null as unknown as "pill"
    const { container } = render(<Badge shape={shape}>Draft</Badge>)
    const badge = container.querySelector("[data-slot=badge]")!
    expect(badge.classList.contains("rounded-full")).toBe(true)
    expect(badge.hasAttribute("data-shape")).toBe(false)
  })

  it('keeps shape="square" with a dot', () => {
    const { container } = render(
      <Badge shape="square" dot variant="success">
        Active
      </Badge>
    )
    const badge = container.querySelector("[data-slot=badge]")!
    expect(badge.querySelector("[data-slot=badge-dot]")).not.toBeNull()
    expect(badge.classList.contains("rounded-md")).toBe(true)
    expect(badge.classList.contains("rounded-full")).toBe(false)
  })

  it("renders as its child with asChild, keeping the badge's slot, look and shape", () => {
    const { container } = render(
      <Badge asChild shape="square" variant="outline" dot>
        <a href="/attributes/colour">Colour</a>
      </Badge>
    )
    const link = container.querySelector("a")!
    expect(container.children).toHaveLength(1)
    expect(link.getAttribute("data-slot")).toBe("badge")
    expect(link.getAttribute("data-variant")).toBe("outline")
    expect(link.classList.contains("rounded-md")).toBe(true)
    expect(link.textContent).toBe("Colour")
    expect(link.querySelector("[data-slot=badge-dot]")).toBeNull()
  })
})
