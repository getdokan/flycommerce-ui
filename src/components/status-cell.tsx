import * as React from "react"
import { cn } from "cn"

import { statusTone, type StatusTone } from "./status-badge"

type StatusCellProps = React.ComponentProps<"div"> & {
  /** Picks the dot's colour from the same map as `StatusBadge`; shown as the label when the children are empty. */
  status: string
  /** Forces a tone, e.g. for a status the map doesn't know. */
  tone?: StatusTone
  /** Extra or overriding mappings, matched like `status`. */
  tones?: Record<string, StatusTone>
  /** The muted line under the status, e.g. the plan; left out when empty. */
  description?: React.ReactNode
}

const DOT: Record<StatusTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  default: "bg-primary",
  secondary: "bg-muted-foreground",
  soon: "bg-soon",
}

const isText = (node: React.ReactNode): node is string | number =>
  typeof node === "string" || typeof node === "number"

const isEmpty = (node: React.ReactNode) =>
  node === null ||
  node === undefined ||
  typeof node === "boolean" ||
  (typeof node === "string" && node.trim() === "")

/** A status in a table row as a dot and plain text, with a muted line under it: StatusBadge without the pill. */
function StatusCell({
  status,
  tone,
  tones,
  description,
  children,
  className,
  ...props
}: StatusCellProps) {
  const resolved = statusTone(status, tone, tones)
  const label = isEmpty(children) ? status : children
  const line = (node: React.ReactNode, slot: string, look: string) => (
    <div
      data-slot={slot}
      title={isText(node) ? String(node) : undefined}
      className={cn("block max-w-full min-w-0 truncate", look)}
    >
      {node}
    </div>
  )

  return (
    <div
      data-slot="status-cell"
      data-tone={resolved}
      className={cn("flex min-w-0 items-center gap-2.5", className)}
      {...props}
    >
      <span
        data-slot="status-cell-dot"
        aria-hidden="true"
        className={cn("size-2 shrink-0 rounded-full", DOT[resolved])}
      />
      <div className="flex min-w-0 flex-col gap-0.5">
        {line(label, "status-cell-label", "font-[560] text-foreground")}
        {!isEmpty(description) &&
          line(
            description,
            "status-cell-description",
            "text-[12.5px] text-muted-foreground"
          )}
      </div>
    </div>
  )
}

export { StatusCell, type StatusCellProps }
