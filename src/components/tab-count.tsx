import type * as React from "react"
import { cn } from "cn"

type TabCountProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** How many rows the tab would show. Nothing is drawn while it is `undefined` or `null`. */
  value: number | null | undefined
  /** The highest number shown in full; above it the count reads "999+". */
  max?: number
  /** Locale for the number's grouping and digits; the browser's by default. */
  locale?: string
  /** The count's name for screen readers, from the number and the text shown. */
  label?: (value: number, shown: string) => string
}

/**
 * The number of rows a status tab would show, after its label in a `TabsTrigger` or `NavTabsLink`.
 * Only for tabs that filter one list by status; section tabs stay plain.
 */
function TabCount({
  value,
  max = 999,
  locale,
  label = (_value, shown) => `${shown} items`,
  className,
  ...props
}: TabCountProps) {
  if (value === undefined || value === null) return null
  const format = new Intl.NumberFormat(locale)
  const shown = value > max ? `${format.format(max)}+` : format.format(value)
  return (
    <span
      data-slot="tab-count"
      className={cn(
        "ms-0.5 inline-grid h-5 min-w-5 place-items-center rounded-full bg-foreground/7 px-1.5 text-xs font-medium tracking-normal text-foreground-secondary tabular-nums transition-colors group-hover/tab:text-foreground group-data-active/tab:bg-primary group-data-active/tab:font-semibold group-data-active/tab:text-primary-foreground",
        className
      )}
      {...props}
    >
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{label(value, shown)}</span>
    </span>
  )
}

export { TabCount }
export type { TabCountProps }
