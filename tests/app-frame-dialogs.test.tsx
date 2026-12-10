import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import {
  AlertDialog,
  CommandDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/index"
import { applyTailwind } from "./tailwind"

// Inside the dashboard an app's frame is as tall as its page; @flycommerce/app-bridge sets these to the part on screen.
const TOP = "var(--flycom-viewport-top,0px)"
const HEIGHT = "var(--flycom-viewport-height,100dvh)"

const style = (name: string) =>
  getComputedStyle(
    screen.getByRole(name === "alert" ? "alertdialog" : "dialog")
  )

describe("dialogs inside an app's frame", () => {
  it("centres a dialog on the part of the frame on screen, no taller than it", async () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Preview</DialogTitle>
          <DialogDescription>Bonsai Tree</DialogDescription>
        </DialogContent>
      </Dialog>
    )
    await applyTailwind()

    expect(style("dialog").top).toBe(`calc(${TOP} + ${HEIGHT} / 2)`)
    expect(style("dialog").maxHeight).toBe(`calc(${HEIGHT} - 2rem)`)
  })

  it("puts the command palette a third of the way down the part on screen", async () => {
    render(<CommandDialog open>Search</CommandDialog>)
    await applyTailwind()

    expect(style("dialog").top).toBe(`calc(${TOP} + ${HEIGHT} / 3)`)
  })

  it("centres an alert dialog the same way", async () => {
    render(
      <AlertDialog open>
        <AlertDialogContent>
          <AlertDialogTitle>Remove the model?</AlertDialogTitle>
          <AlertDialogDescription>
            Shoppers stop seeing it.
          </AlertDialogDescription>
        </AlertDialogContent>
      </AlertDialog>
    )
    await applyTailwind()

    expect(style("alert").top).toBe(`calc(${TOP} + ${HEIGHT} / 2)`)
  })

  it("runs a side sheet from the top to the bottom of the part on screen", async () => {
    render(
      <Sheet open>
        <SheetContent>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Narrow the list.</SheetDescription>
        </SheetContent>
      </Sheet>
    )
    await applyTailwind()

    expect(style("dialog").top).toBe(TOP)
    expect(style("dialog").height).toBe(HEIGHT)
  })

  it("seats a bottom sheet on the bottom edge of the part on screen", async () => {
    render(
      <Sheet open>
        <SheetContent side="bottom">
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Narrow the list.</SheetDescription>
        </SheetContent>
      </Sheet>
    )
    await applyTailwind()

    expect(style("dialog").bottom).toBe(`calc(100dvh - ${TOP} - ${HEIGHT})`)
  })

  it("seats a drawer on the bottom edge of the part on screen, at most 80% of it", async () => {
    render(
      <Drawer open>
        <DrawerContent>
          <DrawerTitle>Variants</DrawerTitle>
          <DrawerDescription>Pick one.</DrawerDescription>
        </DrawerContent>
      </Drawer>
    )
    await applyTailwind()

    expect(style("dialog").bottom).toBe(`calc(100dvh - ${TOP} - ${HEIGHT})`)
    expect(style("dialog").maxHeight).toBe(
      "calc(var(--flycom-viewport-height,100vh) * 0.8)"
    )
  })

  // app-bridge tells the dashboard a modal is open by this, so it can dim around the frame.
  it.each([
    [
      "a dialog",
      <Dialog open key="d">
        <DialogContent>
          <DialogTitle>A</DialogTitle>
          <DialogDescription>a</DialogDescription>
        </DialogContent>
      </Dialog>,
      "dialog",
    ],
    [
      "an alert dialog",
      <AlertDialog open key="a">
        <AlertDialogContent>
          <AlertDialogTitle>A</AlertDialogTitle>
          <AlertDialogDescription>a</AlertDialogDescription>
        </AlertDialogContent>
      </AlertDialog>,
      "alertdialog",
    ],
    [
      "a sheet",
      <Sheet open key="s">
        <SheetContent>
          <SheetTitle>A</SheetTitle>
          <SheetDescription>a</SheetDescription>
        </SheetContent>
      </Sheet>,
      "dialog",
    ],
    [
      "a drawer",
      <Drawer open key="r">
        <DrawerContent>
          <DrawerTitle>A</DrawerTitle>
          <DrawerDescription>a</DrawerDescription>
        </DrawerContent>
      </Drawer>,
      "dialog",
    ],
  ] as const)("marks %s as modal", (_, element, role) => {
    render(element)
    expect(screen.getByRole(role).getAttribute("aria-modal")).toBe("true")
  })

  it("does not call a dialog, sheet or drawer modal when it is opened with modal={false}", () => {
    render(
      <>
        <Dialog open modal={false}>
          <DialogContent>
            <DialogTitle>Chat</DialogTitle>
            <DialogDescription>Ask anything.</DialogDescription>
          </DialogContent>
        </Dialog>
        <Sheet open modal={false}>
          <SheetContent>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Narrow the list.</SheetDescription>
          </SheetContent>
        </Sheet>
        <Drawer open modal={false}>
          <DrawerContent>
            <DrawerTitle>Variants</DrawerTitle>
            <DrawerDescription>Pick one.</DrawerDescription>
          </DrawerContent>
        </Drawer>
      </>
    )

    const flag = (slot: string) =>
      document
        .querySelector(`[data-slot="${slot}"]`)
        ?.getAttribute("aria-modal")
    expect([
      flag("dialog-content"),
      flag("sheet-content"),
      flag("drawer-content"),
    ]).toEqual(["false", "false", "false"])
  })
})
