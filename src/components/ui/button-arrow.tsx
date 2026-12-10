import * as React from "react"
import { cn } from "cn"
import { FiArrowRight as ArrowRightIcon } from "react-icons/fi"

type ButtonArrowProps = React.ComponentProps<"span"> & {
  /** @deprecated Buttons are no longer full-width pills; the arrow sits after the label. */
  pinned?: boolean
}

/** @deprecated `Button` takes its icon from its label; this draws the plain trailing arrow so older pages compile. */
function ButtonArrow({ className, ...rest }: ButtonArrowProps) {
  const props = { ...rest }
  delete props.pinned
  return (
    <span
      aria-hidden="true"
      data-slot="button-arrow"
      data-icon="inline-end"
      className={cn(
        "inline-flex shrink-0 transition-transform duration-300 ease-fluid group-hover/button:translate-x-0.5 rtl:group-hover/button:-translate-x-0.5",
        className
      )}
      {...props}
    >
      <ArrowRightIcon className="rtl:rotate-180" />
    </span>
  )
}

export { ButtonArrow, type ButtonArrowProps }
