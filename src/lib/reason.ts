import * as React from "react"

/** Whether a `disabledReason` says anything: a non-empty string, an element, or a list holding one. */
export function isReason(reason: React.ReactNode): boolean {
  if (Array.isArray(reason)) return reason.some(isReason)
  return typeof reason === "string"
    ? reason.trim() !== ""
    : React.isValidElement(reason)
}
