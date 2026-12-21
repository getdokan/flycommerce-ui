import { render, screen, within } from "@testing-library/react"
import { compile } from "tailwindcss"
import { afterEach, describe, expect, it, vi } from "vitest"

import componentsCss from "@/styles/components.css?raw"
import themeCss from "@/styles/theme.css?raw"

import {
  Paper,
  PaperFooter,
  PaperHeader,
  PaperLines,
  PaperParties,
  PaperParty,
  PaperTotal,
  PaperTotals,
  printPaper,
} from "@/index"

function Invoice({ setup = true }: { setup?: boolean }) {
  return (
    <Paper aria-label="Invoice PL-2044">
      <PaperHeader
        logo={<img src="logo.png" alt="Maison Oriel" />}
        title="Invoice PL-2044"
        meta="Issued Sun 1 Nov 2026 · Paid"
      />
      <PaperParties>
        <PaperParty label="Billed to" name="Bastide Homme">
          Léa Martin · 12 rue de Sèvres, Paris
        </PaperParty>
        <PaperParty label="Issued by" name="Maison Oriel">
          4 Place Vendôme, Paris
        </PaperParty>
      </PaperParties>
      <PaperLines
        caption="Invoice lines"
        columns={[
          { header: "Item" },
          { header: "Period", muted: true },
          { header: "Amount", align: "end" },
        ]}
        rows={[
          ["Maison plan", "Nov 1 to Dec 1, 2026", "$49.00"],
          ...(setup ? [["Setup fee", "One time", "$25.00"]] : []),
        ]}
      />
      <PaperTotals>
        <PaperTotal label="Subtotal">$74.00</PaperTotal>
        <PaperTotal label="Tax, Standard rate 10%">$7.40</PaperTotal>
        <PaperTotal label="Paid" grand>
          $81.40
        </PaperTotal>
      </PaperTotals>
      <PaperFooter>
        <span>Mastercard ending 5521</span>
        <span>maisonoriel.com</span>
      </PaperFooter>
    </Paper>
  )
}

describe("Paper", () => {
  it("is an article named by its label, with the title as its heading", () => {
    render(<Invoice />)
    const paper = screen.getByRole("article", { name: "Invoice PL-2044" })
    expect(paper.getAttribute("data-slot")).toBe("paper")
    expect(
      within(paper).getByRole("heading", { level: 1, name: "Invoice PL-2044" })
    ).toBeTruthy()
    expect(screen.getByText("Issued Sun 1 Nov 2026 · Paid")).toBeTruthy()
    expect(screen.getByRole("img", { name: "Maison Oriel" })).toBeTruthy()
  })

  it("is light in both themes: every token the dark theme changes keeps its light value on the paper", () => {
    const block = (selector: string) => {
      const at = themeCss.indexOf(`${selector} {`)
      expect(at).toBeGreaterThan(-1)
      const body = themeCss.slice(at, themeCss.indexOf("}", at))
      return new Map(
        Array.from(body.matchAll(/(--[\w-]+):\s*([^;]+);/g), (m) => [
          m[1],
          m[2].trim(),
        ])
      )
    }
    const light = block(":root")
    const dark = block('[data-theme="dark"],\n.dark')
    const paper = block('[data-slot="paper"]')
    const changed = [...dark.keys()].filter((t) => !t.startsWith("--sidebar"))
    expect(changed.length).toBeGreaterThan(40)
    for (const token of changed)
      expect([token, paper.get(token)]).toEqual([token, light.get(token)])
    expect(themeCss).toMatch(
      /\[data-slot="paper"\] \{[^}]*color-scheme: light;/
    )
  })

  it("keeps dark: utilities off the paper's parts", async () => {
    const { build } = await compile(`${componentsCss}\n@tailwind utilities;`)
    const out = build(["dark:bg-input/30"])
    const rule = out.slice(out.indexOf(".dark\\:bg-input\\/30"))
    expect(rule).toContain(
      ':not(:where([data-slot="paper"], [data-slot="paper"] *))'
    )
  })

  it("drops its frame and shadow in print", () => {
    render(<Invoice />)
    const paper = screen.getByRole("article")
    for (const name of [
      "print:shadow-none",
      "print:border-0",
      "print:p-0",
      "print:max-w-none",
    ])
      expect(paper.className).toContain(name)
    // A scroll box would cut a long table at the first printed page.
    const lines = paper.querySelector('[data-slot="paper-lines"]')!
    expect(lines.className).toContain("print:overflow-visible")
  })

  it("names each party by its label", () => {
    render(<Invoice />)
    const billed = screen.getByRole("region", { name: "Billed to" })
    expect(within(billed).getByText("Bastide Homme")).toBeTruthy()
    expect(within(billed).getByText(/12 rue de Sèvres/)).toBeTruthy()
    expect(screen.getByRole("region", { name: "Issued by" })).toBeTruthy()
  })

  it("draws the lines as a table with its headers, amounts at the end", () => {
    render(<Invoice />)
    const table = screen.getByRole("table", { name: "Invoice lines" })
    const headers = within(table)
      .getAllByRole("columnheader")
      .map((cell) => cell.textContent)
    expect(headers).toEqual(["Item", "Period", "Amount"])
    const rows = within(table).getAllByRole("row").slice(1)
    expect(rows).toHaveLength(2)
    const amount = within(rows[1]).getByRole("cell", { name: "$25.00" })
    expect(amount.className).toContain("text-end")
    expect(amount.className).toContain("tabular-nums")
    // An amount never breaks inside its figures on a narrow sheet.
    expect(amount.className).toContain("whitespace-nowrap")
    expect(rows[0].className).toContain("break-inside-avoid")
  })

  it("draws a muted column's cells smaller and muted, for a detail such as the period", () => {
    render(<Invoice />)
    const [plan] = within(screen.getByRole("table", { name: "Invoice lines" }))
      .getAllByRole("row")
      .slice(1)
    const period = within(plan).getByRole("cell", {
      name: "Nov 1 to Dec 1, 2026",
    })
    expect(period.className).toContain("type-caption-m")
    expect(period.className).toContain("text-muted-foreground")
    expect(period.className).not.toContain("type-caption-l")
    const item = within(plan).getByRole("cell", { name: "Maison plan" })
    expect(item.className).toContain("type-caption-l")
    expect(item.className).not.toContain("text-muted-foreground")
  })

  it("leaves the setup fee row out when there is none", () => {
    render(<Invoice setup={false} />)
    expect(screen.getAllByRole("row")).toHaveLength(2)
    expect(screen.queryByText("Setup fee")).toBeNull()
  })

  it("reads each total as a term and its amount, the grand total bold above a rule", () => {
    const { container } = render(<Invoice />)
    const terms = Array.from(container.querySelectorAll("dt")).map(
      (dt) => dt.textContent
    )
    expect(terms).toEqual(["Subtotal", "Tax, Standard rate 10%", "Paid"])
    const grand = container.querySelector(
      '[data-slot="paper-total"][data-grand]'
    )
    expect(grand?.textContent).toBe("Paid$81.40")
    expect(grand?.className).toContain("font-bold")
    expect(grand?.className).toContain("border-t")
  })

  it("leaves out an empty logo, meta and party lines", () => {
    const { container } = render(
      <Paper aria-label="Receipt">
        <PaperHeader logo={<></>} title="Receipt" meta=" " />
        <PaperParties>
          <PaperParty label="Billed to" name="Lune Atelier" />
        </PaperParties>
      </Paper>
    )
    expect(container.querySelector('[data-slot="paper-logo"]')).toBeNull()
    expect(container.querySelector('[data-slot="paper-meta"]')).toBeNull()
    const party = screen.getByRole("region", { name: "Billed to" })
    expect(party.children).toHaveLength(2)
  })

  it("takes another heading level for the title", () => {
    render(<PaperHeader title="Statement" headingLevel={2} />)
    expect(
      screen.getByRole("heading", { level: 2, name: "Statement" })
    ).toBeTruthy()
  })
})

describe("printPaper", () => {
  afterEach(() => {
    document.body.innerHTML = ""
    document.body.removeAttribute("style")
    document.body.removeAttribute("data-scroll-locked")
    document.documentElement.className = ""
    document.documentElement.removeAttribute("data-theme")
    document.head
      .querySelectorAll("style[data-test]")
      .forEach((n) => n.remove())
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  // jsdom has no print dialog: the frame's print is replaced as soon as the frame is added.
  function start(
    element: HTMLElement,
    options?: Parameters<typeof printPaper>[1]
  ) {
    const done = printPaper(element, options)
    const frames = document.body.querySelectorAll("iframe")
    const frame = frames[frames.length - 1]
    const print = vi.fn()
    frame.contentWindow!.print = print
    return { done, frame, print }
  }

  function mount() {
    const style = document.createElement("style")
    style.setAttribute("data-test", "")
    style.textContent = ".fc-ui .x { color: red }"
    document.head.appendChild(style)
    document.documentElement.classList.add("dark")
    document.documentElement.setAttribute("data-theme", "dark")
    document.documentElement.setAttribute("lang", "fr")
    const shell = document.createElement("div")
    shell.className = "fc-ui"
    shell.innerHTML =
      '<main class="h-screen overflow-hidden" style="padding: 9px; --primary: #c2410c" id="app"><nav>Sidebar</nav><div class="page"><article data-slot="paper"><p>Invoice PL-2044</p></article></div></main>'
    document.body.appendChild(shell)
    return shell.querySelector<HTMLElement>('[data-slot="paper"]')!
  }

  it("prints only the element, inside its ancestors drawn as contents, with the page's styles", async () => {
    const paper = mount()
    const { done, frame, print } = start(paper)
    await done
    const doc = frame.contentDocument!
    expect(print).toHaveBeenCalledOnce()
    expect(doc.body.textContent).toBe("Invoice PL-2044")
    expect(doc.body.textContent).not.toContain("Sidebar")
    const scope = doc.body.firstElementChild as HTMLElement
    expect(scope.className).toBe("fc-ui")
    expect(scope.getAttribute("style")).toBe("display: contents")
    const main = scope.firstElementChild as HTMLElement
    expect(main.className).toBe("h-screen overflow-hidden")
    // Rules such as `#app .x` still match: the frame is its own document, so the id is not repeated.
    expect(main.id).toBe("app")
    expect(doc.querySelector('[data-slot="paper"]')).toBeTruthy()
    expect(doc.head.textContent).toContain(".fc-ui .x { color: red }")
    expect(doc.documentElement.getAttribute("lang")).toBe("fr")
  })

  it("keeps an ancestor's custom properties, not its layout", async () => {
    const paper = mount()
    const { done, frame } = start(paper)
    await done
    const main = frame.contentDocument!.querySelector("main")!
    expect(main.style.getPropertyValue("--primary").trim()).toBe("#c2410c")
    expect(main.style.display).toBe("contents")
    expect(main.style.padding).toBe("")
  })

  it("prints light: the page's dark theme stays behind", async () => {
    const paper = mount()
    const { done, frame } = start(paper)
    await done
    const html = frame.contentDocument!.documentElement
    expect(html.classList.contains("dark")).toBe(false)
    expect(html.getAttribute("data-theme")).toBeNull()
  })

  it("leaves a dialog's scroll lock behind", async () => {
    const paper = mount()
    document.body.setAttribute("data-scroll-locked", "1")
    document.body.setAttribute(
      "style",
      "overflow: hidden; padding-right: 15px; pointer-events: none"
    )
    document.body.setAttribute("dir", "rtl")
    const { done, frame } = start(paper)
    await done
    const doc = frame.contentDocument!
    expect(doc.body.hasAttribute("data-scroll-locked")).toBe(false)
    expect(doc.body.getAttribute("style")).toBeNull()
    expect(doc.body.getAttribute("dir")).toBe("rtl")
    expect(doc.head.textContent).toContain("overflow: visible !important")
  })

  it("copies rules a style element holds only in its sheet", async () => {
    const paper = mount()
    const emotion = document.createElement("style")
    emotion.setAttribute("data-test", "")
    document.head.appendChild(emotion)
    emotion.sheet!.insertRule(".css-1x { color: green; }")
    const { done, frame } = start(paper)
    await done
    expect(frame.contentDocument!.head.textContent).toContain(".css-1x")
  })

  it("prints a canvas as the picture it holds", async () => {
    const paper = mount()
    const canvas = document.createElement("canvas")
    canvas.className = "qr"
    canvas.width = 96
    canvas.height = 96
    paper.appendChild(canvas)
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
      "data:image/png;base64,UVI="
    )
    const { done, frame } = start(paper)
    await done
    const doc = frame.contentDocument!
    expect(doc.querySelector("canvas")).toBeNull()
    const picture = doc.querySelector("img.qr")!
    expect(picture.getAttribute("src")).toBe("data:image/png;base64,UVI=")
    expect(picture.getAttribute("width")).toBe("96")
  })

  it("loads lazy and responsive images at once, at full size", async () => {
    vi.useFakeTimers()
    const paper = mount()
    paper.insertAdjacentHTML(
      "beforeend",
      '<img alt="Logo" loading="lazy" src="logo-1x.png" srcset="logo-1x.png 1x, logo-2x.png 2x" sizes="120px">'
    )
    Object.defineProperty(paper.querySelector("img")!, "currentSrc", {
      value: "http://localhost/logo-2x.png",
    })
    const { done, frame } = start(paper)
    await vi.advanceTimersByTimeAsync(5000)
    await done
    const copy = frame.contentDocument!.querySelector("img")!
    expect(copy.getAttribute("loading")).toBe("eager")
    expect(copy.hasAttribute("srcset")).toBe(false)
    expect(copy.hasAttribute("sizes")).toBe(false)
    expect(copy.getAttribute("src")).toBe("http://localhost/logo-2x.png")
  })

  it("keeps the sources of a lazy image the page has not loaded yet", async () => {
    vi.useFakeTimers()
    const paper = mount()
    paper.insertAdjacentHTML(
      "beforeend",
      '<picture><source srcset="logo.webp" type="image/webp"><img alt="Logo" loading="lazy" srcset="logo-1x.png 1x, logo-2x.png 2x" sizes="120px"></picture>'
    )
    const { done, frame } = start(paper)
    await vi.advanceTimersByTimeAsync(5000)
    await done
    const copy = frame.contentDocument!.querySelector("img")!
    expect(copy.getAttribute("loading")).toBe("eager")
    expect(copy.getAttribute("srcset")).toBe("logo-1x.png 1x, logo-2x.png 2x")
    expect(copy.getAttribute("sizes")).toBe("120px")
    expect(frame.contentDocument!.querySelectorAll("source")).toHaveLength(1)
  })

  it("waits for the fonts the sheet asks for", async () => {
    const paper = mount()
    let loaded!: () => void
    const ready = new Promise<void>((done) => (loaded = done))
    const { done, frame, print } = start(paper)
    Object.defineProperty(frame.contentDocument!, "fonts", {
      value: { ready },
    })
    await new Promise((done) => setTimeout(done, 20))
    expect(print).not.toHaveBeenCalled()
    loaded()
    await done
    expect(print).toHaveBeenCalledOnce()
  })

  it("sets an A4 page by default and takes another page", async () => {
    const paper = mount()
    const first = start(paper)
    await first.done
    expect(first.frame.contentDocument!.head.textContent).toContain(
      "@page { size: A4; margin: 12mm; }"
    )
    first.frame.remove()

    const label = start(paper, { page: "size: 4in 6in; margin: 0;" })
    await label.done
    expect(label.frame.contentDocument!.head.textContent).toContain(
      "@page { size: 4in 6in; margin: 0; }"
    )
  })

  it("keeps the frame while the dialog is open, and removes it after printing", async () => {
    vi.useFakeTimers()
    const paper = mount()
    const { done, frame } = start(paper)
    await vi.advanceTimersByTimeAsync(0)
    await done
    await vi.advanceTimersByTimeAsync(5 * 60_000)
    expect(frame.isConnected).toBe(true)
    frame.contentWindow!.dispatchEvent(new Event("afterprint"))
    expect(frame.isConnected).toBe(false)
  })

  it("clears a frame an earlier print left behind", async () => {
    const paper = mount()
    const first = start(paper)
    await first.done
    const second = start(paper)
    await second.done
    expect(first.frame.isConnected).toBe(false)
    expect(document.body.querySelectorAll("iframe")).toHaveLength(1)
  })

  it("prints anyway when an image never answers", async () => {
    vi.useFakeTimers()
    const paper = mount()
    const image = document.createElement("img")
    image.src = "https://example.test/never.png"
    paper.appendChild(image)
    const { done, print } = start(paper)
    await vi.advanceTimersByTimeAsync(4900)
    expect(print).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(100)
    await done
    expect(print).toHaveBeenCalledOnce()
  })

  it("gives up and cleans up when the frame cannot be opened", async () => {
    const paper = mount()
    vi.spyOn(
      HTMLIFrameElement.prototype,
      "contentDocument",
      "get"
    ).mockReturnValue(null)
    await expect(printPaper(paper)).rejects.toThrow(
      "The print frame could not be opened."
    )
    expect(document.body.querySelector("iframe")).toBeNull()
  })
})
