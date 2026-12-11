import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { StatusCell } from "@/index"

const slot = (container: HTMLElement, name: string) =>
  container.querySelector(`[data-slot="status-cell-${name}"]`)

describe("StatusCell", () => {
  it("shows a dot and the status as text, with a muted line under it, and no pill", () => {
    const { container } = render(
      <StatusCell status="paid" description="Maison plan">
        Paid
      </StatusCell>
    )
    expect(slot(container, "label")?.textContent).toBe("Paid")
    expect(slot(container, "label")?.className).toContain("text-foreground")
    const description = slot(container, "description")!
    expect(description.textContent).toBe("Maison plan")
    expect(description.className).toContain("text-muted-foreground")
    expect(container.querySelector('[data-slot="badge"]')).toBeNull()
  })

  it("takes the dot's colour from the same tones as StatusBadge", () => {
    const { container, rerender } = render(<StatusCell status="paid" />)
    expect(slot(container, "dot")?.className).toContain("bg-success")
    expect(
      container
        .querySelector('[data-slot="status-cell"]')
        ?.getAttribute("data-tone")
    ).toBe("success")

    rerender(<StatusCell status="Failed" />)
    expect(slot(container, "dot")?.className).toContain("bg-destructive")

    rerender(<StatusCell status="something new" />)
    expect(slot(container, "dot")?.className).toContain("bg-muted-foreground")
  })

  it("lets tone and tones override the map", () => {
    const { container, rerender } = render(
      <StatusCell status="refunded" tone="secondary" />
    )
    expect(slot(container, "dot")?.className).toContain("bg-muted-foreground")

    rerender(<StatusCell status="due" tones={{ due: "warning" }} />)
    expect(slot(container, "dot")?.className).toContain("bg-warning")
  })

  it("shows the status when there is no label", () => {
    render(<StatusCell status="Awaiting payment" />)
    expect(screen.getByText("Awaiting payment")).toBeTruthy()
  })

  it("shows the status when the label is empty, so a dot is never left alone", () => {
    for (const label of ["", "  ", false]) {
      const { container, unmount } = render(
        <StatusCell status="failed">{label}</StatusCell>
      )
      expect(slot(container, "label")?.textContent).toBe("failed")
      unmount()
    }
  })

  it("hides the dot from assistive technology, so the status is said once, in words", () => {
    const { container } = render(
      <StatusCell status="failed">Failed</StatusCell>
    )
    expect(slot(container, "dot")?.getAttribute("aria-hidden")).toBe("true")
    expect(
      container.querySelector('[data-slot="status-cell"]')?.textContent
    ).toBe("Failed")
  })

  it("leaves out an empty second line", () => {
    for (const description of [null, false, "", "  "]) {
      const { container, unmount } = render(
        <StatusCell status="paid" description={description}>
          Paid
        </StatusCell>
      )
      expect(slot(container, "description")).toBeNull()
      unmount()
    }
  })

  it("truncates text and shows it in full on hover", () => {
    const plan = "Couture plan, billed every year with the setup fee"
    render(
      <StatusCell status="paid" description={plan}>
        Paid
      </StatusCell>
    )
    const line = screen.getByText(plan)
    expect(line.className).toContain("truncate")
    expect(line.getAttribute("title")).toBe(plan)
    expect(screen.getByText("Paid").getAttribute("title")).toBe("Paid")
  })

  it("keeps the caller's class and attributes", () => {
    const { container } = render(
      <StatusCell status="paid" className="w-40" data-testid="cell" />
    )
    const cell = container.querySelector('[data-slot="status-cell"]')!
    expect(cell.className).toContain("w-40")
    expect(cell.getAttribute("data-testid")).toBe("cell")
  })
})
