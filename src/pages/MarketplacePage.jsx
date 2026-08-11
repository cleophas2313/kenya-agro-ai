import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { AdSlot } from '../components/AdSlot'
import { ProductsMap } from '../components/ProductsMap'
import { WeatherPanel } from '../components/WeatherPanel'
import { counties } from '../data/counties'
import { categoriesList } from '../data/products'
import { ProductCard } from '../components/ProductCard'

export function MarketplacePage({ ads, products, onPayNow }) {
  const [countyFilter, setCountyFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    return products.filter((product) => {
      const countyMatch = countyFilter === 'All' || product.county === countyFilter
      const categoryMatch = categoryFilter === 'All' || product.category === categoryFilter
      const searchMatch = `${product.name} ${product.seller}`.toLowerCase().includes(search.toLowerCase())
      return countyMatch && categoryMatch && searchMatch
    })
  }, [categoryFilter, countyFilter, products, search])

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-soil-200 bg-white p-5">
        <h1 className="font-poppins text-2xl font-bold text-soil-900">Marketplace - 47 Counties</h1>
        <p className="mt-2 text-sm text-soil-700">
          Browse county supplies, compare prices, and use M-Pesa Pay Now verification.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="rounded-xl border border-soil-300 px-3 py-2 text-sm"
            placeholder="Search product or seller"
          />

          <select
            value={countyFilter}
            onChange={(event) => setCountyFilter(event.target.value)}
            className="rounded-xl border border-soil-300 px-3 py-2 text-sm"
          >
            <option>All</option>
            {counties.map((county) => (
              <option key={county}>{county}</option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="rounded-xl border border-soil-300 px-3 py-2 text-sm"
          >
            <option>All</option>
            {categoriesList.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>

          <div className="rounded-xl bg-leaf-100 px-3 py-2 text-sm text-leaf-900">Showing {filtered.length} items</div>
        </div>
      </div>

      <AdSlot ads={ads} placement="marketplace" />

      {(countyFilter === 'Taita-Taveta' || countyFilter === 'All') && (
        <WeatherPanel county={countyFilter === 'All' ? 'Taita-Taveta' : countyFilter} />
      )}

      <ProductsMap products={filtered} county={countyFilter} />

      <motion.div layout className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((product) => (
          <ProductCard key={product.id} product={product} onPayNow={onPayNow} />
        ))}
      </motion.div>
    </section>
  )
}
