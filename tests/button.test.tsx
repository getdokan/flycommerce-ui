import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { Select as SelectPrimitive } from "radix-ui"
import { describe, expect, it, vi } from "vitest"

import {
  Button,
  ButtonArrow,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  DialogFooter,
  DrawerFooter,
  IconProvider,
  SheetFooter,
} from "@/index"

describe("Button shape", () => {
  it("leaves the default shape without a data-shape", () => {
    render(<Button>Save</Button>)
    expect(
      screen.getByRole("button", { name: "Save" }).hasAttribute("data-shape")
    ).toBe(false)
  })

  it("marks a pill and keeps the arrow out of its name", () => {
    render(
      <Button shape="pill">
        Upgrade plan
        <ButtonArrow />
      </Button>
    )
    const button = screen.getByRole("button", { name: "Upgrade plan" })
    expect(button.getAttribute("data-shape")).toBe("pill")
    const arrow = button.querySelector('[data-slot="button-arrow"]')
    expect(arrow?.getAttribute("aria-hidden")).toBe("true")
    expect(arrow?.querySelector("svg")).not.toBeNull()
  })

  it("draws a pill as the standard rounded button, at every size and weight", () => {
    render(
      <>
        <Button shape="pill">Add product</Button>
        <Button size="sm" shape="pill">
          Renew plan
        </Button>
        <Button>Save</Button>
      </>
    )
    for (const name of ["Add product", "Renew plan", "Save"]) {
      const button = screen.getByRole("button", { name })
      expect(button.classList.contains("rounded-control")).toBe(true)
      expect(button.classList.contains("rounded-full")).toBe(false)
      expect(button.classList.contains("font-[560]")).toBe(true)
    }
    expect(
      screen.getByRole("button", { name: "Add product" }).classList
    ).toContain("h-10")
  })

  it("puts ButtonArrow in the trailing icon slot and ignores pinned", () => {
    render(
      <Button shape="pill">
        Start with Grow
        <ButtonArrow pinned />
      </Button>
    )
    const arrow = screen
      .getByRole("button", { name: "Start with Grow" })
      .querySelector('[data-slot="button-arrow"]')
    expect(arrow?.getAttribute("data-icon")).toBe("inline-end")
    expect(arrow?.hasAttribute("data-pinned")).toBe(false)
  })

  it("keeps a pill link a link", () => {
    render(
      <Button shape="pill" asChild>
        <a href="/billing">
          Change plan
          <ButtonArrow />
        </a>
      </Button>
    )
    const link = screen.getByRole("link", { name: "Change plan" })
    expect(link.getAttribute("data-shape")).toBe("pill")
    expect(link.querySelector('[data-slot="button-arrow"]')).not.toBeNull()
  })

  it("is busy and aria-disabled while loading, and stays focusable", () => {
    render(
      <Button shape="pill" loading>
        Checking with PayPal
        <ButtonArrow />
      </Button>
    )
    const button = screen.getByRole("button", { name: "Checking with PayPal" })
    expect(button.getAttribute("aria-busy")).toBe("true")
    expect(button.getAttribute("aria-disabled")).toBe("true")
    expect((button as HTMLButtonElement).disabled).toBe(false)
  })
})

describe("Button loading", () => {
  function Retry({ onClick }: { onClick: () => void }) {
    const [loading, setLoading] = React.useState(false)
    return (
      <Button
        loading={loading}
        onClick={() => {
          onClick()
          setLoading(true)
        }}
      >
        Try again
      </Button>
    )
  }

  it("keeps focus when it starts loading", async () => {
    const user = userEvent.setup()
    render(<Retry onClick={() => {}} />)
    const button = screen.getByRole("button", { name: "Try again" })
    button.focus()
    await user.keyboard("{Enter}")
    expect(button.getAttribute("aria-busy")).toBe("true")
    expect(document.activeElement).toBe(button)
  })

  it("ignores clicks, Enter and Space while loading", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Retry onClick={onClick} />)
    const button = screen.getByRole("button", { name: "Try again" })
    await user.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)

    button.focus()
    await user.keyboard("{Enter}")
    await user.keyboard(" ")
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("doesn't submit its form while loading", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <input aria-label="Note" />
        <Button type="submit" loading>
          Save
        </Button>
      </form>
    )
    await user.click(screen.getByRole("button", { name: "Save" }))
    await user.type(screen.getByRole("textbox", { name: "Note" }), "x{Enter}")
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("doesn't open a menu it triggers, by key or press, while loading", async () => {
    const user = userEvent.setup()
    const onKeyDown = vi.fn()
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button loading onKeyDown={onKeyDown}>
            Export
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>CSV</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    const button = screen.getByRole("button", { name: "Export" })
    button.focus()
    for (const key of ["{Enter}", " ", "{ArrowDown}", "{ArrowUp}"])
      await user.keyboard(key)
    fireEvent.pointerDown(button, { button: 0, pointerType: "mouse" })
    expect(screen.queryByRole("menu")).toBeNull()

    // Other keys still reach the app, and Tab still moves on.
    await user.keyboard("{Home}")
    expect(onKeyDown).toHaveBeenCalledTimes(1)
  })

  it("keeps an app's own aria-busy button clickable when it isn't loading", () => {
    const onClick = vi.fn()
    render(
      <Button aria-busy onClick={onClick}>
        Refresh
      </Button>
    )
    const button = screen.getByRole("button", { name: "Refresh" })
    expect(button.hasAttribute("data-loading")).toBe(false)
    expect(button.className).not.toMatch(/aria-busy:pointer/)
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("keeps a loading Select trigger closed on the arrow keys", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <SelectPrimitive.Root onOpenChange={onOpenChange}>
        <SelectPrimitive.Trigger asChild>
          <Button loading>Currency</Button>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content>
            <SelectPrimitive.Viewport>
              <SelectPrimitive.Item value="usd">
                <SelectPrimitive.ItemText>USD</SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    )
    screen.getByRole("combobox").focus()
    await user.keyboard("{ArrowDown}{ArrowUp}{Enter} ")
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it("lets arrow keys through on a loading button that opens no popup", async () => {
    const user = userEvent.setup()
    const onKeyDown = vi.fn()
    render(
      <Button loading onKeyDown={onKeyDown}>
        Save
      </Button>
    )
    screen.getByRole("button", { name: "Save" }).focus()
    await user.keyboard("{ArrowDown}{ArrowUp}{Enter}")
    expect(onKeyDown).toHaveBeenCalledTimes(2)
  })

  it("stays natively disabled when disabled is set as well", () => {
    render(
      <Button loading disabled>
        Save
      </Button>
    )
    expect(
      (screen.getByRole("button", { name: "Save" }) as HTMLButtonElement)
        .disabled
    ).toBe(true)
  })
})

describe("Button icon", () => {
  const iconOf = (name: string, role: "button" | "link" = "button") =>
    screen.getByRole(role, { name }).querySelector("[data-icon]")

  it("gives a primary button the icon its label means, leading or trailing", () => {
    render(
      <>
        <Button>Add category</Button>
        <Button>Export orders</Button>
        <Button>Continue</Button>
      </>
    )
    expect(iconOf("Add category")?.getAttribute("data-icon")).toBe(
      "inline-start"
    )
    expect(iconOf("Add category")?.hasAttribute("data-auto-icon")).toBe(true)
    expect(iconOf("Add category")?.getAttribute("aria-hidden")).toBe("true")
    expect(iconOf("Export orders")?.getAttribute("data-icon")).toBe(
      "inline-start"
    )
    expect(iconOf("Continue")?.getAttribute("data-icon")).toBe("inline-end")
  })

  it("leaves a label it does not know, a dismiss and other variants without one", () => {
    render(
      <>
        <Button>Ajouter</Button>
        <Button>Cancel</Button>
        <Button variant="outline">Add category</Button>
        <Button size="icon" aria-label="Add">
          +
        </Button>
      </>
    )
    for (const name of ["Ajouter", "Cancel", "Add category", "Add"])
      expect(iconOf(name)).toBeNull()
  })

  it("keeps an icon the consumer already put in the label", () => {
    render(
      <Button>
        <svg data-testid="own" />
        Add category
      </Button>
    )
    const button = screen.getByRole("button", { name: "Add category" })
    expect(button.querySelectorAll("svg")).toHaveLength(1)
    expect(button.querySelector("[data-auto-icon]")).toBeNull()
  })

  it("drops the icon with icon={null} and swaps it for a named one", () => {
    render(
      <>
        <Button icon={null}>Add category</Button>
        <Button icon="duplicate">Clone</Button>
        <Button variant="outline" icon="external">
          View store
        </Button>
      </>
    )
    expect(iconOf("Add category")).toBeNull()
    expect(iconOf("Clone")?.getAttribute("data-icon")).toBe("inline-start")
    expect(iconOf("Clone")?.hasAttribute("data-auto-icon")).toBe(false)
    expect(iconOf("View store")?.getAttribute("data-icon")).toBe("inline-end")
  })

  it("puts the icon inside an asChild link", () => {
    render(
      <Button asChild>
        <a href="/products/new">Add product</a>
      </Button>
    )
    const link = screen.getByRole("link", { name: "Add product" })
    expect(link.querySelector("[data-icon]")?.getAttribute("data-icon")).toBe(
      "inline-start"
    )
  })

  it("shows the spinner in place of the icon while loading", () => {
    render(<Button loading>Add category</Button>)
    expect(iconOf("Add category")).toBeNull()
    expect(
      screen.getByRole("button", { name: "Add category" }).querySelector("svg")
    ).not.toBeNull()
  })

  it("leaves the automatic icon out of a footer, so the padding stays even, and keeps a named one", () => {
    render(
      <>
        <div data-footer="">
          <Button>Save</Button>
          <Button icon="check">Done</Button>
        </div>
        <DialogFooter>
          <Button>Delete store</Button>
        </DialogFooter>
        <SheetFooter>
          <Button>Add category</Button>
        </SheetFooter>
        <DrawerFooter>
          <Button>Continue</Button>
        </DrawerFooter>
        <AlertDialogFooter>
          <Button>Archive</Button>
        </AlertDialogFooter>
      </>
    )
    for (const name of [
      "Save",
      "Delete store",
      "Add category",
      "Continue",
      "Archive",
    ])
      expect(
        screen.getByRole("button", { name }).querySelector("svg")
      ).toBeNull()
    expect(iconOf("Done")?.getAttribute("data-icon")).toBe("inline-start")
  })

  it("adds no second icon beside one it can't recognise by name, as after minifying", () => {
    const e = () => <svg data-testid="own" />
    render(
      <Button>
        {React.createElement(e)}
        Add product
      </Button>
    )
    const button = screen.getByRole("button", { name: "Add product" })
    expect(button.querySelectorAll("svg")).toHaveLength(1)
    expect(button.querySelector("[data-auto-icon]")).toBeNull()
  })

  it("brings the icon back when the button's own icon goes away", () => {
    const e = () => <svg />
    const { rerender } = render(
      <Button>
        {React.createElement(e)}
        Add product
      </Button>
    )
    rerender(<Button>Add product</Button>)
    expect(iconOf("Add product")?.hasAttribute("data-auto-icon")).toBe(true)
  })

  it("passes an object ref and a callback ref, with its cleanup, to the button", () => {
    const object = { current: null as HTMLButtonElement | null }
    const cleanup = vi.fn()
    const callback = vi.fn(() => cleanup)
    const { unmount } = render(
      <>
        <Button ref={object}>Save</Button>
        <Button ref={callback}>Add category</Button>
      </>
    )
    expect(object.current).toBe(screen.getByRole("button", { name: "Save" }))
    expect(callback).toHaveBeenCalledWith(
      screen.getByRole("button", { name: "Add category" })
    )
    unmount()
    expect(object.current).toBeNull()
    expect(cleanup).toHaveBeenCalledTimes(1)
    expect(callback).not.toHaveBeenCalledWith(null)
  })

  it("treats variant={null} as the primary button it looks like", () => {
    render(<Button variant={null}>Add category</Button>)
    expect(iconOf("Add category")?.hasAttribute("data-auto-icon")).toBe(true)
  })

  it("passes icon through AlertDialogAction", () => {
    render(
      <AlertDialog open>
        <AlertDialogContent>
          <AlertDialogTitle>Delete store?</AlertDialogTitle>
          <AlertDialogDescription>It can't be undone.</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogAction icon="delete">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
    const action = screen.getByRole("button", { name: "Delete" })
    expect(action.hasAttribute("icon")).toBe(false)
    const slot = action.querySelector("[data-icon]")
    expect(slot?.getAttribute("data-icon")).toBe("inline-start")
    expect(slot?.querySelector("[data-icon-name=delete]")).not.toBeNull()
  })

  it("draws the icon through Icon, so an IconProvider swaps its glyph", () => {
    const Plus = () => <svg data-testid="plus" />
    render(
      <IconProvider glyphs={{ add: Plus }}>
        <Button>Add category</Button>
      </IconProvider>
    )
    expect(screen.getByTestId("plus")).toBeTruthy()
  })
})
