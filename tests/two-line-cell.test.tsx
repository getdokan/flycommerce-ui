import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { StatusBadge, TwoLineCell } from "@/index"

const slot = (container: HTMLElement, name: string) =>
  container.querySelector(`[data-slot="two-line-cell-${name}"]`)

describe("TwoLineCell", () => {
  it("shows the main line over a muted second line", () => {
    const { container } = render(
      <TwoLineCell title="PL-2044" description="Sun 1 Nov 2026" />
    )
    const cell = container.querySelector('[data-slot="two-line-cell"]')!
    expect(cell.className).toContain("flex-col")
    expect(slot(container, "title")?.textContent).toBe("PL-2044")
    expect(slot(container, "title")?.className).toContain("text-foreground")
    const description = slot(container, "description")!
    expect(description.textContent).toBe("Sun 1 Nov 2026")
    expect(description.className).toContain("text-muted-foreground")
  })

  it("truncates text and shows it in full on hover", () => {
    const name = "Aurore Botanique et Fils, Maison de Parfum depuis 1921"
    render(<TwoLineCell title={name} description="Studio plan" />)
    const title = screen.getByText(name)
    expect(title.className).toContain("truncate")
    expect(title.getAttribute("title")).toBe(name)
    expect(screen.getByText("Studio plan").getAttribute("title")).toBe(
      "Studio plan"
    )
  })

  it("reads a number as text", () => {
    render(<TwoLineCell title={0} description={12} />)
    expect(screen.getByText("0").getAttribute("title")).toBe("0")
    expect(screen.getByText("12").getAttribute("title")).toBe("12")
  })

  it("draws a node such as a status badge as it is, with no hover text", () => {
    const { container } = render(
      <TwoLineCell
        title={<StatusBadge status="paid">Paid</StatusBadge>}
        description="Maison plan"
      />
    )
    const title = slot(container, "title")!
    expect(title.querySelector('[data-slot="badge"]')).toBeTruthy()
    expect(title.hasAttribute("title")).toBe(false)
    expect(screen.getByText("Maison plan")).toBeTruthy()
  })

  it("leaves out an empty second line", () => {
    for (const description of [undefined, null, false, "", "  "]) {
      const { container, unmount } = render(
        <TwoLineCell title="Maison" description={description} />
      )
      expect(slot(container, "description")).toBeNull()
      unmount()
    }
  })

  it("aligns to the end with tabular figures for an amount", () => {
    const { container } = render(
      <TwoLineCell
        align="end"
        numeric
        title="$53.90"
        description="per cycle, with tax"
      />
    )
    const cell = container.querySelector('[data-slot="two-line-cell"]')!
    expect(cell.getAttribute("data-align")).toBe("end")
    expect(cell.className).toContain("items-end")
    expect(cell.className).toContain("text-end")
    expect(cell.className).toContain("tabular-nums")
  })

  it("starts at the start without tabular figures by default", () => {
    const { container } = render(<TwoLineCell title="Maison" />)
    const cell = container.querySelector('[data-slot="two-line-cell"]')!
    expect(cell.getAttribute("data-align")).toBe("start")
    expect(cell.className).toContain("items-start")
    expect(cell.className).not.toContain("tabular-nums")
  })

  it("passes a class and other props to the cell", () => {
    const { container } = render(
      <TwoLineCell title="Maison" className="w-40" aria-label="Plan Maison" />
    )
    const cell = container.querySelector('[data-slot="two-line-cell"]')!
    expect(cell.className).toContain("w-40")
    expect(cell.getAttribute("aria-label")).toBe("Plan Maison")
  })

  it("keeps the spaces in a line built from text and elements, and truncates it", () => {
    const { container } = render(
      <TwoLineCell
        title={
          <>
            PL-2044 <strong>Test</strong>
          </>
        }
        description={
          <>
            by <strong>Acme</strong> · yearly
          </>
        }
      />
    )
    for (const name of ["title", "description"]) {
      const line = slot(container, name)!
      // A flex row would make each text run its own item and drop the spaces at their edges.
      expect(line.className).not.toMatch(/\bflex\b/)
      expect(line.className).toContain("truncate")
    }
    expect(slot(container, "description")?.textContent).toBe("by Acme · yearly")
  })

  it("shows a muted dash when there is no main line", () => {
    for (const title of [null, undefined, "", "  "]) {
      const { container, unmount } = render(
        <TwoLineCell title={title} description="Sun 1 Nov 2026" />
      )
      const line = slot(container, "title")!
      expect(line.textContent).toBe("—")
      expect(line.className).toContain("text-muted-foreground")
      expect(line.hasAttribute("title")).toBe(false)
      unmount()
    }
  })

  it("takes another placeholder", () => {
    const { container } = render(
      <TwoLineCell title="" placeholder="No number" />
    )
    expect(slot(container, "title")?.textContent).toBe("No number")
  })

  it("leaves out a second line that is an empty list or fragment", () => {
    for (const description of [[], <></>, [null, false], <>{""}</>]) {
      const { container, unmount } = render(
        <TwoLineCell title="Maison" description={description} />
      )
      expect(slot(container, "description")).toBeNull()
      unmount()
    }
  })
})
