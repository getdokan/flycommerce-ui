import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import {
  NavTabs,
  NavTabsLink,
  TabCount,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/index"

const count = () => document.querySelector<HTMLElement>("[data-slot=tab-count]")
const shown = () => count()!.querySelector("[aria-hidden=true]")!.textContent

describe("TabCount", () => {
  it("groups the number for the locale it is given", () => {
    const { rerender } = render(
      <TabCount value={1234} max={9999} locale="en-US" />
    )
    expect(shown()).toBe("1,234")
    rerender(<TabCount value={1234} max={9999} locale="de-DE" />)
    expect(shown()).toBe("1.234")
  })

  it("names the count in text a screen reader always reads, with the bare figure hidden from it", () => {
    render(
      <NavTabs aria-label="Refund status">
        <NavTabsLink href="#all">
          All
          <TabCount value={12} />
        </NavTabsLink>
      </NavTabs>
    )
    expect(count()!.hasAttribute("aria-label")).toBe(false)
    expect(count()!.querySelector("[aria-hidden=true]")!.textContent).toBe("12")
    expect(count()!.querySelector(".sr-only")!.textContent).toBe("12 items")
    expect(screen.getByRole("link", { name: /^All\s*12 items$/ })).toBeTruthy()
  })

  it("caps at 999 unless told otherwise", () => {
    const { rerender } = render(<TabCount value={1000} />)
    expect(shown()).toBe("999+")
    rerender(<TabCount value={999} />)
    expect(shown()).toBe("999")
    rerender(<TabCount value={25} max={9} />)
    expect(shown()).toBe("9+")
  })

  it("takes a translated name, which gets the number and what is shown", () => {
    render(
      <TabCount value={1000} label={(value, shown) => `${shown} of ${value}`} />
    )
    expect(count()!.querySelector(".sr-only")!.textContent).toBe("999+ of 1000")
  })

  it("shows zero, and nothing while the count isn't known", () => {
    const { rerender } = render(<TabCount value={0} />)
    expect(shown()).toBe("0")
    rerender(<TabCount value={undefined} />)
    expect(count()).toBeNull()
    rerender(<TabCount value={null} />)
    expect(count()).toBeNull()
  })

  it("sits in a route tab and a panel tab, each marked as the group it styles by", () => {
    render(
      <>
        <NavTabs aria-label="Refund status">
          <NavTabsLink href="#all" active>
            All
            <TabCount value={12} />
          </NavTabsLink>
        </NavTabs>
        <Tabs defaultValue="open">
          <TabsList>
            <TabsTrigger value="open">
              Open
              <TabCount value={3} />
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </>
    )
    const link = screen.getByRole("link", { name: /All/ })
    const tab = screen.getByRole("tab", { name: /Open/ })
    expect(link.classList.contains("group/tab")).toBe(true)
    expect(tab.classList.contains("group/tab")).toBe(true)
    expect(link.querySelector("[data-slot=tab-count]")).not.toBeNull()
    expect(tab.querySelector("[data-slot=tab-count]")).not.toBeNull()
  })
})
