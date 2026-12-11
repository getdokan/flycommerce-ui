"use client"

import * as React from "react"
import { cn } from "cn"
import { FiMoreHorizontal as MoreHorizontalIcon } from "react-icons/fi"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { isReason } from "@/lib/reason"

type RowActionsMenuItem = {
  label: string
  /** An icon element before the label, e.g. `<Icon name="external" />`. */
  icon?: React.ReactNode
  /** Runs when the item is picked, a link included. */
  onSelect?: (event: Event) => void
  /** Makes the item a link. */
  href?: string
  /** The link's target; `"_blank"` opens a new tab with `rel="noopener noreferrer"`. */
  target?: React.HTMLAttributeAnchorTarget
  disabled?: boolean
  /** Says why a `disabled` item can't be used, in a tooltip on hover and keyboard focus, e.g. "This payment method can't extend a trial." The item stays reachable by the arrow keys, reads as unavailable and is described by the reason; picking it does nothing and keeps the menu open. Plain text: a tooltip can't hold a link or button. Needs a `TooltipProvider` above the menu. */
  disabledReason?: React.ReactNode
  /** Leaves the item out, e.g. Delete for someone who can't delete; a divider it would leave dangling goes too. */
  hidden?: boolean
  /** Red, for an action that removes something or can't be undone. */
  destructive?: boolean
  /** Starts a group: draws a divider above the item, unless it is the first one shown. A hidden item passes its divider to the next one shown. */
  separatorBefore?: boolean
}

type RowActionsMenuLinkProps = {
  href: string
  target?: React.HTMLAttributeAnchorTarget
  rel?: string
  children: React.ReactNode
}

type RowActionsMenuProps = {
  items: RowActionsMenuItem[]
  /** The trigger, e.g. for `ConfirmDialog returnFocusTo` when an item opens a confirm. */
  ref?: React.Ref<HTMLButtonElement>
  /** The trigger's accessible name; name the row, e.g. "Actions for boutique-tote.jpg". */
  label?: string
  /** Renders a link item, e.g. your router's `Link` with these props spread on it. Return one element that forwards its ref and passes on the props the menu adds to it. Defaults to `<a>`. */
  renderLink?: (
    item: RowActionsMenuItem,
    props: RowActionsMenuLinkProps
  ) => React.ReactElement
  /** The menu opened or closed; load the row's actions while it is open, showing a disabled "Loading…" item until they arrive, since a menu with no item shown renders nothing. */
  onOpenChange?: (open: boolean) => void
  open?: boolean
  defaultOpen?: boolean
  align?: "start" | "center" | "end"
  /** Shows a spinner in place of the ⋯ while an action runs. */
  loading?: boolean
  disabled?: boolean
  /** Classes for the trigger. */
  className?: string
}

const stop = (event: React.SyntheticEvent) => event.stopPropagation()

// Only the keys a row acts on: Tab and the arrows still reach a dialog's focus trap or a grid around the menu.
const stopActivation = (event: React.KeyboardEvent) => {
  if (event.key === "Enter" || event.key === " ") event.stopPropagation()
}

function renderAnchor(
  _item: RowActionsMenuItem,
  props: RowActionsMenuLinkProps
) {
  return <a {...props} />
}

function ItemContent({ item }: { item: RowActionsMenuItem }) {
  return (
    <>
      {item.icon}
      <span className="truncate">{item.label}</span>
    </>
  )
}

// One element whether or not the item is locked, so gaining or losing a reason keeps its focus.
function Item({
  item,
  renderLink,
}: {
  item: RowActionsMenuItem
  renderLink: NonNullable<RowActionsMenuProps["renderLink"]>
}) {
  const reasonId = React.useId()
  const node = React.useRef<HTMLDivElement>(null)
  const leaving = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const [focused, setFocused] = React.useState(false)
  const [hovered, setHovered] = React.useState(false)
  const [dismissed, setDismissed] = React.useState(false)
  // Radix would skip a disabled item and take its pointer events, so a locked one stays enabled and refuses to be picked.
  const locked = !!item.disabled && isReason(item.disabledReason)
  const link = item.href !== undefined && !item.disabled

  React.useLayoutEffect(() => {
    if (!locked) return
    setFocused(node.current === document.activeElement)
    setHovered(!!node.current?.matches(":hover"))
    setDismissed(false)
  }, [locked])

  React.useEffect(() => () => clearTimeout(leaving.current), [])

  const enter = () => {
    clearTimeout(leaving.current)
    setHovered(true)
    setDismissed(false)
  }
  const leave = () => {
    clearTimeout(leaving.current)
    leaving.current = setTimeout(() => setHovered(false), 100)
  }

  return (
    <DropdownMenuItem
      ref={node}
      variant={item.destructive ? "destructive" : "default"}
      textValue={item.label}
      asChild={link}
      {...(locked
        ? {
            "aria-disabled": true,
            "aria-describedby": reasonId,
            "data-disabled": "",
            // Dimmed as a disabled item, but it keeps the pointer for the hover that shows the reason.
            className: "cursor-not-allowed data-disabled:pointer-events-auto",
            onFocus: () => {
              setFocused(true)
              setDismissed(false)
            },
            onBlur: () => setFocused(false),
            onPointerEnter: enter,
            onPointerLeave: leave,
            onSelect: (event: Event) => {
              event.preventDefault()
              setDismissed(false)
            },
          }
        : { disabled: item.disabled, onSelect: item.onSelect })}
    >
      {link ? (
        renderLink(item, {
          href: item.href!,
          target: item.target,
          rel: item.target === "_blank" ? "noopener noreferrer" : undefined,
          children: <ItemContent item={item} />,
        })
      ) : (
        <>
          <ItemContent item={item} />
          {locked && (
            <>
              <span id={reasonId} hidden>
                {item.disabledReason}
              </span>
              {/* Only Escape dismisses: Radix also closes on a press or a scroll, which would hide the reason the item is there to give. */}
              <Tooltip open={!dismissed && (focused || hovered)}>
                {/* Radix's trigger would close the tooltip on the click that should show it, so it anchors to an inert span. */}
                <TooltipTrigger asChild>
                  <span
                    data-slot="row-actions-menu-reason"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[inherit]"
                  />
                </TooltipTrigger>
                <TooltipContent
                  side="left"
                  // Wraps to the room beside the menu, which a phone may not give a full tooltip.
                  className="max-w-[min(--spacing(60),var(--radix-tooltip-content-available-width))]"
                  onPointerEnter={enter}
                  onPointerLeave={leave}
                  onEscapeKeyDown={() => setDismissed(true)}
                >
                  {item.disabledReason}
                </TooltipContent>
              </Tooltip>
            </>
          )}
        </>
      )}
    </DropdownMenuItem>
  )
}

/** The ⋯ menu on a list row or a grid tile: actions and links, a divider, then the red ones; clicks stay out of the row. */
function RowActionsMenu({
  items,
  ref,
  label = "Actions",
  renderLink = renderAnchor,
  onOpenChange,
  open,
  defaultOpen,
  align = "end",
  loading,
  disabled,
  className,
}: RowActionsMenuProps) {
  const shown: { item: RowActionsMenuItem; divider: boolean; index: number }[] =
    []
  let divider = false
  for (const [index, item] of items.entries()) {
    divider ||= Boolean(item.separatorBefore)
    if (item.hidden) continue
    shown.push({ item, divider: divider && shown.length > 0, index })
    divider = false
  }
  if (shown.length === 0) return null

  return (
    <DropdownMenu
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      <DropdownMenuTrigger asChild disabled={disabled}>
        <Button
          ref={ref}
          variant="ghost"
          size="icon-sm"
          aria-label={label}
          loading={loading}
          data-slot="row-actions-menu"
          // A busy or disabled button that let the pointer through would hand the click to the row under it.
          className={cn(
            "disabled:pointer-events-auto disabled:hover:bg-transparent data-loading:pointer-events-auto data-loading:hover:bg-transparent",
            className
          )}
          // The row or tile around the menu has its own click and Enter; the menu's are kept from it.
          onClick={stop}
          onKeyDown={stopActivation}
        >
          {/* Button draws its spinner before the children; the icon makes way so the two don't overflow it. */}
          {!loading && <MoreHorizontalIcon />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        className="w-auto max-w-80 min-w-44"
        // The menu is portalled, but React still bubbles its events to the row.
        onClick={stop}
        onKeyDown={stop}
      >
        {shown.map(({ item, divider, index }) => (
          // The place in `items`, so hiding an earlier item doesn't move focus to another action.
          <React.Fragment key={index}>
            {divider && <DropdownMenuSeparator />}
            <Item item={item} renderLink={renderLink} />
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export {
  RowActionsMenu,
  type RowActionsMenuProps,
  type RowActionsMenuItem,
  type RowActionsMenuLinkProps,
}
