import { Badge } from "@/index"

export const accepted = [
  <Badge shape="pill">Draft</Badge>,
  <Badge shape="square">Red</Badge>,
  <Badge>Draft</Badge>,
]

export const rejected = [
  // @ts-expect-error null would leave the badge without corners
  <Badge shape={null}>Draft</Badge>,
  // @ts-expect-error only pill and square exist
  <Badge shape="round">Draft</Badge>,
]
