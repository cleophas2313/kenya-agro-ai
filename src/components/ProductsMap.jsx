import { useMemo } from 'react'

export function ProductsMap({ products, county }) {
  const query = useMemo(() => {
    if (county && county !== 'All') {
      return encodeURIComponent(`${county} kenya agrovet market`)
    }
    return encodeURIComponent('Kenya agricultural input stores')
  }, [county])

  return (
    <section className="rounded-2xl border border-soil-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-poppins text-lg font-semibold text-soil-900">Products Location Map</h3>
        <p className="text-xs text-soil-600">{county === 'All' ? `${products.length} total listings` : `County: ${county}`}</p>
      </div>

      <iframe
        title="Kenya agriculture market map"
        className="h-72 w-full rounded-xl border border-soil-200"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        src={`https://www.google.com/maps?q=${query}&output=embed`}
      />
    </section>
  )
}
