import { AnimatePresence, motion } from 'framer-motion'

export function ToastStack({ toasts }) {
  return (
    <div className="pointer-events-none fixed right-4 top-20 z-50 space-y-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            className="rounded-xl border border-soil-300 bg-white/95 px-4 py-3 text-sm text-soil-800 shadow-lg"
          >
            {toast.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
