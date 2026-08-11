import { Menu, Bell, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function TopBar() {
  const { user, setSidebarOpen } = useApp();
  return (
    <header className="bg-white border-b border-earth-200 px-4 py-3 flex items-center justify-between shadow-sm">
      <button onClick={() => setSidebarOpen(o => !o)} className="md:hidden text-earth-600 hover:text-earth-800">
        <Menu size={22} />
      </button>
      <div className="flex-1 md:flex-none">
        <h1 className="text-earth-700 font-bold text-sm md:text-base hidden md:block">
          🌱 Kenya Agro AI – Smart Farming Assistant
        </h1>
      </div>
      <div className="flex items-center gap-3">
        <Bell size={18} className="text-earth-500" />
        <div className="w-8 h-8 rounded-full bg-green-agro flex items-center justify-center text-white text-sm font-bold">
          {user?.name?.[0]?.toUpperCase() || 'F'}
        </div>
      </div>
    </header>
  );
}
