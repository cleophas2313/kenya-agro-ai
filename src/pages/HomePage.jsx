import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { AdSlot } from '../components/AdSlot'
import { WeatherPanel } from '../components/WeatherPanel'

const cards = [
  {
    title: 'AI Farm Assistant',
    body: 'Ask in English or Swahili and get practical crop, livestock, and market guidance.',
    link: '/chat',
  },
  {
    title: 'Disease Detection',
    body: 'Upload crop photos and receive likely disease signals with response actions.',
    link: '/disease',
  },
  {
    title: 'County Marketplace',
    body: 'Browse products from all 47 counties and pay through M-Pesa verification flow.',
    link: '/marketplace',
  },
]

export function HomePage({ ads }) {
  return (
    <div className="space-y-16">
      <section className="grid gap-8 rounded-3xl bg-gradient-to-br from-soil-900 via-soil-800 to-leaf-900 p-6 text-white md:grid-cols-2 md:p-10">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
          <p className="mb-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">Built for Kenyan Farmers</p>
          <h1 className="font-poppins text-3xl font-bold leading-tight md:text-5xl">Kenya Agro AI</h1>
          <p className="mt-4 max-w-xl text-sm text-sand-100 md:text-base">
            Smarter farming decisions from Taveta to Turkana. Access AI support, diagnose crop stress, and connect to local agri-supply markets.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/chat" className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-soil-900">
              Start AI Chat
            </Link>
            <Link to="/pricing" className="rounded-xl border border-white/40 px-4 py-2 text-sm font-semibold text-white">
              View Pricing
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="overflow-hidden rounded-2xl"
        >
          <img
            src="https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=1400&q=80"
            alt="Kenyan farmer in a maize field"
            className="h-full min-h-[260px] w-full object-cover"
          />
        </motion.div>
      </section>

      <section>
        <h2 className="font-poppins text-2xl font-bold text-soil-900">What You Can Do Today</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {cards.map((card, index) => (
            <motion.article
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="rounded-2xl border border-soil-200 bg-white p-5 shadow-sm"
            >
              <h3 className="font-poppins text-lg font-semibold text-soil-900">{card.title}</h3>
              <p className="mt-2 text-sm text-soil-700">{card.body}</p>
              <Link to={card.link} className="mt-4 inline-block text-sm font-semibold text-leaf-700">
                Open Feature
              </Link>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-soil-200 bg-sand-100 p-6 md:p-8">
        <h2 className="font-poppins text-2xl font-bold text-soil-900">Founder Story</h2>
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-soil-800 md:text-base">
          <p>
            Kenya Agro AI was founded by Cleophas Kalist, born and raised in Chala, Taveta. From early days in local farming communities, he saw the real pressures farmers face: uncertain weather, pest outbreaks, delayed market information, and expensive advisory support.
          </p>
          <p>
            As Cleophas moved into global work in Dubai, one vision stayed clear: connect modern AI tools directly to Kenyan farmers in language they use every day, with practical answers they can apply immediately in the field.
          </p>
          <p>
            This platform is built to serve every county in Kenya, helping farmers make faster decisions, reduce losses, improve productivity, and access better trading opportunities through trusted digital systems.
          </p>
        </div>
      </section>

      <WeatherPanel county="Taita-Taveta" />

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-leaf-200 bg-leaf-100 p-5">
          <h3 className="font-poppins text-xl font-semibold text-leaf-900">Support The Mission</h3>
          <p className="mt-2 text-sm text-soil-800">
            You can support Kenya Agro AI by sponsoring farmer training, county onboarding, and field awareness programs so more smallholders access free digital guidance.
          </p>
          <a
            href="https://wa.me/254115006904?text=I%20want%20to%20support%20Kenya%20Agro%20AI"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block rounded-xl bg-leaf-800 px-4 py-2 text-sm font-semibold text-white"
          >
            Support Now
          </a>
        </article>

        <article className="rounded-2xl border border-soil-300 bg-white p-5">
          <h3 className="font-poppins text-xl font-semibold text-soil-900">Partnership Opportunities</h3>
          <p className="mt-2 text-sm text-soil-700">
            NGOs, agribusinesses, SACCOs, and county programs can partner with us to roll out localized AI advisory, digital market access, and farmer monetization services.
          </p>
          <a
            href="https://wa.me/254115006904?text=I%20want%20to%20partner%20with%20Kenya%20Agro%20AI"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block rounded-xl bg-soil-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Become a Partner
          </a>
        </article>
      </section>

      <AdSlot ads={ads} placement="home" />
    </div>
  )
}
