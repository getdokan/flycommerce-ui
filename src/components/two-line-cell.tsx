import * as React from "react"
import { cn } from "cn"

type TwoLineCellProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** The main line. Text truncates and shows in full on hover; a node such as a `StatusBadge` is drawn in the line. Empty shows `placeholder`. */
  title: React.ReactNode
  /** The muted line under it, e.g. the date under an invoice number; left out when empty. */
  description?: React.ReactNode
  /** `end` for an amount column. */
  align?: "start" | "end"
  /** Tabular figures, so numbers in a column line up. */
  numeric?: boolean
  /** Shown muted when `title` is empty. */
  placeholder?: React.ReactNode
}

const isText = (node: React.ReactNode): node is string | number =>
  typeof node === "string" || typeof node === "number"

// Blank text, booleans, and lists or fragments of only those draw nothing. A component that returns null can't be told apart.
function hasContent(node: React.ReactNode): boolean {
  if (node === null || node === undefined || typeof node === "boolean")
    return false
  if (typeof node === "string") return node.trim() !== ""
  if (Array.isArray(node)) return node.some(hasContent)
  if (React.isValidElement(node) && node.type === React.Fragment)
    return hasContent((node.props as { children?: React.ReactNode }).children)
  return true
}

/** Table cell with a main line and a muted second line under it, as in PersonCell without the avatar. */
function TwoLineCell({
  title,
  description,
  align = "start",
  numeric = false,
  placeholder = "—",
  className,
  ...props
}: TwoLineCellProps) {
  // A block line keeps the spaces between text and elements, and truncates both; text also shows in full on hover.
  const line = (
    node: React.ReactNode,
    slot: string,
    tone: string,
    hover = isText(node)
  ) => (
    <div
      data-slot={slot}
      title={hover ? String(node) : undefined}
      className={cn("block max-w-full min-w-0 truncate", tone)}
    >
      {node}
    </div>
  )

  return (
    <div
      data-slot="two-line-cell"
      data-align={align}
      className={cn(
        "flex min-w-0 flex-col gap-0.5",
        align === "end" ? "items-end text-end" : "items-start text-start",
        numeric && "tabular-nums",
        className
      )}
      {...props}
    >
      {hasContent(title)
        ? line(title, "two-line-cell-title", "font-[560] text-foreground")
        : line(
            placeholder,
            "two-line-cell-title",
            "text-muted-foreground",
            false
          )}
      {hasContent(description) &&
        line(
          description,
          "two-line-cell-description",
          "text-[12.5px] text-muted-foreground"
        )}
    </div>
  )
}

export { TwoLineCell, type TwoLineCellProps }
