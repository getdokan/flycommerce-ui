import * as React from "react"

import {
  Button,
  Icon,
  Paper,
  PaperFooter,
  PaperHeader,
  PaperLines,
  PaperParties,
  PaperParty,
  PaperTotal,
  PaperTotals,
  SegmentedControl,
  SegmentedControlItem,
  printPaper,
} from "@/index"

type Status = "paid" | "due" | "refunded"

const STATUS: Record<Status, { text: string; total: string }> = {
  paid: { text: "Paid", total: "Paid" },
  due: { text: "Due", total: "Amount due" },
  refunded: { text: "Refunded", total: "Refunded" },
}

const money = (value: number) => `$${value.toFixed(2)}`

/** A vendor plan invoice (FC-099-03): the sheet stays white in dark mode, and Print sends only the sheet. */
export function PaperDemo() {
  const paper = React.useRef<HTMLElement>(null)
  const [status, setStatus] = React.useState<Status>("paid")
  const [kind, setKind] = React.useState("first")
  const setup = kind === "first"
  const subtotal = 49 + (setup ? 25 : 0)
  const tax = subtotal * 0.1

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <SegmentedControl
            size="sm"
            aria-label="Status"
            value={status}
            onValueChange={(value) => setStatus(value as Status)}
          >
            <SegmentedControlItem value="paid">Paid</SegmentedControlItem>
            <SegmentedControlItem value="due">Due</SegmentedControlItem>
            <SegmentedControlItem value="refunded">
              Refunded
            </SegmentedControlItem>
          </SegmentedControl>
          <SegmentedControl
            size="sm"
            aria-label="Invoice"
            value={kind}
            onValueChange={setKind}
          >
            <SegmentedControlItem value="first">
              First invoice
            </SegmentedControlItem>
            <SegmentedControlItem value="renewal">Renewal</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            if (paper.current) void printPaper(paper.current)
          }}
        >
          <Icon name="print" data-icon="inline-start" />
          Print or save as PDF
        </Button>
      </div>

      <Paper ref={paper} aria-label="Invoice PL-2044">
        <PaperHeader
          logo={
            <span className="inline-flex items-center gap-2 type-body-s font-bold">
              <Icon name="storefront" size={20} />
              Maison Oriel
            </span>
          }
          title="Invoice PL-2044"
          meta={`Issued Sun 1 Nov 2026 · ${STATUS[status].text}`}
        />
        <PaperParties>
          <PaperParty label="Billed to" name="Bastide Homme">
            Léa Martin · 12 rue de Sèvres, 75006 Paris, France
          </PaperParty>
          <PaperParty label="Issued by" name="Maison Oriel">
            4 Place Vendôme, 75001 Paris, France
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
            ["Maison plan", "Nov 1 to Dec 1, 2026", money(49)],
            ...(setup ? [["Setup fee", "One time", money(25)]] : []),
          ]}
        />
        <PaperTotals>
          <PaperTotal label="Subtotal">{money(subtotal)}</PaperTotal>
          <PaperTotal label="Tax, Standard rate 10%">{money(tax)}</PaperTotal>
          <PaperTotal label={STATUS[status].total} grand>
            {money(subtotal + tax)}
          </PaperTotal>
        </PaperTotals>
        <PaperFooter>
          <span>
            {status === "due"
              ? "Bank transfer, ref OP-1119"
              : "Mastercard ending 5521"}
          </span>
          <span>maisonoriel.com</span>
        </PaperFooter>
      </Paper>
    </div>
  )
}
