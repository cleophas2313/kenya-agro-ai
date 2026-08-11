import { useMemo, useState } from 'react'
import { formatKES } from '../services/formatters'

const buyerDefaults = { name: '', email: '', password: '', county: 'All' }

export function BuyerDashboardPage({ buyers, setBuyers, products, transactions, authSession, setAuthSession, onToast }) {
  const [loginForm, setLoginForm] = useState(buyerDefaults)
  const [buyerForm, setBuyerForm] = useState(buyerDefaults)

  const currentBuyer = useMemo(() => {
    if (authSession?.role !== 'buyer') {
      return null
    }
    return buyers.find((buyer) => buyer.email === authSession.email) || null
  }, [authSession, buyers])

  const buyerTransactions = useMemo(() => {
    const email = currentBuyer?.email || authSession?.email
    if (!email) {
      return []
    }
    return transactions.filter((tx) => (tx.userEmail || '').toLowerCase() === email.toLowerCase())
  }, [authSession, currentBuyer, transactions])

  const suggestions = useMemo(() => {
    const county = currentBuyer?.county || buyerForm.county
    return products.filter((product) => county === 'All' || product.county === county).slice(0, 8)
  }, [buyerForm.county, currentBuyer, products])

  const loginBuyer = (event) => {
    event.preventDefault()
    const email = loginForm.email.trim().toLowerCase()
    const password = loginForm.password.trim()

    if (!email || !password) {
      onToast('Enter buyer email and password.')
      return
    }

    const existing = buyers.find((buyer) => buyer.email === email)
    const isBuyerEmail = email.includes('buyer')

    if ((existing && existing.password === password) || (isBuyerEmail && password === '123456')) {
      const sessionBuyer = existing || {
        id: `buyer-${Date.now()}`,
        name: email.split('@')[0].replace(/[._-]/g, ' '),
        email,
        password,
        county: 'All',
        role: 'buyer',
      }

      if (!existing) {
        setBuyers((prev) => [sessionBuyer, ...prev])
      }

      setAuthSession({ role: 'buyer', email, name: sessionBuyer.name })
      onToast('Buyer logged in.')
      setLoginForm(buyerDefaults)
      return
    }

    onToast('Invalid buyer login.')
  }

  const saveBuyerProfile = (event) => {
    event.preventDefault()
    const email = buyerForm.email.trim().toLowerCase()
    if (!buyerForm.name || !email || !buyerForm.password) {
      onToast('Complete the buyer profile fields.')
      return
    }

    const payload = { id: `buyer-${Date.now()}`, ...buyerForm, email, role: 'buyer' }
    setBuyers((prev) => {
      const exists = prev.some((buyer) => buyer.email === email)
      if (exists) {
        return prev.map((buyer) => (buyer.email === email ? { ...buyer, ...payload } : buyer))
      }
      return [payload, ...prev]
    })
    setAuthSession({ role: 'buyer', email, name: buyerForm.name })
    onToast('Buyer profile saved.')
  }

  if (!authSession || authSession.role !== 'buyer') {
    return (
      <section className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="rounded-3xl border border-soil-200 bg-white p-6 shadow-sm">
          <h1 className="font-poppins text-3xl font-bold text-soil-900">Buyer Dashboard</h1>
          <p className="mt-2 text-sm text-soil-700">Use any email containing the word <span className="font-semibold">buyer</span> and password <span className="font-semibold">123456</span>, or create your buyer profile.</p>

          <form onSubmit={loginBuyer} className="mt-4 space-y-3">
            <input value={loginForm.email} onChange={(event) => setLoginForm((prev) => ({ ...prev, email: event.target.value }))} className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="buyer@email.com" />
            <input type="password" value={loginForm.password} onChange={(event) => setLoginForm((prev) => ({ ...prev, password: event.target.value }))} className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Password" />
            <button type="submit" className="w-full rounded-xl bg-soil-900 px-4 py-2 text-sm font-semibold text-white">Buyer Login</button>
          </form>
        </div>

        <form onSubmit={saveBuyerProfile} className="rounded-3xl border border-soil-200 bg-sand-100 p-6 shadow-sm">
          <h2 className="font-poppins text-xl font-semibold text-soil-900">Create Buyer Profile</h2>
          <div className="mt-4 space-y-3">
            <input value={buyerForm.name} onChange={(event) => setBuyerForm((prev) => ({ ...prev, name: event.target.value }))} className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Buyer name" />
            <input value={buyerForm.email} onChange={(event) => setBuyerForm((prev) => ({ ...prev, email: event.target.value }))} className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Buyer email" />
            <input type="password" value={buyerForm.password} onChange={(event) => setBuyerForm((prev) => ({ ...prev, password: event.target.value }))} className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Create password" />
            <input value={buyerForm.county} onChange={(event) => setBuyerForm((prev) => ({ ...prev, county: event.target.value }))} className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Preferred county" />
            <button type="submit" className="w-full rounded-xl bg-leaf-700 px-4 py-2 text-sm font-semibold text-white">Save and Continue</button>
          </div>
        </form>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-poppins text-3xl font-bold text-soil-900">Welcome, {currentBuyer?.name || authSession.name}</h1>
          <p className="text-sm text-soil-700">County preference: {currentBuyer?.county || 'All'}</p>
        </div>
        <button type="button" onClick={() => setAuthSession(null)} className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-soil-800 shadow-sm">
          Logout
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
          <h2 className="font-poppins text-xl font-semibold text-soil-900">Buyer Profile</h2>
          <form onSubmit={saveBuyerProfile} className="mt-4 space-y-3">
            <input value={buyerForm.name} onChange={(event) => setBuyerForm((prev) => ({ ...prev, name: event.target.value }))} className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder={currentBuyer?.name || 'Buyer name'} />
            <input value={buyerForm.email} onChange={(event) => setBuyerForm((prev) => ({ ...prev, email: event.target.value }))} className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder={currentBuyer?.email || 'Buyer email'} />
            <input type="password" value={buyerForm.password} onChange={(event) => setBuyerForm((prev) => ({ ...prev, password: event.target.value }))} className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Password" />
            <input value={buyerForm.county} onChange={(event) => setBuyerForm((prev) => ({ ...prev, county: event.target.value }))} className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Preferred county" />
            <button type="submit" className="w-full rounded-xl bg-soil-900 px-4 py-2 text-sm font-semibold text-white">Save Preferences</button>
          </form>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
            <h2 className="font-poppins text-xl font-semibold text-soil-900">Suggested Products</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {suggestions.map((item) => (
                <article key={item.id} className="rounded-2xl border border-soil-200 bg-sand-50 p-4 text-sm">
                  <p className="font-semibold text-soil-900">{item.name}</p>
                  <p className="text-soil-700">{item.county} · {item.seller}</p>
                  <p className="mt-1 text-leaf-800">{formatKES(item.price)} / {item.unit}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
            <h2 className="font-poppins text-xl font-semibold text-soil-900">My Transactions</h2>
            <div className="mt-3 space-y-2">
              {buyerTransactions.length === 0 ? (
                <p className="text-sm text-soil-600">No transactions found.</p>
              ) : (
                buyerTransactions.map((tx) => (
                  <article key={tx.id} className="rounded-2xl border border-soil-200 bg-sand-50 p-4 text-sm text-soil-800">
                    <p className="font-semibold text-soil-900">{tx.title}</p>
                    <p>Amount: {formatKES(tx.amount || 0)}</p>
                    <p>Status: {tx.status}</p>
                    <p>Code: {tx.transactionCode}</p>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
