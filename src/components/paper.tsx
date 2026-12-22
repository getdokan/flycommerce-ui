"use client"

import * as React from "react"
import { cn } from "cn"

// Blank text, booleans and fragments of only those draw nothing, so their slot is left out.
function hasContent(node: React.ReactNode): boolean {
  if (node === null || node === undefined || typeof node === "boolean")
    return false
  if (typeof node === "string") return node.trim() !== ""
  if (Array.isArray(node)) return node.some(hasContent)
  if (React.isValidElement(node) && node.type === React.Fragment)
    return hasContent((node.props as { children?: React.ReactNode }).children)
  return true
}

type PaperProps = React.ComponentProps<"article">

/** A document laid out like a printed sheet (invoice, statement, slip): light in both themes; print it with `printPaper`. */
function Paper({ className, ...props }: PaperProps) {
  return (
    <article
      data-slot="paper"
      className={cn(
        "mx-auto w-full max-w-3xl min-w-0 rounded-sm border border-border bg-card px-6 py-8 [overflow-wrap:anywhere] text-foreground shadow-preview sm:px-12 sm:py-12",
        "print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none",
        className
      )}
      {...props}
    />
  )
}

type PaperHeaderProps = Omit<React.ComponentProps<"header">, "title"> & {
  /** The issuer's mark, e.g. an `<img>` of the store logo; left out when empty. */
  logo?: React.ReactNode
  /** "Invoice PL-2044". */
  title: React.ReactNode
  /** The title's heading level; 1 by default, as the document's own title. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  /** One muted line under the title, e.g. "Issued Sun 1 Nov 2026 · Paid". */
  meta?: React.ReactNode
}

/** The logo at the start, the title and a meta line at the end. */
function PaperHeader({
  logo,
  title,
  headingLevel = 1,
  meta,
  className,
  ...props
}: PaperHeaderProps) {
  return (
    <header
      data-slot="paper-header"
      className={cn(
        "flex flex-wrap items-start justify-between gap-6",
        className
      )}
      {...props}
    >
      {hasContent(logo) && (
        <div data-slot="paper-logo" className="flex min-w-0 shrink-0">
          {logo}
        </div>
      )}
      <div className="ms-auto min-w-0 text-end">
        <div
          role="heading"
          aria-level={headingLevel}
          data-slot="paper-title"
          className="type-body-s font-bold"
        >
          {title}
        </div>
        {hasContent(meta) && (
          <p
            data-slot="paper-meta"
            className="mt-1 type-caption-m text-muted-foreground tabular-nums"
          >
            {meta}
          </p>
        )}
      </div>
    </header>
  )
}

/** The parties side by side ("Billed to", "Issued by"), stacked when the sheet is narrow. */
function PaperParties({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="paper-parties"
      className={cn("mt-8 grid gap-6 sm:grid-cols-2", className)}
      {...props}
    />
  )
}

type PaperPartyProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** "Billed to". */
  label: React.ReactNode
  /** The store or person, e.g. "Bastide Homme". */
  name: React.ReactNode
}

/** One party: a small label, the name, then its lines (owner, address) as children. */
function PaperParty({
  label,
  name,
  className,
  children,
  ...props
}: PaperPartyProps) {
  const labelId = React.useId()
  return (
    <section
      data-slot="paper-party"
      aria-labelledby={labelId}
      className={cn("min-w-0 sm:even:text-end", className)}
      {...props}
    >
      <p
        id={labelId}
        className="type-caption-s font-semibold tracking-wider text-muted-foreground uppercase"
      >
        {label}
      </p>
      <p className="mt-1 type-caption-l font-semibold">{name}</p>
      {hasContent(children) && (
        <div className="type-caption-m text-muted-foreground">{children}</div>
      )}
    </section>
  )
}

type PaperLinesColumn = {
  header: React.ReactNode
  /** `end` for amounts; their figures line up. */
  align?: "start" | "end"
  /** Smaller, muted cells for a detail beside the item, such as the period. */
  muted?: boolean
}

type PaperLinesProps = Omit<React.ComponentProps<"table">, "children"> & {
  columns: ReadonlyArray<PaperLinesColumn>
  /** One cell per column, in order. */
  rows: ReadonlyArray<ReadonlyArray<React.ReactNode>>
  /** Names the table for screen readers, e.g. "Invoice lines". */
  caption?: React.ReactNode
}

/** The document's lines (item, period, amount); a row never splits across printed pages. */
function PaperLines({
  columns,
  rows,
  caption,
  className,
  ...props
}: PaperLinesProps) {
  const cell = "px-2 py-2.5 align-baseline first:ps-0 last:pe-0"
  const alignOf = (index: number) =>
    columns[index]?.align === "end"
      ? "text-end whitespace-nowrap tabular-nums"
      : "text-start"
  return (
    <div
      data-slot="paper-lines"
      className="mt-8 overflow-x-auto print:overflow-visible"
    >
      <table className={cn("w-full border-collapse", className)} {...props}>
        {hasContent(caption) && (
          <caption className="sr-only">{caption}</caption>
        )}
        <thead>
          <tr className="border-b border-border">
            {columns.map((column, index) => (
              <th
                key={index}
                scope="col"
                className={cn(
                  cell,
                  alignOf(index),
                  "type-caption-m font-semibold text-muted-foreground"
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              data-slot="paper-line"
              className="break-inside-avoid border-b border-border-subtle"
            >
              {columns.map((_, index) => (
                <td
                  key={index}
                  className={cn(
                    cell,
                    alignOf(index),
                    columns[index]?.muted
                      ? "type-caption-m text-muted-foreground"
                      : "type-caption-l",
                    index === 0 && "font-medium"
                  )}
                >
                  {row[index]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Subtotal, tax and total rows under the lines, at the end of the sheet. */
function PaperTotals({ className, ...props }: React.ComponentProps<"dl">) {
  return (
    <dl
      data-slot="paper-totals"
      className={cn(
        "ms-auto mt-6 w-full max-w-xs break-inside-avoid space-y-1.5",
        className
      )}
      {...props}
    />
  )
}

type PaperTotalProps = React.ComponentProps<"div"> & {
  /** "Subtotal", "Tax, Standard rate 10%", "Paid". */
  label: React.ReactNode
  /** The amount due or paid: bold, above a rule. */
  grand?: boolean
}

/** One total: the label at the start, the amount (children) at the end. */
function PaperTotal({
  label,
  grand = false,
  className,
  children,
  ...props
}: PaperTotalProps) {
  return (
    <div
      data-slot="paper-total"
      data-grand={grand || undefined}
      className={cn(
        "flex justify-between gap-4 type-caption-l",
        grand && "border-t border-border pt-2 font-bold",
        className
      )}
      {...props}
    >
      <dt className={cn("min-w-0", !grand && "text-foreground-secondary")}>
        {label}
      </dt>
      <dd className="shrink-0 text-end whitespace-nowrap tabular-nums">
        {children}
      </dd>
    </div>
  )
}

/** Muted lines at the foot of the sheet: the payment method, the issuer's site. */
function PaperFooter({ className, ...props }: React.ComponentProps<"footer">) {
  return (
    <footer
      data-slot="paper-footer"
      className={cn(
        "mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4 type-caption-m text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Paper,
  PaperHeader,
  PaperParties,
  PaperParty,
  PaperLines,
  PaperTotals,
  PaperTotal,
  PaperFooter,
  type PaperProps,
  type PaperHeaderProps,
  type PaperPartyProps,
  type PaperLinesColumn,
  type PaperLinesProps,
  type PaperTotalProps,
}

type PrintPaperOptions = {
  /** The printed page: `@page` declarations. A4 with a 12 mm margin by default; a label might be `size: 4in 6in; margin: 0`. */
  page?: string
}

// An image, font or stylesheet that never answers must not hold the print forever.
const ASSET_WAIT_MS = 5000

const FRAME_ATTRIBUTE = "data-print-paper"

const settled = (node: Element) =>
  new Promise<void>((done) => {
    node.addEventListener("load", () => done(), { once: true })
    node.addEventListener("error", () => done(), { once: true })
  })

async function assetsReady(doc: Document) {
  await Promise.all([
    ...Array.from(doc.images).map((image) =>
      image.complete ? undefined : settled(image)
    ),
    ...Array.from(
      doc.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')
    ).map((link) => (link.sheet ? undefined : settled(link))),
  ])
  // Fonts start loading only once the styled sheet is laid out, so ask for a layout before waiting for them.
  void doc.body.offsetHeight
  await doc.fonts?.ready
}

const waitForAssets = (doc: Document) =>
  Promise.race([
    assetsReady(doc),
    new Promise((done) => setTimeout(done, ASSET_WAIT_MS)),
  ])

const rulesOf = (sheet: CSSStyleSheet) => {
  try {
    return Array.from(sheet.cssRules, (rule) => rule.cssText).join("\n")
  } catch {
    return ""
  }
}

// Rules added with insertRule (CSS-in-JS in production) or adopted sheets have no text to clone, so they are written out.
function copyStyles(doc: Document) {
  const textStyle = (css: string) => {
    const style = doc.createElement("style")
    style.textContent = css
    doc.head.appendChild(style)
  }
  document
    .querySelectorAll<HTMLLinkElement | HTMLStyleElement>(
      'link[rel="stylesheet"], style'
    )
    .forEach((node) => {
      const sheet = node.sheet as CSSStyleSheet | null
      if (
        node instanceof HTMLStyleElement &&
        !node.textContent?.trim() &&
        sheet
      )
        textStyle(rulesOf(sheet))
      else doc.head.appendChild(doc.importNode(node, true))
    })
  for (const sheet of document.adoptedStyleSheets ?? [])
    textStyle(rulesOf(sheet))
}

// The page's own attributes, without a dialog's scroll lock or the dark theme: the paper prints light.
function copyPageAttributes(from: Element, to: Element) {
  for (const name of ["id", "class", "lang", "dir"]) {
    const value = from.getAttribute(name)
    if (value !== null) to.setAttribute(name, value)
  }
  to.classList.remove("dark")
  if (!to.classList.length) to.removeAttribute("class")
}

// An ancestor keeps its attributes and custom properties (a brand colour) but not its layout.
function wrapperFor(doc: Document, ancestor: HTMLElement) {
  const copy = doc.createElement(ancestor.tagName.toLowerCase())
  for (const { name, value } of Array.from(ancestor.attributes))
    if (name !== "style") copy.setAttribute(name, value)
  const custom = Array.from(ancestor.style)
    .filter((name) => name.startsWith("--"))
    .map((name) => `${name}: ${ancestor.style.getPropertyValue(name).trim()}`)
  copy.setAttribute("style", [...custom, "display: contents"].join("; "))
  return copy
}

// A canvas another origin drew on can't be read; it prints blank as before.
const canvasPicture = (canvas: HTMLCanvasElement) => {
  try {
    return canvas.toDataURL()
  } catch {
    return ""
  }
}

// A clone has no canvas bitmap and a hidden frame never loads a lazy or small responsive image, so both are fixed up.
function copyMedia(source: HTMLElement, copy: HTMLElement) {
  const sources = source.querySelectorAll("img, canvas")
  const copies = copy.querySelectorAll("img, canvas")
  sources.forEach((from, index) => {
    const to = copies[index]
    if (!to) return
    if (from instanceof HTMLCanvasElement) {
      const picture = canvasPicture(from)
      if (!picture) return
      const image = to.ownerDocument.createElement("img")
      for (const { name, value } of Array.from(to.attributes))
        image.setAttribute(name, value)
      image.setAttribute("src", picture)
      image.setAttribute("alt", from.getAttribute("aria-label") ?? "")
      to.replaceWith(image)
      return
    }
    const image = from as HTMLImageElement
    to.setAttribute("loading", "eager")
    // A lazy image the page has not loaded has no chosen file yet, so its sources stay.
    if (!image.currentSrc) return
    to.setAttribute("src", image.currentSrc)
    to.removeAttribute("srcset")
    to.removeAttribute("sizes")
    to.closest("picture")
      ?.querySelectorAll("source")
      .forEach((node) => node.remove())
  })
}

/**
 * Prints one element on its own, without the page around it. A hidden frame gets the page's stylesheets and the
 * element inside copies of its ancestors drawn as `display: contents`, so scoped styles (`.fc-ui`) still apply.
 * Resolves once the print dialog has been opened; the frame goes when printing is over.
 */
async function printPaper(
  element: HTMLElement,
  { page = "size: A4; margin: 12mm;" }: PrintPaperOptions = {}
): Promise<void> {
  document
    .querySelectorAll(`iframe[${FRAME_ATTRIBUTE}]`)
    .forEach((frame) => frame.remove())
  const frame = document.createElement("iframe")
  frame.setAttribute(FRAME_ATTRIBUTE, "")
  frame.setAttribute("aria-hidden", "true")
  frame.setAttribute("tabindex", "-1")
  frame.style.cssText =
    "position:fixed;inset-inline-end:0;bottom:0;width:0;height:0;border:0;visibility:hidden;"
  document.body.appendChild(frame)
  const doc = frame.contentDocument
  const view = frame.contentWindow
  if (!doc || !view) {
    frame.remove()
    throw new Error("The print frame could not be opened.")
  }

  doc.open()
  doc.write("<!doctype html><html><head></head><body></body></html>")
  doc.close()
  copyPageAttributes(document.documentElement, doc.documentElement)
  copyPageAttributes(document.body, doc.body)
  doc.head.innerHTML = `<meta charset="utf-8"><title>${document.title.replace(/</g, "&lt;")}</title>`
  copyStyles(doc)
  const pageStyle = doc.createElement("style")
  pageStyle.textContent = `@page { ${page} } html, body { margin: 0; background: #fff; height: auto !important; overflow: visible !important; }`
  doc.head.appendChild(pageStyle)

  let parent: HTMLElement = doc.body
  const chain: HTMLElement[] = []
  for (
    let node = element.parentElement;
    node && node !== document.body;
    node = node.parentElement
  )
    chain.unshift(node)
  for (const ancestor of chain) {
    const copy = wrapperFor(doc, ancestor)
    parent.appendChild(copy)
    parent = copy
  }
  const copy = doc.importNode(element, true)
  copyMedia(element, copy)
  parent.appendChild(copy)

  await waitForAssets(doc)
  // Firefox and Safari return from print() while the dialog is still open, so the frame stays until afterprint.
  view.addEventListener("afterprint", () => frame.remove(), { once: true })
  view.focus()
  view.print()
}

export { printPaper, type PrintPaperOptions }
