import { Badge, Button, PricingCard } from "@/index"

type Plan = {
  id: string
  name: string
  price: string
  period?: string
  meta: string
  description?: string
  features: string[]
  popular?: boolean
  current?: boolean
}

const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    price: "Free",
    meta: "No billing",
    description: "Try the marketplace with a small catalog.",
    features: [
      "25 physical products",
      "5 digital products",
      "1 staff seat",
      "Commission 12%",
    ],
    current: true,
  },
  {
    id: "maison",
    name: "Maison",
    price: "$49.00",
    period: "per month",
    meta: "Every month · $25.00 setup fee",
    description: "For boutiques selling every week.",
    features: [
      "250 physical products",
      "50 digital products",
      "5 staff seats",
      "Coupon creation",
      "Store SEO",
      "Commission 8%",
    ],
    popular: true,
  },
  {
    id: "couture",
    name: "Couture",
    price: "$99.00",
    period: "per month",
    meta: "Every month · 14-day free trial",
    features: [
      "Unlimited physical products",
      "Unlimited digital products",
      "10 staff seats",
      "Coupon creation",
      "Store SEO",
      "Product SEO",
      "Reports",
      "Commission 6%",
    ],
  },
]

export function PricingCardDemo() {
  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.map((plan) => (
          <PricingCard
            key={plan.id}
            title={plan.name}
            badges={
              <>
                {plan.current && <Badge variant="secondary">Current</Badge>}
                {plan.popular && <Badge>Most popular</Badge>}
              </>
            }
            price={plan.price}
            period={plan.period}
            meta={plan.meta}
            description={plan.description}
            features={plan.features}
            highlighted={plan.popular}
            footer={
              <Button
                className="w-full"
                variant={plan.popular ? "default" : "outline"}
                disabled={plan.current}
              >
                {plan.current ? "Your plan" : `Choose ${plan.name}`}
              </Button>
            }
          />
        ))}
      </div>

      <div className="max-w-xs">
        <PricingCard
          title=""
          price="$0.00"
          period="per month"
          meta="Every month"
          features={[
            "Unlimited physical products",
            false,
            "No digital products",
          ]}
        />
      </div>
    </div>
  )
}
