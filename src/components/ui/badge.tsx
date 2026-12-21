import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "group/badge inline-flex h-[23px] w-fit shrink-0 items-center justify-center gap-[5px] overflow-hidden border border-transparent px-2.5 text-[11.5px] font-semibold whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-primary-subtle text-primary-strong",
        secondary: "bg-page text-foreground-secondary",
        success: "bg-success-subtle text-success-strong",
        warning: "bg-warning-subtle text-warning-strong",
        destructive: "bg-destructive-subtle text-destructive-strong",
        soon: "bg-soon-subtle text-soon",
        outline: "border-border text-foreground",
        ghost: "hover:bg-page",
        link: "text-primary-ink underline-offset-4 hover:underline",
      },
      shape: {
        pill: "rounded-full",
        square: "rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      shape: "pill",
    },
  }
)

function Badge({
  className,
  variant = "default",
  shape: shapeProp,
  dot = false,
  asChild = false,
  children,
  ...props
}: React.ComponentProps<"span"> &
  Omit<VariantProps<typeof badgeVariants>, "shape"> & {
    asChild?: boolean
    /** `"square"`: 6px corners, a tag for values such as an attribute's options; the default `"pill"` is fully rounded. */
    shape?: NonNullable<VariantProps<typeof badgeVariants>["shape"]>
    /** Leading status dot in the badge's own colour; `"pulse"` adds a ring that pings outwards (not under reduced motion). Not drawn with `asChild`. */
    dot?: boolean | "pulse"
  }) {
  const Comp = asChild ? Slot.Root : "span"
  const shape = shapeProp ?? "pill"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      data-shape={shape === "square" ? shape : undefined}
      className={cn(badgeVariants({ variant, shape }), className)}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {dot && (
            <span
              data-slot="badge-dot"
              aria-hidden="true"
              className="relative size-1.5 shrink-0 rounded-full bg-current"
            >
              {dot === "pulse" && (
                <span
                  data-slot="badge-dot-ping"
                  className="absolute inset-0 animate-ping rounded-full bg-current opacity-75 motion-reduce:hidden"
                />
              )}
            </span>
          )}
          {children}
        </>
      )}
    </Comp>
  )
}

export { Badge, badgeVariants }
