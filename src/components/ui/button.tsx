import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

import { Icon, type IconName } from "@/components/icon"
import { Spinner } from "@/components/ui/spinner"
import {
  buttonIconFor,
  buttonIconSide,
  hasIcon,
  textOf,
} from "@/lib/button-intent"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 border border-transparent text-sm font-[560] whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-150 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring disabled:pointer-events-none disabled:not-aria-busy:opacity-50 aria-invalid:border-destructive data-loading:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&>[data-icon=inline-end]]:order-last [&>[data-icon=inline-start]]:order-first",
  {
    variants: {
      variant: {
        default:
          "border-primary bg-primary text-primary-foreground shadow-[0_1px_2px_rgb(21_93_252/0.24)] hover:border-primary-hover hover:bg-primary-hover active:border-primary-press active:bg-primary-press",
        outline:
          "border-border bg-background text-foreground hover:border-placeholder hover:shadow-1 aria-expanded:border-placeholder",
        secondary:
          "border-primary/35 bg-background font-semibold text-primary-ink hover:border-primary hover:bg-primary-subtle-2 aria-expanded:border-primary",
        ghost:
          "bg-transparent text-foreground hover:bg-page aria-expanded:bg-page",
        destructive:
          "bg-transparent text-destructive hover:bg-destructive-subtle focus-visible:ring-destructive/30",
        "destructive-solid":
          "border-destructive bg-destructive text-white hover:border-destructive-strong hover:bg-destructive-strong focus-visible:ring-destructive/30",
        link: "h-auto border-0 bg-transparent p-0 font-semibold text-primary-ink hover:underline [&>svg[data-icon=inline-start]:first-child]:-ms-0.75",
      },
      size: {
        default:
          "h-10 px-[15px] has-data-[icon=inline-end]:pe-3 has-data-[icon=inline-start]:ps-3",
        xs: "h-6 gap-1 px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-3 text-[13px] has-data-[icon=inline-end]:pe-2.5 has-data-[icon=inline-start]:ps-2.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 px-4",
        icon: "size-10",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
      shape: {
        default: "rounded-control",
        pill: "rounded-control",
      },
    },
    compoundVariants: [
      {
        variant: "link",
        className:
          "h-auto px-0 has-data-[icon=inline-end]:pe-0 has-data-[icon=inline-start]:ps-0",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      shape: "default",
    },
  }
)

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /**
     * Shows a spinner and ignores clicks, presses, Enter, Space and the arrow keys until it ends, so it submits no form
     * and opens no menu it triggers. The button keeps focus and stays in the tab order (`aria-disabled`, `aria-busy`),
     * so keyboard users don't lose their place. Ignored with `asChild`.
     */
    loading?: boolean
    /** A primary button's icon comes from its label ("Add category" gets a plus); a name overrides it, `null` drops it. */
    icon?: IconName | null
  }

const ACTIVATION_KEYS = new Set(["Enter", " "])
// A menu or select trigger also opens on these, so they are swallowed only on one.
const POPUP_KEYS = new Set(["ArrowDown", "ArrowUp"])

// A button in one of these shows only a named icon, as in the prototype's dialogs.
const ICONLESS_AREAS =
  "[data-slot=dialog-footer],[data-slot=sheet-footer],[data-slot=drawer-footer],[data-slot=alert-dialog-footer],[data-footer]"

// Enter and Space reach onClick as a click too; preventing it also stops a form submit.
function swallow(event: React.SyntheticEvent) {
  event.preventDefault()
  event.stopPropagation()
}

function Button({
  className,
  variant = "default",
  size = "default",
  shape = "default",
  asChild = false,
  loading = false,
  icon,
  disabled,
  children,
  onClick,
  onKeyDown,
  onPointerDown,
  ref,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"
  const isLoading = loading && !asChild
  const auto =
    icon === undefined &&
    (variant ?? "default") === "default" &&
    !String(size).startsWith("icon")
  const element = React.useRef<HTMLButtonElement | null>(null)
  const [autoOff, setAutoOff] = React.useState(false)
  // An own icon is found in the DOM, since minified builds rename icon components.
  React.useLayoutEffect(() => {
    const node = element.current
    if (!auto || !node) return
    setAutoOff(
      Boolean(node.closest(ICONLESS_AREAS)) ||
        [...node.querySelectorAll("svg")].some(
          (svg) => !svg.closest("[data-auto-icon]")
        )
    )
  }, [auto, children, isLoading])
  const setRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      element.current = node
      const cleanup = typeof ref === "function" ? ref(node) : undefined
      if (ref && typeof ref === "object") ref.current = node
      return () => {
        element.current = null
        if (typeof cleanup === "function") cleanup()
        else if (typeof ref === "function") ref(null)
        else if (ref) ref.current = null
      }
    },
    [ref]
  )
  const content = withIcon(children, {
    icon,
    asChild,
    auto: auto && !autoOff,
    hidden: isLoading,
  })

  return (
    <Comp
      ref={setRef}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-shape={shape === "pill" ? shape : undefined}
      className={cn(buttonVariants({ variant, size, shape, className }))}
      disabled={asChild ? undefined : disabled}
      aria-busy={isLoading || undefined}
      data-loading={isLoading || undefined}
      {...props}
      aria-disabled={isLoading || props["aria-disabled"]}
      onClick={isLoading ? swallow : onClick}
      // A trigger it is wrapped in (a menu, a select) opens on these keys or a press, not on the click.
      onKeyDown={
        isLoading
          ? (event: React.KeyboardEvent<HTMLButtonElement>) => {
              const trigger = event.currentTarget
              // Radix Select's trigger is a combobox without aria-haspopup.
              const opensPopup =
                trigger.getAttribute("aria-haspopup") !== null ||
                trigger.getAttribute("role") === "combobox"
              if (
                ACTIVATION_KEYS.has(event.key) ||
                (opensPopup && POPUP_KEYS.has(event.key))
              )
                swallow(event)
              else onKeyDown?.(event)
            }
          : onKeyDown
      }
      onPointerDown={isLoading ? swallow : onPointerDown}
    >
      {isLoading ? (
        <>
          <Spinner aria-hidden="true" role={undefined} aria-label={undefined} />
          {content}
        </>
      ) : (
        content
      )}
    </Comp>
  )
}

/** Adds the button's icon after its children; the icon slot (`data-icon`) puts it before or after the label. */
function withIcon(
  children: React.ReactNode,
  {
    icon,
    asChild,
    auto,
    hidden,
  }: {
    icon?: IconName | null
    asChild: boolean
    auto: boolean
    hidden: boolean
  }
): React.ReactNode {
  const child =
    asChild && React.isValidElement<{ children?: React.ReactNode }>(children)
      ? children
      : null
  const label = child ? child.props.children : children
  let name: IconName | null = null
  if (icon !== undefined) name = icon
  else if (auto && !hasIcon(label)) name = buttonIconFor(textOf(label))
  if (!name || hidden) return children

  // The slot, not the glyph, carries the markers: an IconProvider glyph may drop its props.
  const mark = (
    <span
      aria-hidden="true"
      data-icon={buttonIconSide(name)}
      data-auto-icon={icon === undefined ? "" : undefined}
      className="inline-flex shrink-0"
    >
      <Icon name={name} />
    </span>
  )
  if (!child)
    return (
      <>
        {children}
        {mark}
      </>
    )
  return React.cloneElement(
    child,
    undefined,
    <>
      {label}
      {mark}
    </>
  )
}

export { Button, buttonVariants, type ButtonProps }
