import { useMemo, useState } from 'react'
import { formatKES } from '../services/formatters'

const loginDefaults = { email: '', password: '' }
const registrationDefaults = {
  name: '',
  email: '',
  password: '',
  phone: '',
  county: 'Taita-Taveta',
  farmSize: '5 acres',
  mainCrops: 'Maize, Beans',
  language: 'English',
}

const listingDefaults = {
  id: '',
  name: '',
  category: 'Seeds',
  price: '',
  quantity: '',
  description: '',
  photoUrl: '',
  location: 'Taita-Taveta',
}

const tabs = ['Overview', 'Listings', 'AI History', 'Payments', 'Profile']

export function FarmerDashboardPage({
  farmers,
  setFarmers,
  products,
  setProducts,
  transactions,
  premiumUsers,
  onRequestPremium,
  aiHistory,
  setAiHistory,
  systemSettings,
  authSession,
  setAuthSession,
  onToast,
}) {
  const [loginForm, setLoginForm] = useState(loginDefaults)
  const [registrationForm, setRegistrationForm] = useState(registrationDefaults)
  const [listingForm, setListingForm] = useState(listingDefaults)
  const [activeTab, setActiveTab] = useState('Overview')
  const [historyExpandedId, setHistoryExpandedId] = useState('')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const currentFarmer = useMemo(() => {
    if (authSession?.role !== 'farmer') {
      return null
    }
    return farmers.find((farmer) => farmer.email === authSession.email) || null
  }, [authSession, farmers])

  const farmerListings = useMemo(
    () => products.filter((product) => product.ownerEmail === currentFarmer?.email),
    [currentFarmer, products],
  )

  const farmerHistory = useMemo(
    () => aiHistory.filter((item) => item.farmerEmail === currentFarmer?.email),
    [aiHistory, currentFarmer],
  )

  const farmerTransactions = useMemo(
    () =>
      transactions.filter(
        (tx) => tx.farmerEmail === currentFarmer?.email || tx.userEmail === currentFarmer?.email,
      ),
    [currentFarmer, transactions],
  )

  const quickStats = useMemo(
    () => ({
      totalSales: farmerTransactions.reduce((sum, tx) => sum + (tx.amount || 0), 0),
      activeListings: farmerListings.length,
      aiQueries: farmerHistory.length,
      premiumStatus: premiumUsers[currentFarmer?.email] ? 'active' : 'inactive',
    }),
    [farmerHistory.length, farmerListings.length, farmerTransactions, premiumUsers, currentFarmer],
  )

  const handleLogin = (event) => {
    event.preventDefault()
    const email = loginForm.email.trim().toLowerCase()
    const password = loginForm.password.trim()

    if (!email || !password) {
      onToast('Enter email and password.')
      return
    }

    const existing = farmers.find((farmer) => farmer.email === email)
    const isFarmerEmail = email.includes('farmer')

    if ((existing && existing.password === password) || (isFarmerEmail && password === '123456')) {
      const sessionFarmer = existing || {
        id: `farmer-${Date.now()}`,
        name: email.split('@')[0].replace(/[._-]/g, ' '),
        email,
        password,
        phone: '',
        county: 'Taita-Taveta',
        farmSize: '5 acres',
        mainCrops: 'Maize, Beans',
        language: 'English',
        joinDate: new Date().toISOString().slice(0, 10),
        status: 'approved',
        premiumStatus: 'inactive',
        role: 'farmer',
      }

      if (!existing) {
        setFarmers((prev) => [sessionFarmer, ...prev])
      }

      setAuthSession({ role: 'farmer', email, name: sessionFarmer.name })
      onToast('Farmer logged in.')
      setLoginForm(loginDefaults)
      return
    }

    onToast('Invalid farmer login.')
  }

  const handleRegister = (event) => {
    event.preventDefault()
    const email = registrationForm.email.trim().toLowerCase()
    if (!registrationForm.name || !email || !registrationForm.password) {
      onToast('Complete the registration fields.')
      return
    }

    const payload = {
      id: `farmer-${Date.now()}`,
      ...registrationForm,
      email,
      password: registrationForm.password,
      joinDate: new Date().toISOString().slice(0, 10),
      status: 'pending',
      premiumStatus: 'inactive',
      role: 'farmer',
    }

    setFarmers((prev) => {
      const exists = prev.some((farmer) => farmer.email === email)
      if (exists) {
        return prev.map((farmer) => (farmer.email === email ? { ...farmer, ...payload } : farmer))
      }
      return [payload, ...prev]
    })

    setAuthSession({ role: 'farmer', email, name: registrationForm.name })
    onToast('Farmer registration saved.')
    setRegistrationForm(registrationDefaults)
  }

  const updateProfile = (event) => {
    event.preventDefault()
    if (!currentFarmer) {
      return
    }

    const updated = {
      ...currentFarmer,
      name: registrationForm.name || currentFarmer.name,
      phone: registrationForm.phone || currentFarmer.phone,
      county: registrationForm.county || currentFarmer.county,
      farmSize: registrationForm.farmSize || currentFarmer.farmSize,
      mainCrops: registrationForm.mainCrops || currentFarmer.mainCrops,
      language: registrationForm.language || currentFarmer.language,
    }

    setFarmers((prev) => prev.map((farmer) => (farmer.email === currentFarmer.email ? updated : farmer)))
    setAuthSession({ role: 'farmer', email: updated.email, name: updated.name })
    onToast('Profile updated.')
  }

  const saveListing = (event) => {
    event.preventDefault()
    if (!currentFarmer) {
      return
    }

    const payload = {
      ...listingForm,
      id: listingForm.id || `prd-${Date.now()}`,
      price: Number(listingForm.price),
      quantity: Number(listingForm.quantity),
      stock: Number(listingForm.quantity),
      seller: currentFarmer.name,
      ownerEmail: currentFarmer.email,
      county: currentFarmer.county,
      featured: false,
    }

    setProducts((prev) => {
      const exists = prev.some((product) => product.id === payload.id)
      if (exists) {
        return prev.map((product) => (product.id === payload.id ? payload : product))
      }
      return [payload, ...prev]
    })

    setListingForm(listingDefaults)
    onToast('Listing saved.')
  }

  const editListing = (listing) => {
    setListingForm({
      id: listing.id,
      name: listing.name,
      category: listing.category,
      price: listing.price,
      quantity: listing.quantity || listing.stock || '',
      description: listing.description,
      photoUrl: listing.photoUrl || '',
      location: listing.location || listing.county,
    })
    setActiveTab('Listings')
  }

  const deleteListing = (listingId) => {
    if (!window.confirm('Delete this product listing?')) {
      return
    }
    setProducts((prev) => prev.filter((product) => product.id !== listingId))
    onToast('Listing deleted.')
  }

  const addPremiumRequest = () => {
    onRequestPremium(
      { id: 'premium', name: 'Premium', price: `KES ${systemSettings.premiumPrice}`, interval: 'month' },
      currentFarmer,
    )
  }

  const updateHistoryRating = (itemId, rating) => {
    setAiHistory((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, rating, feedbackAt: new Date().toISOString() }
          : item,
      ),
    )
    onToast('Feedback saved.')
  }

  const selectedHistory = historyExpandedId
    ? farmerHistory.find((item) => item.id === historyExpandedId)
    : null

  if (!authSession || authSession.role !== 'farmer') {
    return (
      <section className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_420px]">
        <div className="rounded-3xl border border-soil-200 bg-white p-6 shadow-sm">
          <h1 className="font-poppins text-3xl font-bold text-soil-900">Farmer Dashboard</h1>
          <p className="mt-2 text-sm text-soil-700">
            Sign in with any email containing the word <span className="font-semibold">farmer</span> and password <span className="font-semibold">123456</span>, or register a new account.
          </p>

          <div className="mt-6 flex items-center gap-2 rounded-full bg-soil-100 p-1 text-sm font-medium">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="rounded-full bg-white px-4 py-2 text-soil-900 shadow"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-full px-4 py-2 text-soil-700"
            >
              Register
            </button>
          </div>

          {!mobileNavOpen ? (
            <form onSubmit={handleLogin} className="mt-4 space-y-3">
              <input
                value={loginForm.email}
                onChange={(event) => setLoginForm((prev) => ({ ...prev, email: event.target.value }))}
                className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm"
                placeholder="farmer.email@example.com"
              />
              <input
                type="password"
                value={loginForm.password}
                onChange={(event) => setLoginForm((prev) => ({ ...prev, password: event.target.value }))}
                className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm"
                placeholder="Password"
              />
              <button type="submit" className="w-full rounded-xl bg-leaf-700 px-4 py-2 text-sm font-semibold text-white">
                Farmer Login
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="mt-4 space-y-3">
              <input
                value={registrationForm.name}
                onChange={(event) => setRegistrationForm((prev) => ({ ...prev, name: event.target.value }))}
                className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm"
                placeholder="Full name"
              />
              <input
                value={registrationForm.email}
                onChange={(event) => setRegistrationForm((prev) => ({ ...prev, email: event.target.value }))}
                className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm"
                placeholder="Farmer email"
              />
              <input
                type="password"
                value={registrationForm.password}
                onChange={(event) => setRegistrationForm((prev) => ({ ...prev, password: event.target.value }))}
                className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm"
                placeholder="Create password"
              />
              <input
                value={registrationForm.phone}
                onChange={(event) => setRegistrationForm((prev) => ({ ...prev, phone: event.target.value }))}
                className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm"
                placeholder="Phone number"
              />
              <input
                value={registrationForm.county}
                onChange={(event) => setRegistrationForm((prev) => ({ ...prev, county: event.target.value }))}
                className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm"
                placeholder="County"
              />
              <button type="submit" className="w-full rounded-xl bg-soil-900 px-4 py-2 text-sm font-semibold text-white">
                Register and Continue
              </button>
            </form>
          )}
        </div>

        <div className="rounded-3xl border border-soil-200 bg-sand-100 p-6 shadow-sm">
          <h2 className="font-poppins text-xl font-semibold text-soil-900">What You Get</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-soil-700">
            <li>Personal dashboard with your sales, listings, AI history, and payments.</li>
            <li>Premium upgrade path with manual M-Pesa verification.</li>
            <li>LocalStorage-backed demo data so you can start immediately.</li>
          </ul>
        </div>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-poppins text-3xl font-bold text-soil-900">Welcome, {currentFarmer?.name || authSession.name}</h1>
          <p className="mt-1 text-sm text-soil-700">
            County: {currentFarmer?.county || 'Unknown'} · Language: {currentFarmer?.language || 'English'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setAuthSession(null)
            onToast('Logged out.')
          }}
          className="rounded-xl border border-soil-300 bg-white px-4 py-2 text-sm font-semibold text-soil-800 shadow-sm"
        >
          Logout
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto rounded-full bg-white p-2 shadow-sm lg:hidden">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium ${
              activeTab === tab ? 'bg-soil-900 text-white' : 'bg-soil-100 text-soil-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="hidden rounded-3xl border border-soil-200 bg-white p-4 shadow-sm lg:block">
          <p className="text-xs font-semibold uppercase tracking-wide text-soil-500">Farmer Dashboard</p>
          <div className="mt-4 space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`block w-full rounded-2xl px-4 py-3 text-left text-sm font-medium ${
                  activeTab === tab ? 'bg-leaf-700 text-white' : 'bg-soil-50 text-soil-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </aside>

        <div className="space-y-6">
          {activeTab === 'Overview' ? (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <StatCard title="Total Sales" value={formatKES(quickStats.totalSales)} />
                <StatCard title="Active Listings" value={quickStats.activeListings} />
                <StatCard title="AI Queries This Month" value={quickStats.aiQueries} />
                <PremiumCard status={quickStats.premiumStatus} onUpgrade={addPremiumRequest} />
              </div>

              <section className="rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-poppins text-xl font-semibold text-soil-900">Recent Sales</h2>
                </div>
                <div className="mt-3 overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="text-soil-600">
                      <tr>
                        <th className="py-2">Product</th>
                        <th className="py-2">Buyer</th>
                        <th className="py-2">Amount</th>
                        <th className="py-2">Date</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {farmerTransactions.length === 0 ? (
                        <tr>
                          <td className="py-4 text-sm text-soil-600" colSpan={5}>
                            No sales recorded yet.
                          </td>
                        </tr>
                      ) : (
                        farmerTransactions.slice(0, 6).map((tx) => (
                          <tr key={tx.id} className="border-t border-soil-100">
                            <td className="py-3">{tx.title}</td>
                            <td className="py-3">{tx.userEmail || 'guest'}</td>
                            <td className="py-3">{formatKES(tx.amount || 0)}</td>
                            <td className="py-3">{tx.createdAt?.slice(0, 10)}</td>
                            <td className="py-3">{tx.status}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          ) : null}

          {activeTab === 'Listings' ? (
            <section className="space-y-4 rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-poppins text-xl font-semibold text-soil-900">My Listings</h2>
                <button
                  type="button"
                  onClick={() => setListingForm(listingDefaults)}
                  className="rounded-xl bg-leaf-700 px-4 py-2 text-sm font-semibold text-white"
                >
                  Add New Product
                </button>
              </div>

              <form onSubmit={saveListing} className="grid gap-3 rounded-2xl bg-soil-50 p-4 md:grid-cols-2">
                <input value={listingForm.name} onChange={(event) => setListingForm((prev) => ({ ...prev, name: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Product name" />
                <input value={listingForm.category} onChange={(event) => setListingForm((prev) => ({ ...prev, category: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Category" />
                <input value={listingForm.price} onChange={(event) => setListingForm((prev) => ({ ...prev, price: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Price" />
                <input value={listingForm.quantity} onChange={(event) => setListingForm((prev) => ({ ...prev, quantity: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Quantity" />
                <input value={listingForm.photoUrl} onChange={(event) => setListingForm((prev) => ({ ...prev, photoUrl: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm md:col-span-2" placeholder="Photo URL or upload data URL" />
                <input type="file" accept="image/*" onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (!file) return
                  const reader = new FileReader()
                  reader.onload = () => {
                    if (typeof reader.result === 'string') {
                      setListingForm((prev) => ({ ...prev, photoUrl: reader.result }))
                    }
                  }
                  reader.readAsDataURL(file)
                }} className="rounded-xl border border-soil-300 px-3 py-2 text-sm md:col-span-2" />
                <input value={listingForm.location} onChange={(event) => setListingForm((prev) => ({ ...prev, location: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm md:col-span-2" placeholder="Location" />
                <textarea value={listingForm.description} onChange={(event) => setListingForm((prev) => ({ ...prev, description: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm md:col-span-2" rows={3} placeholder="Description" />
                <button type="submit" className="rounded-xl bg-soil-900 px-4 py-2 text-sm font-semibold text-white md:col-span-2">Save Listing</button>
              </form>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {farmerListings.map((listing) => (
                  <article key={listing.id} className="overflow-hidden rounded-2xl border border-soil-200 bg-sand-50 shadow-sm">
                    {listing.photoUrl ? <img src={listing.photoUrl} alt={listing.name} className="h-40 w-full object-cover" /> : null}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-poppins text-lg font-semibold text-soil-900">{listing.name}</h3>
                          <p className="text-sm text-soil-700">{listing.category} · {listing.location || listing.county}</p>
                        </div>
                        <span className="rounded-full bg-leaf-100 px-2 py-1 text-xs font-semibold text-leaf-800">{formatKES(listing.price)}</span>
                      </div>
                      <p className="mt-2 text-sm text-soil-700">{listing.description}</p>
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={() => editListing(listing)} className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-soil-800 shadow-sm">Edit</button>
                        <button type="button" onClick={() => deleteListing(listing.id)} className="rounded-xl bg-red-100 px-3 py-2 text-xs font-semibold text-red-700">Delete</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {activeTab === 'AI History' ? (
            <section className="rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
              <h2 className="font-poppins text-xl font-semibold text-soil-900">My AI History</h2>
              <div className="mt-4 space-y-3">
                {farmerHistory.length === 0 ? (
                  <p className="text-sm text-soil-600">No AI conversations yet.</p>
                ) : (
                  farmerHistory.map((item) => (
                    <article key={item.id} className="rounded-2xl border border-soil-200 bg-sand-50 p-4">
                      <button type="button" className="w-full text-left" onClick={() => setHistoryExpandedId(item.id)}>
                        <p className="text-xs uppercase tracking-wide text-soil-500">{item.createdAt?.slice(0, 10)}</p>
                        <p className="mt-1 font-semibold text-soil-900">{item.prompt}</p>
                        <p className="mt-1 text-sm text-soil-700">{item.response.split('\n')[0]}</p>
                      </button>
                      {historyExpandedId === item.id ? (
                        <div className="mt-3 space-y-3 rounded-xl bg-white p-3 text-sm text-soil-800 shadow-sm">
                          <p>{item.response}</p>
                          <div className="flex gap-2">
                            <button type="button" onClick={() => updateHistoryRating(item.id, 'up')} className="rounded-full bg-leaf-100 px-3 py-2 text-xs font-semibold text-leaf-800">👍 Helpful</button>
                            <button type="button" onClick={() => updateHistoryRating(item.id, 'down')} className="rounded-full bg-red-100 px-3 py-2 text-xs font-semibold text-red-700">👎 Needs Work</button>
                          </div>
                        </div>
                      ) : null}
                    </article>
                  ))
                )}
              </div>
            </section>
          ) : null}

          {activeTab === 'Payments' ? (
            <section className="rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-poppins text-xl font-semibold text-soil-900">My Payments</h2>
                <button type="button" onClick={addPremiumRequest} className="rounded-xl bg-soil-900 px-4 py-2 text-sm font-semibold text-white">
                  Pay for Premium
                </button>
              </div>

              <div className="mt-4 space-y-2">
                {farmerTransactions.length === 0 ? (
                  <p className="text-sm text-soil-600">No payments recorded yet.</p>
                ) : (
                  farmerTransactions.map((tx) => (
                    <article key={tx.id} className="rounded-2xl border border-soil-200 bg-sand-50 p-4 text-sm">
                      <p className="font-semibold text-soil-900">{tx.title}</p>
                      <p className="text-soil-700">Amount: {formatKES(tx.amount || 0)}</p>
                      <p className="text-soil-700">Date: {tx.createdAt?.slice(0, 10)}</p>
                      <p className="text-soil-700">Code: {tx.transactionCode}</p>
                      <p className="text-soil-700">Purpose: {tx.purpose || tx.kind}</p>
                      <p className="text-soil-700">Status: {tx.status}</p>
                    </article>
                  ))
                )}
              </div>
            </section>
          ) : null}

          {activeTab === 'Profile' ? (
            <section className="rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
              <h2 className="font-poppins text-xl font-semibold text-soil-900">Profile & Settings</h2>
              <form onSubmit={updateProfile} className="mt-4 grid gap-3 md:grid-cols-2">
                <input value={registrationForm.name} onChange={(event) => setRegistrationForm((prev) => ({ ...prev, name: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Edit name" />
                <input value={registrationForm.phone} onChange={(event) => setRegistrationForm((prev) => ({ ...prev, phone: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Edit phone" />
                <input value={registrationForm.county} onChange={(event) => setRegistrationForm((prev) => ({ ...prev, county: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="County" />
                <input value={registrationForm.farmSize} onChange={(event) => setRegistrationForm((prev) => ({ ...prev, farmSize: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Farm size" />
                <input value={registrationForm.mainCrops} onChange={(event) => setRegistrationForm((prev) => ({ ...prev, mainCrops: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm md:col-span-2" placeholder="Main crops" />
                <select value={registrationForm.language} onChange={(event) => setRegistrationForm((prev) => ({ ...prev, language: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm md:col-span-2">
                  <option>English</option>
                  <option>Swahili</option>
                </select>
                <button type="submit" className="rounded-xl bg-leaf-700 px-4 py-2 text-sm font-semibold text-white md:col-span-2">Save Profile</button>
              </form>
            </section>
          ) : null}
        </div>
      </div>

      {selectedHistory ? (
        <div className="rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
          <p className="text-sm font-semibold text-soil-900">Expanded Conversation</p>
          <p className="mt-2 text-sm text-soil-700">{selectedHistory.prompt}</p>
          <p className="mt-2 whitespace-pre-wrap text-sm text-soil-800">{selectedHistory.response}</p>
        </div>
      ) : null}
    </section>
  )
}

function StatCard({ title, value }) {
  return (
    <article className="rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-soil-600">{title}</p>
      <p className="mt-1 font-poppins text-2xl font-bold text-soil-900">{value}</p>
    </article>
  )
}

function PremiumCard({ status, onUpgrade }) {
  return (
    <article className="rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-soil-600">Premium Status</p>
      <p className={`mt-1 font-poppins text-2xl font-bold ${status === 'active' ? 'text-leaf-700' : 'text-soil-900'}`}>
        {status}
      </p>
      <button type="button" onClick={onUpgrade} className="mt-3 rounded-xl bg-soil-900 px-3 py-2 text-xs font-semibold text-white">
        Upgrade
      </button>
    </article>
  )
}
