import { motion } from 'framer-motion'
import { formatKES } from '../services/formatters'

export function ProductCard({ product, onPayNow }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-soil-200 bg-white p-4 shadow-sm"
    >
      {product.photoUrl ? (
        <img src={product.photoUrl} alt={product.name} className="mb-3 h-40 w-full rounded-xl object-cover" />
      ) : null}
      <div className="mb-2 flex items-center justify-between">
        <span className="rounded-full bg-leaf-100 px-2 py-1 text-xs font-semibold text-leaf-800">{product.county}</span>
        {product.featured ? (
          <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-700">Featured</span>
        ) : null}
      </div>
      <h3 className="font-poppins text-lg font-semibold text-soil-900">{product.name}</h3>
      <p className="mt-1 text-sm text-soil-700">{product.description}</p>
      <div className="mt-3 space-y-1 text-sm text-soil-700">
        <p>Category: {product.category}</p>
        <p>Seller: {product.seller}</p>
        <p>Stock: {product.stock}</p>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <p className="font-semibold text-soil-900">{formatKES(product.price)} / {product.unit}</p>
        <button
          type="button"
          onClick={() => onPayNow(product)}
          className="rounded-xl bg-leaf-700 px-3 py-2 text-sm font-semibold text-white hover:bg-leaf-800"
        >
          Pay Now
        </button>
      </div>
    </motion.article>
  )
}
