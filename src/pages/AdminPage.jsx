import { useMemo, useState } from 'react'
import { formatKES } from '../services/formatters'

const ADMIN_EMAIL = 'admin@kenyaagro.ai'
const ADMIN_PASSWORD = 'admin123'

const sections = ['Overview', 'Farmers', 'Products', 'Transactions', 'AI Queries', 'Ads', 'Reports', 'Settings']

const productDefaults = {
  id: '',
  ownerEmail: '',
  name: '',
  category: 'Seeds',
  county: 'Taita-Taveta',
  price: '',
  quantity: '',
  description: '',
  photoUrl: '',
  location: 'Taita-Taveta',
  featured: false,
}

export function AdminPage({
  products,
  setProducts,
  transactions,
  setTransactions,
  premiumUsers,
  setPremiumUsers,
  farmers,
  setFarmers,
  buyers,
  aiHistory,
  setAiHistory,
  aiSettings,
  setAiSettings,
  ads,
  setAds,
  systemSettings,
  setSystemSettings,
  authSession,
  setAuthSession,
  onToast,
}) {
  const [loggedIn, setLoggedIn] = useState(Boolean(authSession?.role === 'admin'))
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [activeSection, setActiveSection] = useState('Overview')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedFarmerEmail, setSelectedFarmerEmail] = useState('')
  const [farmerSearch, setFarmerSearch] = useState('')
  const [farmerCountyFilter, setFarmerCountyFilter] = useState('All')
  const [farmerPremiumFilter, setFarmerPremiumFilter] = useState('All')
  const [productFilterCounty, setProductFilterCounty] = useState('All')
  const [productFilterCategory, setProductFilterCategory] = useState('All')
  const [productFilterFeatured, setProductFilterFeatured] = useState('All')
  const [transactionTypeFilter, setTransactionTypeFilter] = useState('All')
  const [transactionFarmerFilter, setTransactionFarmerFilter] = useState('All')
  const [transactionDateFilter, setTransactionDateFilter] = useState('')
  const [productForm, setProductForm] = useState(productDefaults)

  const allCounties = useMemo(() => ['All', ...new Set(farmers.map((farmer) => farmer.county).filter(Boolean))], [farmers])
  const allCategories = useMemo(() => ['All', ...new Set(products.map((product) => product.category).filter(Boolean))], [products])

  const stats = useMemo(() => {
    const totalSales = transactions.reduce((sum, tx) => sum + (tx.amount || 0), 0)
    return {
      totalFarmers: farmers.length,
      totalBuyers: buyers.length,
      totalSales,
      premiumSubscribers: Object.values(premiumUsers).filter(Boolean).length,
      marketplaceProducts: products.length,
      pendingWithdrawals: transactions.filter((tx) => tx.status !== 'verified' && tx.purpose === 'commission').length,
    }
  }, [buyers.length, farmers, premiumUsers, products.length, transactions])

  const filteredFarmers = useMemo(() => {
    const search = farmerSearch.trim().toLowerCase()
    return farmers.filter((farmer) => {
      const matchesSearch =
        !search || `${farmer.name} ${farmer.email} ${farmer.phone}`.toLowerCase().includes(search)
      const matchesCounty = farmerCountyFilter === 'All' || farmer.county === farmerCountyFilter
      const matchesPremium =
        farmerPremiumFilter === 'All' || (farmerPremiumFilter === 'active' ? premiumUsers[farmer.email] : !premiumUsers[farmer.email])
      return matchesSearch && matchesCounty && matchesPremium
    })
  }, [farmerCountyFilter, farmerPremiumFilter, farmerSearch, farmers, premiumUsers])

  const selectedFarmer = useMemo(
    () => farmers.find((farmer) => farmer.email === selectedFarmerEmail) || filteredFarmers[0] || null,
    [farmers, filteredFarmers, selectedFarmerEmail],
  )

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const countyMatch = productFilterCounty === 'All' || product.county === productFilterCounty
      const categoryMatch = productFilterCategory === 'All' || product.category === productFilterCategory
      const featuredMatch =
        productFilterFeatured === 'All' || (productFilterFeatured === 'featured' ? product.featured : !product.featured)
      return countyMatch && categoryMatch && featuredMatch
    })
  }, [productFilterCategory, productFilterCounty, productFilterFeatured, products])

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const farmerMatch = transactionFarmerFilter === 'All' || tx.farmerEmail === transactionFarmerFilter || tx.userEmail === transactionFarmerFilter
      const typeMatch = transactionTypeFilter === 'All' || tx.purpose === transactionTypeFilter || tx.kind === transactionTypeFilter
      const dateMatch = !transactionDateFilter || tx.createdAt?.slice(0, 10) === transactionDateFilter
      return farmerMatch && typeMatch && dateMatch
    })
  }, [transactionDateFilter, transactionFarmerFilter, transactionTypeFilter, transactions])

  const recentAi = useMemo(() => aiHistory.slice(0, 10), [aiHistory])

  const monthlyRevenue = useMemo(() => {
    const buckets = {}
    transactions.forEach((tx) => {
      const month = tx.createdAt?.slice(0, 7) || 'unknown'
      buckets[month] = (buckets[month] || 0) + (tx.amount || 0)
    })
    return Object.entries(buckets)
      .slice(-6)
      .map(([month, amount]) => ({ month, amount }))
  }, [transactions])

  const topProducts = useMemo(() => {
    const counts = {}
    transactions.forEach((tx) => {
      if (!tx.title) {
        return
      }
      counts[tx.title] = (counts[tx.title] || 0) + 1
    })
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([title, count]) => ({ title, count }))
  }, [transactions])

  const userGrowth = useMemo(() => {
    const counts = {}
    farmers.forEach((farmer) => {
      const month = farmer.joinDate?.slice(0, 7) || 'unknown'
      counts[month] = (counts[month] || 0) + 1
    })
    return Object.entries(counts)
      .slice(-6)
      .map(([month, count]) => ({ month, count }))
  }, [farmers])

  const login = (event) => {
    event.preventDefault()
    if (credentials.email === ADMIN_EMAIL && credentials.password === ADMIN_PASSWORD) {
      setLoggedIn(true)
      setAuthSession({ role: 'admin', email: ADMIN_EMAIL, name: 'Admin' })
      onToast('Admin login successful.')
      return
    }

    onToast('Invalid admin credentials.')
  }

  const saveProduct = (event) => {
    event.preventDefault()
    if (!productForm.ownerEmail || !productForm.name || !productForm.price) {
      onToast('Select a farmer and fill product name and price.')
      return
    }

    const owner = farmers.find((farmer) => farmer.email === productForm.ownerEmail)
    const payload = {
      ...productForm,
      id: productForm.id || `prd-${Date.now()}`,
      seller: owner?.name || productForm.ownerEmail,
      county: owner?.county || productForm.county,
      price: Number(productForm.price),
      quantity: Number(productForm.quantity),
      stock: Number(productForm.quantity),
    }

    setProducts((prev) => {
      const exists = prev.some((product) => product.id === payload.id)
      if (exists) {
        return prev.map((product) => (product.id === payload.id ? payload : product))
      }
      return [payload, ...prev]
    })

    setProductForm(productDefaults)
    onToast('Product saved.')
  }

  const handleProductImageChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    if (!file.type.startsWith('image/')) {
      onToast('Please upload an image for the product.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProductForm((prev) => ({ ...prev, photoUrl: reader.result }))
      }
    }
    reader.readAsDataURL(file)
  }

  const togglePremium = (email) => {
    const normalized = email.trim().toLowerCase()
    if (!normalized) {
      return
    }

    setPremiumUsers((prev) => ({ ...prev, [normalized]: !prev[normalized] }))
    setFarmers((prev) => prev.map((farmer) => (farmer.email === normalized ? { ...farmer, premiumStatus: !premiumUsers[normalized] ? 'active' : 'inactive' } : farmer)))
    onToast('Premium status updated.')
  }

  const verifyTransaction = (transactionId) => {
    setTransactions((prev) => prev.map((tx) => (tx.id === transactionId ? { ...tx, status: 'verified' } : tx)))
    onToast('Transaction verified.')
  }

  const incorporateFeedback = (entry) => {
    setAiHistory((prev) => prev.map((item) => (item.id === entry.id ? { ...item, adminReviewed: true } : item)))
    setAiSettings((prev) => ({
      ...prev,
      manualPromptHints: [...(prev.manualPromptHints || []), `Prefer responses based on ${entry.prompt}`],
    }))
    onToast('Feedback incorporated into prompt context.')
  }

  const exportData = () => {
    const payload = {
      farmers,
      products,
      transactions,
      aiHistory,
      premiumUsers,
      ads,
      systemSettings,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'kenya-agro-ai-export.json'
    anchor.click()
    URL.revokeObjectURL(url)
    onToast('Export generated.')
  }

  if (!loggedIn) {
    return (
      <section className="mx-auto max-w-md rounded-3xl border border-soil-200 bg-white p-5 shadow-sm">
        <h1 className="font-poppins text-2xl font-bold text-soil-900">Admin Dashboard Login</h1>
        <p className="mt-1 text-sm text-soil-700">Use admin@kenyaagro.ai / admin123</p>
        <form onSubmit={login} className="mt-4 space-y-3">
          <input
            type="email"
            value={credentials.email}
            onChange={(event) => setCredentials((prev) => ({ ...prev, email: event.target.value }))}
            className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm"
            placeholder="admin@kenyaagro.ai"
          />
          <input
            type="password"
            value={credentials.password}
            onChange={(event) => setCredentials((prev) => ({ ...prev, password: event.target.value }))}
            className="w-full rounded-xl border border-soil-300 px-3 py-2 text-sm"
            placeholder="admin123"
          />
          <button type="submit" className="w-full rounded-xl bg-soil-900 px-4 py-2 text-sm font-semibold text-white">
            Login
          </button>
        </form>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-poppins text-3xl font-bold text-soil-900">Admin Dashboard</h1>
          <p className="text-sm text-soil-700">Manage farmers, products, payments, AI learning, reports, and system settings.</p>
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

      <div className="flex items-center justify-between rounded-2xl bg-white p-3 shadow-sm lg:hidden">
        <p className="font-semibold text-soil-900">Menu</p>
        <button type="button" onClick={() => setDrawerOpen((prev) => !prev)} className="rounded-xl bg-soil-900 px-3 py-2 text-xs font-semibold text-white">
          {drawerOpen ? 'Close' : 'Open'}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className={`${drawerOpen ? 'block' : 'hidden'} rounded-3xl border border-soil-200 bg-white p-4 shadow-sm lg:block`}>
          <p className="text-xs font-semibold uppercase tracking-wide text-soil-500">Admin Control Center</p>
          <div className="mt-4 space-y-2">
            {sections.map((section) => (
              <button
                key={section}
                type="button"
                onClick={() => {
                  setActiveSection(section)
                  setDrawerOpen(false)
                }}
                className={`block w-full rounded-2xl px-4 py-3 text-left text-sm font-medium ${
                  activeSection === section ? 'bg-leaf-700 text-white' : 'bg-soil-50 text-soil-800'
                }`}
              >
                {section}
              </button>
            ))}
          </div>
        </aside>

        <div className="space-y-6">
          {activeSection === 'Overview' ? (
            <>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                <StatCard title="Total Farmers" value={stats.totalFarmers} />
                <StatCard title="Total Buyers" value={stats.totalBuyers} />
                <StatCard title="Total Sales" value={formatKES(stats.totalSales)} />
                <StatCard title="Premium Subscribers" value={stats.premiumSubscribers} />
                <StatCard title="Marketplace Products" value={stats.marketplaceProducts} />
                <StatCard title="Pending Withdrawals" value={stats.pendingWithdrawals} />
              </div>

              <section className="rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
                <p className="mt-1 text-xs font-medium text-soil-500">Logged in as {authSession?.email || 'admin'}</p>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-poppins text-xl font-semibold text-soil-900">Recent Transactions</h2>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setActiveSection('Products')} className="rounded-xl bg-soil-100 px-3 py-2 text-xs font-semibold text-soil-800">Add Product</button>
                    <button type="button" onClick={() => setActiveSection('Farmers')} className="rounded-xl bg-soil-100 px-3 py-2 text-xs font-semibold text-soil-800">View All Farmers</button>
                    <button type="button" onClick={exportData} className="rounded-xl bg-leaf-700 px-3 py-2 text-xs font-semibold text-white">Export Data</button>
                  </div>
                </div>
                <div className="mt-3 overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="text-soil-600">
                      <tr>
                        <th className="py-2">Farmer</th>
                        <th className="py-2">Amount</th>
                        <th className="py-2">Type</th>
                        <th className="py-2">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.slice(0, 8).map((tx) => (
                        <tr key={tx.id} className="border-t border-soil-100">
                          <td className="py-3">{tx.farmerEmail || tx.userEmail || 'guest'}</td>
                          <td className="py-3">{formatKES(tx.amount || 0)}</td>
                          <td className="py-3">{tx.purpose || tx.kind}</td>
                          <td className="py-3">{tx.createdAt?.slice(0, 10)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : null}

          {activeSection === 'Farmers' ? (
            <section className="space-y-4 rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-poppins text-xl font-semibold text-soil-900">Farmers Management</h2>
                <div className="flex flex-wrap gap-2">
                  <input value={farmerSearch} onChange={(event) => setFarmerSearch(event.target.value)} className="rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Search farmer" />
                  <select value={farmerCountyFilter} onChange={(event) => setFarmerCountyFilter(event.target.value)} className="rounded-xl border border-soil-300 px-3 py-2 text-sm">
                    {allCounties.map((county) => <option key={county}>{county}</option>)}
                  </select>
                  <select value={farmerPremiumFilter} onChange={(event) => setFarmerPremiumFilter(event.target.value)} className="rounded-xl border border-soil-300 px-3 py-2 text-sm">
                    <option>All</option>
                    <option value="active">Premium active</option>
                    <option value="inactive">Premium inactive</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
                <div className="overflow-x-auto rounded-2xl border border-soil-200">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-soil-50 text-soil-600">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Phone</th>
                        <th className="px-4 py-3">County</th>
                        <th className="px-4 py-3">Premium</th>
                        <th className="px-4 py-3">Join Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredFarmers.map((farmer) => (
                        <tr key={farmer.id} className="cursor-pointer border-t border-soil-100 hover:bg-sand-50" onClick={() => setSelectedFarmerEmail(farmer.email)}>
                          <td className="px-4 py-3 font-medium">{farmer.name}</td>
                          <td className="px-4 py-3">{farmer.phone}</td>
                          <td className="px-4 py-3">{farmer.county}</td>
                          <td className="px-4 py-3">{premiumUsers[farmer.email] ? 'active' : 'inactive'}</td>
                          <td className="px-4 py-3">{farmer.joinDate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="rounded-2xl border border-soil-200 bg-sand-50 p-4">
                  {selectedFarmer ? (
                    <div className="space-y-3 text-sm">
                      <div>
                        <h3 className="font-poppins text-lg font-semibold text-soil-900">{selectedFarmer.name}</h3>
                        <p className="text-soil-700">{selectedFarmer.email}</p>
                      </div>
                      <p><span className="font-semibold">Listings:</span> {products.filter((product) => product.ownerEmail === selectedFarmer.email).length}</p>
                      <p><span className="font-semibold">Sales:</span> {formatKES(transactions.filter((tx) => tx.farmerEmail === selectedFarmer.email).reduce((sum, tx) => sum + (tx.amount || 0), 0))}</p>
                      <p><span className="font-semibold">Chat history:</span> {aiHistory.filter((entry) => entry.farmerEmail === selectedFarmer.email).length}</p>
                      <p><span className="font-semibold">Approval:</span> {selectedFarmer.status}</p>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setFarmers((prev) => prev.map((farmer) => farmer.email === selectedFarmer.email ? { ...farmer, status: 'approved' } : farmer))} className="rounded-xl bg-leaf-700 px-3 py-2 text-xs font-semibold text-white">Approve</button>
                        <button type="button" onClick={() => togglePremium(selectedFarmer.email)} className="rounded-xl bg-soil-900 px-3 py-2 text-xs font-semibold text-white">Toggle Premium</button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-soil-600">Click a farmer to view details.</p>
                  )}
                </div>
              </div>
            </section>
          ) : null}

          {activeSection === 'Products' ? (
            <section className="space-y-4 rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-poppins text-xl font-semibold text-soil-900">Products Management</h2>
                <div className="flex flex-wrap gap-2">
                  <select value={productFilterCounty} onChange={(event) => setProductFilterCounty(event.target.value)} className="rounded-xl border border-soil-300 px-3 py-2 text-sm">
                    {['All', ...new Set(products.map((product) => product.county))].map((county) => <option key={county}>{county}</option>)}
                  </select>
                  <select value={productFilterCategory} onChange={(event) => setProductFilterCategory(event.target.value)} className="rounded-xl border border-soil-300 px-3 py-2 text-sm">
                    {allCategories.map((category) => <option key={category}>{category}</option>)}
                  </select>
                  <select value={productFilterFeatured} onChange={(event) => setProductFilterFeatured(event.target.value)} className="rounded-xl border border-soil-300 px-3 py-2 text-sm">
                    <option>All</option>
                    <option value="featured">Featured</option>
                    <option value="not">Not featured</option>
                  </select>
                </div>
              </div>

              <form onSubmit={saveProduct} className="grid gap-3 rounded-2xl bg-soil-50 p-4 md:grid-cols-2">
                <select value={productForm.ownerEmail} onChange={(event) => setProductForm((prev) => ({ ...prev, ownerEmail: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm md:col-span-2">
                  <option value="">Select farmer owner</option>
                  {farmers.map((farmer) => <option key={farmer.email} value={farmer.email}>{farmer.name} ({farmer.county})</option>)}
                </select>
                <input value={productForm.name} onChange={(event) => setProductForm((prev) => ({ ...prev, name: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Product name" />
                <input value={productForm.category} onChange={(event) => setProductForm((prev) => ({ ...prev, category: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Category" />
                <input value={productForm.price} onChange={(event) => setProductForm((prev) => ({ ...prev, price: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Price" />
                <input value={productForm.quantity} onChange={(event) => setProductForm((prev) => ({ ...prev, quantity: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm" placeholder="Quantity" />
                <input value={productForm.photoUrl} onChange={(event) => setProductForm((prev) => ({ ...prev, photoUrl: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm md:col-span-2" placeholder="Photo URL" />
                <label className="rounded-xl border border-dashed border-soil-300 bg-white px-3 py-3 text-sm text-soil-700 md:col-span-2">
                  Upload product image
                  <input type="file" accept="image/*" onChange={handleProductImageChange} className="mt-2 block w-full text-sm" />
                </label>
                {productForm.photoUrl ? (
                  <div className="md:col-span-2">
                    <img src={productForm.photoUrl} alt="Product preview" className="h-36 w-full rounded-2xl object-cover" />
                  </div>
                ) : null}
                <input value={productForm.location} onChange={(event) => setProductForm((prev) => ({ ...prev, location: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm md:col-span-2" placeholder="Location" />
                <textarea value={productForm.description} onChange={(event) => setProductForm((prev) => ({ ...prev, description: event.target.value }))} className="rounded-xl border border-soil-300 px-3 py-2 text-sm md:col-span-2" rows={3} placeholder="Description" />
                <button type="submit" className="rounded-xl bg-leaf-700 px-4 py-2 text-sm font-semibold text-white md:col-span-2">Add Product</button>
              </form>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <article key={product.id} className="rounded-2xl border border-soil-200 bg-sand-50 p-4 shadow-sm">
                    {product.photoUrl ? <img src={product.photoUrl} alt={product.name} className="mb-3 h-36 w-full rounded-xl object-cover" /> : null}
                    <p className="font-poppins text-lg font-semibold text-soil-900">{product.name}</p>
                    <p className="text-sm text-soil-700">{product.ownerEmail} · {product.county}</p>
                    <p className="mt-1 text-sm text-soil-700">{formatKES(product.price)} · {product.quantity || product.stock}</p>
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={() => setProducts((prev) => prev.filter((item) => item.id !== product.id))} className="rounded-xl bg-red-100 px-3 py-2 text-xs font-semibold text-red-700">Delete</button>
                      <button type="button" onClick={() => setProducts((prev) => prev.map((item) => item.id === product.id ? { ...item, featured: !item.featured } : item))} className="rounded-xl bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-700">Toggle Featured</button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {activeSection === 'Transactions' ? (
            <section className="space-y-4 rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
              <h2 className="font-poppins text-xl font-semibold text-soil-900">Transactions Log</h2>
              <div className="flex flex-wrap gap-2">
                <select value={transactionTypeFilter} onChange={(event) => setTransactionTypeFilter(event.target.value)} className="rounded-xl border border-soil-300 px-3 py-2 text-sm">
                  <option>All</option>
                  <option value="premium">premium</option>
                  <option value="commission">commission</option>
                </select>
                <select value={transactionFarmerFilter} onChange={(event) => setTransactionFarmerFilter(event.target.value)} className="rounded-xl border border-soil-300 px-3 py-2 text-sm">
                  <option>All</option>
                  {farmers.map((farmer) => <option key={farmer.email} value={farmer.email}>{farmer.name}</option>)}
                </select>
                <input type="date" value={transactionDateFilter} onChange={(event) => setTransactionDateFilter(event.target.value)} className="rounded-xl border border-soil-300 px-3 py-2 text-sm" />
              </div>

              <div className="space-y-2">
                {filteredTransactions.map((tx) => (
                  <article key={tx.id} className="rounded-2xl border border-soil-200 bg-sand-50 p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-soil-900">{tx.title}</p>
                        <p className="text-soil-700">Farmer: {tx.farmerEmail || tx.userEmail || 'guest'}</p>
                      </div>
                      <div className="flex gap-2">
                        <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-soil-700">{tx.purpose || tx.kind}</span>
                        <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-soil-700">{tx.status}</span>
                      </div>
                    </div>
                    <p className="mt-1 text-soil-700">{formatKES(tx.amount || 0)} · {tx.createdAt?.slice(0, 10)} · {tx.transactionCode}</p>
                    <button type="button" onClick={() => verifyTransaction(tx.id)} className="mt-2 rounded-xl bg-leaf-700 px-3 py-2 text-xs font-semibold text-white">Mark Verified</button>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {activeSection === 'AI Queries' ? (
            <section className="rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
              <h2 className="font-poppins text-xl font-semibold text-soil-900">AI Queries & Feedback</h2>
              <div className="mt-4 space-y-3">
                {recentAi.map((entry) => (
                  <article key={entry.id} className="rounded-2xl border border-soil-200 bg-sand-50 p-4 text-sm">
                    <p className="text-xs uppercase tracking-wide text-soil-500">{entry.createdAt?.slice(0, 10)} · {entry.farmerEmail}</p>
                    <p className="mt-1 font-semibold text-soil-900">{entry.prompt}</p>
                    <p className="mt-1 text-soil-700">{entry.response}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-soil-700">Rating: {entry.rating || 'none'}</span>
                      <button type="button" onClick={() => incorporateFeedback(entry)} className="rounded-xl bg-soil-900 px-3 py-2 text-xs font-semibold text-white">Incorporate Feedback</button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {activeSection === 'Reports' ? (
            <section className="space-y-6 rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
              <h2 className="font-poppins text-xl font-semibold text-soil-900">Reports</h2>

              <ReportCard title="Monthly Revenue Trend" items={monthlyRevenue} valueKey="amount" colorClass="bg-leaf-700" />
              <ReportCard title="Top Selling Products" items={topProducts} valueKey="count" colorClass="bg-soil-900" />
              <ReportCard title="User Growth" items={userGrowth} valueKey="count" colorClass="bg-amber-500" />
            </section>
          ) : null}

          {activeSection === 'Settings' ? (
            <section className="space-y-4 rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
              <h2 className="font-poppins text-xl font-semibold text-soil-900">System Settings</h2>
              <div className="grid gap-3 md:grid-cols-3">
                <label className="text-sm text-soil-700">
                  M-Pesa number
                  <input value={systemSettings.mpesaNumber} onChange={(event) => setSystemSettings((prev) => ({ ...prev, mpesaNumber: event.target.value }))} className="mt-1 w-full rounded-xl border border-soil-300 px-3 py-2 text-sm" />
                </label>
                <label className="text-sm text-soil-700">
                  Premium price / month
                  <input type="number" value={systemSettings.premiumPrice} onChange={(event) => setSystemSettings((prev) => ({ ...prev, premiumPrice: Number(event.target.value) }))} className="mt-1 w-full rounded-xl border border-soil-300 px-3 py-2 text-sm" />
                </label>
                <label className="text-sm text-soil-700">
                  Featured listing price
                  <input type="number" value={systemSettings.featuredPrice} onChange={(event) => setSystemSettings((prev) => ({ ...prev, featuredPrice: Number(event.target.value) }))} className="mt-1 w-full rounded-xl border border-soil-300 px-3 py-2 text-sm" />
                </label>
              </div>
              <div className="rounded-2xl bg-soil-50 p-3 text-sm text-soil-700">
                Current AI model: {aiSettings.activeModel}
              </div>
            </section>
          ) : null}

          {activeSection === 'Ads' ? (
            <section className="space-y-4 rounded-3xl border border-soil-200 bg-white p-4 shadow-sm">
              <h2 className="font-poppins text-xl font-semibold text-soil-900">Ads Space</h2>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {ads.map((ad) => (
                  <article key={ad.id} className="rounded-2xl border border-soil-200 bg-sand-50 p-4 text-sm">
                    <p className="font-semibold text-soil-900">{ad.title}</p>
                    <p className="text-soil-700">{ad.placement}</p>
                    <p className="mt-1 text-soil-700">{ad.active ? 'Active' : 'Inactive'}</p>
                    <button
                      type="button"
                      onClick={() => setAds((prev) => prev.map((item) => (item.id === ad.id ? { ...item, active: !item.active } : item)))}
                      className="mt-2 rounded-xl bg-soil-900 px-3 py-2 text-xs font-semibold text-white"
                    >
                      Toggle Status
                    </button>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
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

function ReportCard({ title, items, valueKey, colorClass }) {
  const max = Math.max(...items.map((item) => item[valueKey] || item.count || 1), 1)

  return (
    <div>
      <h3 className="font-poppins text-lg font-semibold text-soil-900">{title}</h3>
      <div className="mt-3 space-y-3">
        {items.length === 0 ? (
          <p className="text-sm text-soil-600">No data available.</p>
        ) : (
          items.map((item) => (
            <div key={item.title || item.month} className="flex items-center gap-3 text-sm">
              <span className="w-32 shrink-0 text-soil-700">{item.title || item.month}</span>
              <div className="h-3 flex-1 rounded-full bg-soil-100">
                <div className={`h-3 rounded-full ${colorClass}`} style={{ width: `${((item[valueKey] || item.count || 1) / max) * 100}%` }} />
              </div>
              <span className="w-16 text-right font-semibold text-soil-900">{item[valueKey] || item.count}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
