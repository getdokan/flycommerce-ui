import { render, screen, within } from "@testing-library/react"
import type { ReactNode } from "react"
import { describe, expect, it } from "vitest"

import { Badge, Button, PricingCard } from "@/index"

describe("PricingCard", () => {
  it("names the card after a level 3 heading with the title", () => {
    render(<PricingCard title="Maison" price="$49.00" />)

    const heading = screen.getByRole("heading", { level: 3, name: "Maison" })
    expect(
      screen.getByRole("group", { name: "Maison" }).contains(heading)
    ).toBe(true)
  })

  it("uses the given heading level", () => {
    render(<PricingCard title="Maison" price="$49.00" headingLevel={2} />)

    expect(
      screen.getByRole("heading", { level: 2, name: "Maison" })
    ).toBeTruthy()
  })

  it("reads 'Untitled plan' for an empty or blank title, and takes a translated label", () => {
    const { rerender } = render(<PricingCard title="" price="Free" />)
    expect(screen.getByRole("heading", { name: "Untitled plan" })).toBeTruthy()

    rerender(<PricingCard title="   " price="Free" />)
    expect(screen.getByRole("group", { name: "Untitled plan" })).toBeTruthy()

    rerender(
      <PricingCard
        price="Free"
        labels={{ untitled: "Plan sans titre", features: "Inclus" }}
        features={["5 staff seats"]}
      />
    )
    expect(
      screen.getByRole("heading", { name: "Plan sans titre" })
    ).toBeTruthy()
    expect(screen.getByRole("list", { name: "Inclus" })).toBeTruthy()
  })

  it("shows the price, period, meta, description and badges", () => {
    render(
      <PricingCard
        title="Maison"
        badges={<Badge>Most popular</Badge>}
        price="$49.00"
        period="per month"
        meta="Every month · $25.00 setup fee"
        description="For boutiques."
      />
    )

    const card = screen.getByRole("group", { name: "Maison" })
    for (const text of [
      "Most popular",
      "$49.00",
      "per month",
      "Every month · $25.00 setup fee",
      "For boutiques.",
    ]) {
      expect(within(card).getByText(text)).toBeTruthy()
    }
  })

  it("lists the features in a named list, leaving out empty items, with decorative icons", () => {
    const features: ReadonlyArray<ReactNode> = [
      "250 physical products",
      false,
      null,
      "",
      "5 staff seats",
    ]
    render(<PricingCard title="Maison" price="$49.00" features={features} />)

    const list = screen.getByRole("list", { name: "Included" })
    const items = within(list).getAllByRole("listitem")
    expect(items.map((item) => item.textContent)).toEqual([
      "250 physical products",
      "5 staff seats",
    ])
    for (const icon of list.querySelectorAll('[data-slot="icon"]')) {
      expect(icon.getAttribute("aria-hidden")).toBe("true")
    }
  })

  it("leaves out the period, meta, description, features and footer when they are empty", () => {
    render(<PricingCard title="Starter" price="Free" period="" meta={false} />)

    for (const slot of [
      "pricing-card-meta",
      "pricing-card-description",
      "pricing-card-features",
      "pricing-card-footer",
      "pricing-card-badges",
    ]) {
      expect(document.querySelector(`[data-slot="${slot}"]`)).toBeNull()
    }
    expect(screen.queryByText("per month")).toBeNull()
  })

  it("marks a highlighted card and renders the footer", () => {
    const { rerender } = render(
      <PricingCard
        title="Maison"
        price="$49.00"
        highlighted
        footer={<Button>Choose Maison</Button>}
      />
    )

    const card = screen.getByRole("group", { name: "Maison" })
    expect(card.hasAttribute("data-highlighted")).toBe(true)
    expect(
      within(card).getByRole("button", { name: "Choose Maison" })
    ).toBeTruthy()

    rerender(<PricingCard title="Maison" price="$49.00" />)
    expect(card.hasAttribute("data-highlighted")).toBe(false)
  })

  it("passes extra props to the root", () => {
    render(<PricingCard title="Maison" price="$49.00" data-testid="plan" />)

    expect(screen.getByTestId("plan")).toBe(
      screen.getByRole("group", { name: "Maison" })
    )
  })

  it("leaves out badges and a footer given as a fragment of empty children", () => {
    render(
      <PricingCard
        title="Couture"
        price="$99.00"
        badges={
          <>
            {false}
            {null}
          </>
        }
        footer={<>{false}</>}
      />
    )

    expect(
      document.querySelector('[data-slot="pricing-card-badges"]')
    ).toBeNull()
    expect(
      document.querySelector('[data-slot="pricing-card-footer"]')
    ).toBeNull()
  })

  it("keeps an aria-label the caller passes", () => {
    render(
      <PricingCard
        title="Maison"
        price="$49.00"
        aria-label="Maison, $49.00 per month"
      />
    )

    expect(
      screen.getByRole("group", { name: "Maison, $49.00 per month" })
    ).toBeTruthy()
  })

  it("leaves out the price row when the price is empty", () => {
    render(<PricingCard title="Atelier" price="" period="per month" />)

    expect(
      document.querySelector('[data-slot="pricing-card-price"]')
    ).toBeNull()
  })
})
