import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Home, MessageSquare, Camera, CalendarDays, TrendingUp,
  RotateCcw, MessageCircle, LayoutDashboard, X, Leaf
} from 'lucide-react';

const nav = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/daily-plan', label: 'Daily Farm Plan', icon: CalendarDays },
  { to: '/chat', label: 'AI Chat', icon: MessageSquare },
  { to: '/vision', label: 'Vision Scanner', icon: Camera },
  { to: '/profit', label: 'Profit Tracker', icon: TrendingUp },
  { to: '/rotation', label: 'Crop Rotation', icon: RotateCcw },
  { to: '/whatsapp', label: 'WhatsApp AI', icon: MessageCircle },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
];

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen, user, logout } = useApp();
  return (
    <>
      <aside className={`
        fixed md:static inset-y-0 left-0 z-30
        w-64 bg-gradient-to-b from-green-agro to-earth-700
        flex flex-col transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="flex items-center justify-between p-4 border-b border-white/20">
          <div className="flex items-center gap-2">
            <Leaf className="text-green-pale w-7 h-7" />
            <span className="text-white font-bold text-lg">Kenya Agro AI</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-white/70 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {user && (
          <div className="px-4 py-3 border-b border-white/20">
            <p className="text-white font-medium text-sm">{user.name}</p>
            <p className="text-green-pale/70 text-xs">{user.location} · {user.crops?.join(', ')}</p>
          </div>
        )}

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-white/20 text-white font-semibold'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/20">
          <button
            onClick={logout}
            className="w-full text-sm text-white/60 hover:text-white py-2 text-left px-3 rounded-lg hover:bg-white/10 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
