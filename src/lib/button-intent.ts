import * as React from "react"

import type { IconName } from "@/components/icon"

type ButtonIntent = {
  id: string
  /** What the icon says: a leading icon what the action does, a trailing one where it goes. */
  icon: IconName | null
  test: RegExp
}

const ENDING =
  "(order|subscription|plan|request|payout|shipment|delivery|return|refund|invitation|invite|booking|vacation|ad|campaign|quote|claim)s?\\b"

// The prototype's button standard (2 Dec 2026), first match wins. English labels only.
const BUTTON_INTENTS: ButtonIntent[] = [
  { id: "back", icon: "back", test: /^(back|previous|return to)\b/i },
  {
    id: "dismiss",
    icon: null,
    test: new RegExp(
      `^(cancel$|cancel\\b(?! (my |the |this |a |an )?${ENDING})|close$|not now|skip\\b|dismiss\\b|later$|no\\b|keep editing$|maybe\\b|never mind|got it|ok\\b|okay|done$|leave$|leave (anyway|page|without saving)$|stay$|stay (here|on (this )?page)$)`,
      "i"
    ),
  },
  {
    id: "delete",
    icon: "delete",
    test: /^(delete|remove|erase|discard|clear|uninstall|archive|empty)\b/i,
  },
  {
    id: "stop",
    icon: "close",
    test: /^(cancel|decline|reject|deny|refuse|void|block|stop|pause|end|expire|suspend|deactivate|disable|turn off|hide|unpublish|take down|disconnect|unlink|revoke|close)\b/i,
  },
  { id: "signout", icon: "signOut", test: /^(sign out|log out)\b/i },
  {
    id: "create",
    icon: "add",
    test: /^(add(?! files?\b)|create|new|invite|generate|issue|start(?! (over|with)\b)|record|write|leave a|compose|draft|build|make|open a|log a|book|schedule|register|request a|join)\b/i,
  },
  {
    id: "upgrade",
    icon: "grow",
    test: /^(upgrade|see .*plans?|compare plans|view plans|buy|purchase|get the(?! (csv|pdf|file)\b)|get lifetime|get \w+ (pro|plus)|choose (a )?plan|change plan|switch to \w+ plan|subscribe|renew|go (pro|premium)|start with)\b/i,
  },
  {
    id: "setup",
    icon: "settings",
    test: /^(set up|setup|configure|connect|link|install|turn on|turn it on|enable|activate|reconnect|authori[sz]e|allow|manage|customi[sz]e|set\b|open .*settings|.*settings$)\b/i,
  },
  {
    id: "import",
    icon: "import",
    test: /^(import|upload|attach|replace file|add files?)\b/i,
  },
  {
    id: "export",
    icon: "export",
    test: /^(export|download|save as|get (the )?(csv|pdf|file))\b/i,
  },
  { id: "print", icon: "print", test: /^print\b/i },
  { id: "share", icon: "share", test: /^share\b/i },
  {
    id: "save",
    icon: "check",
    test: /^(save|confirm|apply|update|publish|approve|accept|verify|mark|complete|finish|yes|agree|pay|release|fulfil|fulfill|place|assign|use|choose|select|restore|reactivate|resume|capture|refund|claim|unlock|redeem|merge|keep|let)\b/i,
  },
  {
    id: "send",
    icon: "send",
    test: /^(send|submit|resend|email|notify|message|reply|contact|ask|report|forward|remind|post|request|talk to)\b/i,
  },
  {
    id: "edit",
    icon: "edit",
    test: /^(edit|change|rename|replace|adjust|reorder|move|switch|modify|translate|reschedule|reassign|convert|swap|crop|resize|fix)\b/i,
  },
  { id: "copy", icon: "duplicate", test: /^(copy|duplicate|clone)\b/i },
  {
    id: "retry",
    icon: "refresh",
    test: /^(retry|try again|refresh|reload|sync|regenerate|reset|undo|recheck|re-run|rerun|recalculate|check again|run|test|rotate|recreate|start over|reopen|get a new)\b/i,
  },
  {
    id: "find",
    icon: "search",
    test: /^(search|find|filter|look up|browse|explore|pick|scan|track|check)\b/i,
  },
  {
    id: "preview",
    icon: "reveal",
    test: /^(preview|view (live )?demo|watch)\b/i,
  },
  {
    id: "goto",
    icon: "forward",
    test: /^(view|go to|open|see|continue|next|review|learn|read|show|visit|details|more|how|what|why|get started|take|try|launch|sign in|log in|load|expand|compare|all|help|enter|resolve)\b/i,
  },
]

/** The icon a primary button's label calls for, or null: dismiss buttons and labels that match no rule get none. */
function buttonIconFor(label: string): IconName | null {
  const text = label.trim()
  return BUTTON_INTENTS.find((intent) => intent.test.test(text))?.icon ?? null
}

// Icons that say where a button goes sit after the label; every other icon says what it does and leads.
const TRAILING_ICONS = new Set<string>([
  "forward",
  "next",
  "external",
  "expand",
])

function buttonIconSide(icon: string): "inline-start" | "inline-end" {
  return TRAILING_ICONS.has(icon) ? "inline-end" : "inline-start"
}

/** The plain text of a node, to read a button's label. */
function textOf(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (React.isValidElement<{ children?: React.ReactNode }>(node))
    return textOf(node.props.children)
  return ""
}

// react-icons components are named by their set: FiPlus, LuSparkles, PiPackageDuotone.
const ICON_COMPONENT =
  /^(Ai|Bi|Bs|Cg|Ci|Di|Fa|Fa6|Fc|Fi|Gi|Go|Gr|Hi|Hi2|Im|Io|Io5|Lia|Lu|Md|Pi|Ri|Rx|Si|Sl|Tb|Tfi|Ti|Vsc|Wi)[A-Z]/

/** True when a node already holds an icon: an `<svg>`, anything in an icon slot, or an icon component. */
function hasIcon(node: React.ReactNode): boolean {
  if (node == null || typeof node !== "object") return false
  if (Array.isArray(node)) return node.some(hasIcon)
  if (!React.isValidElement<Record<string, unknown>>(node)) return false
  const props = node.props
  if (node.type === "svg" || "data-icon" in props) return true
  if (typeof node.type !== "string") {
    const type = node.type as { displayName?: string; name?: string }
    const name = type.displayName ?? type.name ?? ""
    if (/Icon|Arrow|Spinner|Logo|Mark/.test(name) || ICON_COMPONENT.test(name))
      return true
  }
  return hasIcon(props.children as React.ReactNode)
}

export { buttonIconFor, buttonIconSide, hasIcon, textOf }
