"use client"

import * as React from "react"
import { cn } from "cn"

import { Icon } from "./icon"

type PricingCardLabels = {
  /** Shown when `title` is empty. */
  untitled: string
  /** Names the list of what the plan includes. */
  features: string
}

const DEFAULT_LABELS: PricingCardLabels = {
  untitled: "Untitled plan",
  features: "Included",
}

type PricingCardProps = Omit<React.ComponentProps<"div">, "title"> & {
  title?: React.ReactNode
  /** The title's heading level; 3 by default. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  /** After the title, e.g. "Current" and "Most popular" `Badge`s. */
  badges?: React.ReactNode
  /** "$49.00" or "Free". */
  price: React.ReactNode
  /** Muted text after the price, e.g. "per month". */
  period?: React.ReactNode
  /** One muted line under the price: the billing cycle, trial, setup fee. */
  meta?: React.ReactNode
  description?: React.ReactNode
  /** What the plan includes, one check item each; empty items are left out. */
  features?: ReadonlyArray<React.ReactNode>
  /** Pinned to the bottom, so cards in a row line up their buttons. */
  footer?: React.ReactNode
  /** The plan to point vendors at: a primary border and glow. Only visual, so add a badge such as "Most popular" to say it to screen readers. */
  highlighted?: boolean
  labels?: Partial<PricingCardLabels>
}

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

/**
 * A plan as a buyer sees it: name, price, billing line, description and what it includes. An empty slot is left out;
 * pass it as `false`, `null` or blank text, not as a component that renders nothing, which the card cannot see through.
 */
function PricingCard({
  title,
  headingLevel = 3,
  badges,
  price,
  period,
  meta,
  description,
  features = [],
  footer,
  highlighted = false,
  labels: labelsProp,
  className,
  ...props
}: PricingCardProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const items = features.filter(hasContent)
  const titleId = React.useId()

  return (
    <div
      data-slot="pricing-card"
      data-highlighted={highlighted || undefined}
      role="group"
      aria-labelledby={props["aria-label"] ? undefined : titleId}
      className={cn(
        "flex min-w-0 flex-col rounded-xl border border-border bg-card p-5 text-card-foreground shadow-card",
        highlighted && "border-primary shadow-lead forced-colors:outline",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start gap-x-3 gap-y-1.5">
        <div
          id={titleId}
          role="heading"
          aria-level={headingLevel}
          data-slot="pricing-card-title"
          className="min-w-0 grow type-card-title wrap-anywhere"
        >
          {hasContent(title) ? title : labels.untitled}
        </div>
        {hasContent(badges) && (
          <div
            data-slot="pricing-card-badges"
            className="flex min-w-0 flex-wrap gap-1.5"
          >
            {badges}
          </div>
        )}
      </div>

      {hasContent(price) && (
        <div
          data-slot="pricing-card-price"
          className="mt-3 flex flex-wrap items-baseline gap-x-1.5"
        >
          <span className="type-h6 font-bold wrap-anywhere text-foreground tabular-nums">
            {price}
          </span>
          {hasContent(period) && (
            <span className="min-w-0 type-caption-l wrap-anywhere text-muted-foreground">
              {period}
            </span>
          )}
        </div>
      )}

      {hasContent(meta) && (
        <div
          data-slot="pricing-card-meta"
          className="mt-1 type-caption-m wrap-anywhere text-muted-foreground tabular-nums"
        >
          {meta}
        </div>
      )}

      {hasContent(description) && (
        <div
          data-slot="pricing-card-description"
          className="mt-3 type-caption-l wrap-anywhere text-foreground-secondary"
        >
          {description}
        </div>
      )}

      {items.length > 0 && (
        <ul
          data-slot="pricing-card-features"
          // Safari drops list semantics once the markers are reset.
          role="list"
          aria-label={labels.features}
          className="mt-4 space-y-2 border-t border-border-subtle pt-4"
        >
          {items.map((feature, index) => (
            <li key={index} className="flex items-start gap-2">
              <Icon
                name="check"
                size={14}
                className="mt-0.5 shrink-0 text-primary"
              />
              <span className="min-w-0 type-caption-l wrap-anywhere">
                {feature}
              </span>
            </li>
          ))}
        </ul>
      )}

      {hasContent(footer) && (
        <div data-slot="pricing-card-footer" className="mt-auto pt-5">
          {footer}
        </div>
      )}
    </div>
  )
}

export { PricingCard, type PricingCardProps, type PricingCardLabels }
