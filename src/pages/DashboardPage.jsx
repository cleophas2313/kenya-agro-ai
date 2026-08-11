import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { LayoutDashboard, MessageSquare, Camera, TrendingUp, ThumbsDown, MessageCircle } from 'lucide-react';

export default function DashboardPage() {
  const { user, chatHistory, finances, whatsappConvos, badQA } = useApp();

  const totalIncome = finances.filter(f => f.type === 'income').reduce((s, f) => s + Number(f.amount), 0);
  const totalExpense = finances.filter(f => f.type === 'expense').reduce((s, f) => s + Number(f.amount), 0);
  const profit = totalIncome - totalExpense;

  const stats = [
    { icon: MessageSquare, label: 'AI Chat Messages', value: chatHistory.length, color: 'text-green-agro', link: '/chat' },
    { icon: TrendingUp, label: 'Finance Entries', value: finances.length, color: 'text-yellow-600', link: '/profit' },
    { icon: MessageCircle, label: 'WhatsApp Messages', value: whatsappConvos.length, color: 'text-green-500', link: '/whatsapp' },
    { icon: ThumbsDown, label: 'Feedback Corrections', value: badQA.length, color: 'text-red-500', link: '/chat' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-earth-800 flex items-center gap-2">
          <LayoutDashboard className="text-earth-600" size={22} />
          Farmer Dashboard
        </h2>
        <p className="text-earth-500 text-sm mt-0.5">Overview of your farm activities</p>
      </div>

      {/* Profile Card */}
      <div className="bg-gradient-to-r from-green-agro to-earth-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-3xl">🧑‍🌾</div>
          <div>
            <h3 className="text-xl font-bold">{user?.name}</h3>
            <p className="text-white/80 text-sm">{user?.phone}</p>
            <p className="text-white/60 text-xs">{user?.location} · Joined {new Date(user?.joinedAt).toLocaleDateString('en-KE')}</p>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-white/20">
          <p className="text-white/70 text-xs mb-1">Your Crops</p>
          <div className="flex flex-wrap gap-2">
            {user?.crops?.map(c => (
              <span key={c} className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">{c}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map(({ icon: Icon, label, value, color, link }) => (
          <Link key={label} to={link} className="bg-white rounded-xl border border-earth-200 p-4 hover:shadow-md transition-shadow">
            <Icon size={20} className={`${color} mb-2`} />
            <p className="text-2xl font-bold text-earth-800">{value}</p>
            <p className="text-earth-500 text-xs mt-0.5">{label}</p>
          </Link>
        ))}
      </div>

      {/* Finance Summary */}
      <div className="bg-white rounded-xl border border-earth-200 p-5">
        <h3 className="font-bold text-earth-800 mb-3 flex items-center gap-2">
          <TrendingUp size={16} className="text-yellow-600" /> Farm Financial Summary
        </h3>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-xs text-earth-500">Total Income</p>
            <p className="font-bold text-green-600">KES {totalIncome.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs text-earth-500">Total Expenses</p>
            <p className="font-bold text-red-500">KES {totalExpense.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs text-earth-500">{profit >= 0 ? 'Net Profit' : 'Net Loss'}</p>
            <p className={`font-bold ${profit >= 0 ? 'text-green-700' : 'text-red-600'}`}>KES {Math.abs(profit).toLocaleString()}</p>
          </div>
        </div>
        <Link to="/profit" className="mt-3 block text-center text-xs text-green-agro hover:underline">
          View detailed tracker →
        </Link>
      </div>

      {/* Feedback Learning Status – Feature 10 */}
      {badQA.length > 0 && (
        <div className="bg-earth-50 rounded-xl border border-earth-200 p-4">
          <h3 className="font-semibold text-earth-700 text-sm mb-2">🤖 AI Learning Status</h3>
          <p className="text-earth-600 text-sm">
            The AI has learned from <strong>{badQA.length}</strong> feedback correction{badQA.length !== 1 ? 's' : ''}.
            The last 5 poor responses are automatically excluded from future answers.
          </p>
          <div className="mt-2 space-y-1">
            {badQA.slice(-3).map((qa, i) => (
              <div key={i} className="text-xs text-earth-500 bg-white rounded px-3 py-1.5 border border-earth-200 truncate">
                📝 "{qa.q.substring(0, 60)}{qa.q.length > 60 ? '…' : ''}"
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
