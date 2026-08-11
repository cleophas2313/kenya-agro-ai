import { useState } from 'react'

export function PaymentModal({ open, context, number = '+254 115006904', onClose, onConfirm }) {
  const [transactionCode, setTransactionCode] = useState('')

  if (!open) {
    return null
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!transactionCode.trim()) {
      return
    }

    onConfirm(transactionCode.trim())
    setTransactionCode('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
        <h3 className="font-poppins text-xl font-semibold text-soil-900">M-Pesa Pay Now</h3>
        <p className="mt-2 text-sm text-soil-700">Pay to: <span className="font-semibold">{number}</span></p>
        <p className="text-sm text-soil-700">
          Item: <span className="font-semibold">{context?.title}</span>
        </p>
        <p className="mb-4 text-sm text-soil-700">
          Amount: <span className="font-semibold">{context?.priceLabel}</span>
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-sm font-medium text-soil-800">
            Enter M-Pesa Transaction Code
            <input
              type="text"
              className="mt-1 w-full rounded-xl border border-soil-300 px-3 py-2 focus:border-soil-500 focus:outline-none"
              value={transactionCode}
              onChange={(event) => setTransactionCode(event.target.value)}
              placeholder="e.g. QWE123ABC"
              required
            />
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 rounded-xl border border-soil-300 px-4 py-2 text-sm font-semibold text-soil-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-1/2 rounded-xl bg-soil-900 px-4 py-2 text-sm font-semibold text-white"
            >
              Confirm Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
