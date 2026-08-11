import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AlertTriangle, Lightbulb, RefreshCw, Bug } from 'lucide-react';
import tipsData from '../data/dailyTips.json';

export default function HomePage() {
  const { user } = useApp();
  const [tip, setTip] = useState('');
  const [pestAlert, setPestAlert] = useState(null);
  const [tipIndex, setTipIndex] = useState(() => {
    const dayOfYear = Math.floor(Date.now() / 86400000);
    return dayOfYear % tipsData.tips.length;
  });

  useEffect(() => {
    setTip(tipsData.tips[tipIndex]);
    const alert = tipsData.pestAlerts.find(a =>
      a.region.toLowerCase().includes(user?.location?.toLowerCase()) ||
      user?.location?.toLowerCase().includes(a.region.split(' ')[0].toLowerCase())
    ) || tipsData.pestAlerts[tipIndex % tipsData.pestAlerts.length];
    setPestAlert(alert);
  }, [tipIndex, user]);

  const refreshTip = () => {
    setTipIndex(i => (i + 1) % tipsData.tips.length);
  };

  const cards = [
    { to: '/daily-plan', emoji: '📋', label: 'Daily Farm Plan', desc: 'Your AI-generated action list for today', color: 'from-green-agro to-green-light' },
    { to: '/chat', emoji: '💬', label: 'AI Chat', desc: 'Ask anything about farming in Swahili or English', color: 'from-earth-500 to-earth-400' },
    { to: '/vision', emoji: '📷', label: 'Vision Scanner', desc: 'Diagnose crop diseases from photos', color: 'from-sky-agro to-blue-400' },
    { to: '/profit', emoji: '💰', label: 'Profit Tracker', desc: 'Log expenses & sales, get AI analysis', color: 'from-yellow-600 to-yellow-400' },
    { to: '/rotation', emoji: '🔄', label: 'Crop Rotation', desc: 'Optimize your crop sequence with AI', color: 'from-purple-600 to-purple-400' },
    { to: '/whatsapp', emoji: '📱', label: 'WhatsApp AI', desc: 'Chat via WhatsApp and view history', color: 'from-green-600 to-green-400' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-green-agro to-earth-600 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold">Habari, {user?.name?.split(' ')[0]}! 👋</h2>
        <p className="text-white/80 mt-1 text-sm">
          {user?.location} · Growing: {user?.crops?.join(', ') || 'Mixed crops'}
        </p>
        <p className="text-white/60 text-xs mt-2">{new Date().toLocaleDateString('en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Pest Alert Banner – Feature 4 */}
      {pestAlert && (
        <div className={`rounded-xl p-4 border flex items-start gap-3 ${
          pestAlert.risk === 'high' ? 'bg-red-50 border-red-300' : 'bg-yellow-50 border-yellow-300'
        }`}>
          <Bug size={22} className={pestAlert.risk === 'high' ? 'text-red-500 shrink-0 mt-0.5' : 'text-yellow-600 shrink-0 mt-0.5'} />
          <div className="flex-1">
            <p className="font-semibold text-sm text-earth-800">
              ⚠️ Based on current weather, higher risk of <span className="text-red-600">{pestAlert.pest}</span> in {pestAlert.region} within 2 weeks
            </p>
            <p className="text-xs text-earth-600 mt-1">{pestAlert.measures}</p>
          </div>
          <Link to="/chat" className="shrink-0 text-xs bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded-full transition-colors">
            Get Help
          </Link>
        </div>
      )}

      {/* Daily Briefing – Feature 9 */}
      <div className="bg-white rounded-xl border border-earth-200 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Lightbulb size={18} className="text-yellow-500" />
            <span className="font-semibold text-earth-700 text-sm">Today's Farming Tip – Gemini Recommends</span>
          </div>
          <button onClick={refreshTip} className="text-earth-400 hover:text-earth-600 transition-colors">
            <RefreshCw size={16} />
          </button>
        </div>
        <p className="text-earth-600 text-sm leading-relaxed">{tip}</p>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {cards.map(({ to, emoji, label, desc, color }) => (
          <Link
            key={to}
            to={to}
            className="bg-white rounded-xl border border-earth-200 p-4 hover:shadow-md transition-shadow group"
          >
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center text-lg mb-3 group-hover:scale-110 transition-transform`}>
              {emoji}
            </div>
            <p className="font-semibold text-earth-800 text-sm">{label}</p>
            <p className="text-earth-500 text-xs mt-0.5 leading-tight">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
