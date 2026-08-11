import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'

const links = [
  { to: '/', label: 'Home' },
  { to: '/chat', label: 'AI Chat' },
  { to: '/disease', label: 'Disease Detection' },
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/farmer', label: 'Farmer Dashboard' },
  { to: '/buyer', label: 'Buyer Dashboard' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/admin', label: 'Admin' },
]

export function Navbar({ authSession, onLoginSelect, onLogout }) {
  const [openMenu, setOpenMenu] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-soil-200 bg-sand-50/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 md:px-6">
        <Link to="/" className="min-w-0">
          <p className="font-poppins text-lg font-semibold text-soil-900">Kenya Agro AI</p>
          <p className="text-xs text-soil-600">Smart Farming for Every County</p>
        </Link>

        <nav className="hidden gap-2 xl:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-soil-900 text-white' : 'text-soil-700 hover:bg-soil-200'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-soil-200 bg-white text-soil-800 shadow-sm"
            aria-label="Open account menu"
          >
            <span className="text-lg">👤</span>
          </button>

          {openMenu ? (
            <div className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-2xl border border-soil-200 bg-white shadow-xl">
              <div className="border-b border-soil-100 px-4 py-3">
                <p className="text-sm font-semibold text-soil-900">Account</p>
                <p className="text-xs text-soil-600">
                  {authSession?.role ? `Logged in as ${authSession.role}` : 'Not logged in'}
                </p>
              </div>

              <div className="space-y-1 p-2 text-sm">
                {!authSession ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onLoginSelect('farmer')
                        setOpenMenu(false)
                      }}
                      className="block w-full rounded-xl px-3 py-2 text-left text-soil-700 hover:bg-soil-100"
                    >
                      Farmer Login
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onLoginSelect('admin')
                        setOpenMenu(false)
                      }}
                      className="block w-full rounded-xl px-3 py-2 text-left text-soil-700 hover:bg-soil-100"
                    >
                      Admin Login
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to={authSession.role === 'admin' ? '/admin' : '/farmer'}
                      onClick={() => setOpenMenu(false)}
                      className="block rounded-xl px-3 py-2 text-soil-700 hover:bg-soil-100"
                    >
                      {authSession.role === 'admin' ? 'Admin Dashboard' : 'My Dashboard'}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        onLogout()
                        setOpenMenu(false)
                      }}
                      className="block w-full rounded-xl px-3 py-2 text-left text-soil-700 hover:bg-soil-100"
                    >
                      Logout
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-4 pb-3 xl:hidden">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                isActive ? 'bg-soil-900 text-white' : 'bg-soil-100 text-soil-700'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
