import { motion } from 'framer-motion'
import { pricingPlans } from '../data/pricing'
import { formatKES } from '../services/formatters'

export function PricingPage({ systemSettings, onPayPlan }) {
  const resolvedPlans = pricingPlans.map((plan) => {
    if (plan.id === 'premium') {
      return { ...plan, price: formatKES(systemSettings.premiumPrice) }
    }
    if (plan.id === 'featured') {
      return { ...plan, price: formatKES(systemSettings.featuredPrice) }
    }
    return plan
  })

  return (
    <section className="space-y-5">
      <div>
        <h1 className="font-poppins text-3xl font-bold text-soil-900">Pricing</h1>
        <p className="mt-2 text-sm text-soil-700">Flexible plans for farmers, agribusinesses, and agrovets.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {resolvedPlans.map((plan, index) => (
          <motion.article
            key={plan.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.08 }}
            className="rounded-2xl border border-soil-200 bg-white p-5"
          >
            <h2 className="font-poppins text-xl font-semibold text-soil-900">{plan.name}</h2>
            <p className="mt-2 text-2xl font-bold text-leaf-800">{plan.price}</p>
            <p className="text-xs uppercase tracking-wide text-soil-600">per {plan.interval}</p>
            <p className="mt-3 text-sm text-soil-700">{plan.description}</p>
            <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-soil-700">
              {plan.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>

            {plan.id !== 'free' ? (
              <button
                type="button"
                onClick={() => onPayPlan(plan)}
                className="mt-4 w-full rounded-xl bg-soil-900 px-4 py-2 text-sm font-semibold text-white"
              >
                Pay Now
              </button>
            ) : (
              <div className="mt-4 rounded-xl bg-soil-100 px-3 py-2 text-center text-sm text-soil-700">Current default tier</div>
            )}
          </motion.article>
        ))}
      </div>
    </section>
  )
}
