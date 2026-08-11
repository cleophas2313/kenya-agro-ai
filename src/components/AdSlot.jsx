import { motion } from 'framer-motion'

export function AdSlot({ ads, placement }) {
  const activeAds = ads.filter((ad) => ad.active && ad.placement === placement)

  if (!activeAds.length) {
    return null
  }

  const ad = activeAds[0]

  return (
    <motion.aside
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-amber-200 bg-amber-50 p-4"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Sponsored</p>

      {ad.mediaUrl && ad.mediaType.startsWith('image/') ? (
        <img src={ad.mediaUrl} alt={ad.title} className="mt-2 h-40 w-full rounded-xl object-cover" />
      ) : null}

      {ad.mediaUrl && ad.mediaType.startsWith('video/') ? (
        <video
          src={ad.mediaUrl}
          controls
          className="mt-2 h-40 w-full rounded-xl object-cover"
        />
      ) : null}

      <h3 className="mt-1 font-poppins text-lg font-semibold text-soil-900">{ad.title}</h3>
      <p className="mt-1 text-sm text-soil-700">{ad.body}</p>
      <a
        href={ad.ctaUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-block rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-white"
      >
        {ad.ctaLabel || 'Learn More'}
      </a>
    </motion.aside>
  )
}
