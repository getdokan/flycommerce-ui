import { ConfirmDialog } from "@/index"

declare const canHide: boolean

export const accepted = [
  <ConfirmDialog title="Delete Maison?" onConfirm={() => {}} />,
  <ConfirmDialog
    title="Maison can't be deleted"
    confirmLabel="Close"
    hideCancel
  />,
  <ConfirmDialog
    title="Maison can't be deleted"
    hideCancel={canHide}
    onConfirm={() => {}}
  />,
]

export const rejected = [
  // @ts-expect-error a dialog with Cancel needs onConfirm, or its confirm button does nothing
  <ConfirmDialog title="Delete Maison?" />,
  // @ts-expect-error hideCancel may be false here, so onConfirm is needed
  <ConfirmDialog title="Maison can't be deleted" hideCancel={canHide} />,
]
