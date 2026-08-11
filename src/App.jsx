import { useState } from 'react'
import { Route, Routes, useNavigate } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { PaymentModal } from './components/PaymentModal'
import { ToastStack } from './components/ToastStack'
import { WhatsAppFloat } from './components/WhatsAppFloat'
import { defaultSystemSettings, sampleAiHistory, sampleBuyers, sampleFarmers, sampleTransactions } from './data/demoData'
import { defaultAds } from './data/ads'
import { defaultAiSettings } from './data/aiModels'
import { initialProducts } from './data/products'
import { storageKeys } from './data/storageKeys'
import { useLocalStorage } from './hooks/useLocalStorage'
import { AdminPage } from './pages/AdminPage'
import { BuyerDashboardPage } from './pages/BuyerDashboardPage'
import { ChatPage } from './pages/ChatPage'
import { DiseasePage } from './pages/DiseasePage'
import { FarmerDashboardPage } from './pages/FarmerDashboardPage'
import { HomePage } from './pages/HomePage'
import { MarketplacePage } from './pages/MarketplacePage'
import { PricingPage } from './pages/PricingPage'
import { formatKES, nowIso } from './services/formatters'

function App() {
  const navigate = useNavigate()
  const [products, setProducts] = useLocalStorage(storageKeys.products, initialProducts)
  const [transactions, setTransactions] = useLocalStorage(storageKeys.transactions, sampleTransactions)
  const [premiumUsers, setPremiumUsers] = useLocalStorage(
    storageKeys.premiumUsers,
    Object.fromEntries(sampleFarmers.map((farmer) => [farmer.email, farmer.premiumStatus === 'active'])),
  )
  const [farmers, setFarmers] = useLocalStorage(storageKeys.farmers, sampleFarmers)
  const [buyers, setBuyers] = useLocalStorage(storageKeys.buyers, sampleBuyers)
  const [aiHistory, setAiHistory] = useLocalStorage(storageKeys.aiHistory, sampleAiHistory)
  const [chatCache, setChatCache] = useLocalStorage(storageKeys.chatCache, {})
  const [aiSettings, setAiSettings] = useLocalStorage(storageKeys.aiSettings, defaultAiSettings)
  const [ads, setAds] = useLocalStorage(storageKeys.ads, defaultAds)
  const [systemSettings, setSystemSettings] = useLocalStorage(storageKeys.systemSettings, defaultSystemSettings)
  const [authSession, setAuthSession] = useLocalStorage(storageKeys.authSession, null)
  const [toasts, setToasts] = useState([])
  const [paymentContext, setPaymentContext] = useState(null)

  const addToast = (message) => {
    const id = crypto.randomUUID()
    setToasts((prev) => [...prev, { id, message }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id))
    }, 2800)
  }

  const openProductPayment = (product) => {
    setPaymentContext({
      title: `${product.name} (${product.county})`,
      amount: Number(product.price),
      priceLabel: `${formatKES(product.price)} / ${product.unit}`,
      kind: 'marketplace',
      purpose: 'commission',
      sellerEmail: product.ownerEmail,
      farmerEmail: product.ownerEmail,
    })
  }

  const openPlanPayment = (plan, userEmail = 'guest', userRole = 'guest') => {
    const amount = Number(String(plan.price).replace(/[^0-9]/g, ''))
    setPaymentContext({
      title: plan.name,
      amount,
      priceLabel: `${plan.price} / ${plan.interval}`,
      kind: 'plan',
      purpose: plan.id === 'premium' ? 'premium' : 'commission',
      planId: plan.id,
      userEmail,
      userRole,
    })
  }

  const requestFarmerPremium = (plan, farmer) => {
    if (!plan || !farmer) {
      return
    }
    openPlanPayment(plan, farmer.email, 'farmer')
  }

  const confirmPayment = (transactionCode) => {
    if (!paymentContext) {
      return
    }

    const newTransaction = {
      id: crypto.randomUUID(),
      title: paymentContext.title,
      amount: paymentContext.amount,
      kind: paymentContext.kind,
      purpose: paymentContext.purpose || 'commission',
      planId: paymentContext.planId || null,
      transactionCode,
      status: 'pending_manual_verification',
      userEmail: paymentContext.userEmail || 'guest',
      userRole: paymentContext.userRole || 'guest',
      sellerEmail: paymentContext.sellerEmail || paymentContext.userEmail || 'guest',
      farmerEmail: paymentContext.farmerEmail || paymentContext.userEmail || 'guest',
      createdAt: nowIso(),
    }

    setTransactions((prev) => [newTransaction, ...prev])
    addToast('Payment submitted successfully. Await manual confirmation.')
  }

  const handleLoginSelect = (role) => {
    navigate(role === 'admin' ? '/admin' : '/farmer')
  }

  const handleLogout = () => {
    setAuthSession(null)
    addToast('Logged out successfully.')
    navigate('/')
  }

  const handleFarmerLogin = (session) => {
    if (!session) {
      setAuthSession(null)
      navigate('/')
      return
    }

    setAuthSession(session)
    navigate('/farmer')
  }

  const handleBuyerLogin = (session) => {
    if (!session) {
      setAuthSession(null)
      navigate('/')
      return
    }

    setAuthSession(session)
    navigate('/buyer')
  }

  return (
    <div className="min-h-screen bg-app-pattern text-soil-900">
      <Navbar authSession={authSession} onLoginSelect={handleLoginSelect} onLogout={handleLogout} />

      <main className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <Routes>
          <Route path="/" element={<HomePage ads={ads} />} />
          <Route
            path="/farmer"
            element={
              <FarmerDashboardPage
                farmers={farmers}
                setFarmers={setFarmers}
                products={products}
                setProducts={setProducts}
                transactions={transactions}
                premiumUsers={premiumUsers}
                onRequestPremium={requestFarmerPremium}
                aiHistory={aiHistory}
                setAiHistory={setAiHistory}
                systemSettings={systemSettings}
                authSession={authSession}
                setAuthSession={handleFarmerLogin}
                onToast={addToast}
              />
            }
          />
          <Route
            path="/buyer"
            element={
              <BuyerDashboardPage
                buyers={buyers}
                setBuyers={setBuyers}
                products={products}
                transactions={transactions}
                authSession={authSession}
                setAuthSession={handleBuyerLogin}
                onToast={addToast}
              />
            }
          />
          <Route
            path="/chat"
            element={
              <ChatPage
                chatCache={chatCache}
                setChatCache={setChatCache}
                aiHistory={aiHistory}
                setAiHistory={setAiHistory}
                authSession={authSession}
                aiSettings={aiSettings}
                ads={ads}
                onToast={addToast}
              />
            }
          />
          <Route path="/disease" element={<DiseasePage aiSettings={aiSettings} onToast={addToast} />} />
          <Route
            path="/marketplace"
            element={<MarketplacePage ads={ads} products={products} onPayNow={openProductPayment} />}
          />
          <Route path="/pricing" element={<PricingPage systemSettings={systemSettings} onPayPlan={openPlanPayment} />} />
          <Route
            path="/admin"
            element={
              <AdminPage
                products={products}
                setProducts={setProducts}
                transactions={transactions}
                setTransactions={setTransactions}
                premiumUsers={premiumUsers}
                setPremiumUsers={setPremiumUsers}
                farmers={farmers}
                setFarmers={setFarmers}
                buyers={buyers}
                setBuyers={setBuyers}
                aiHistory={aiHistory}
                setAiHistory={setAiHistory}
                aiSettings={aiSettings}
                setAiSettings={setAiSettings}
                ads={ads}
                setAds={setAds}
                systemSettings={systemSettings}
                setSystemSettings={setSystemSettings}
                authSession={authSession}
                setAuthSession={setAuthSession}
                onToast={addToast}
              />
            }
          />
        </Routes>
      </main>

      <footer className="border-t border-soil-200 bg-white/80 py-4 text-center text-sm text-soil-700">
        Kenya Agro AI - Serving all 47 counties in Kenya.
      </footer>

      <PaymentModal
        open={Boolean(paymentContext)}
        context={paymentContext}
        number={systemSettings.mpesaNumber}
        onClose={() => setPaymentContext(null)}
        onConfirm={confirmPayment}
      />
      <ToastStack toasts={toasts} />
      <WhatsAppFloat />
    </div>
  )
}

export default App
