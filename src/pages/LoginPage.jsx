import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Leaf } from 'lucide-react';

const KENYAN_LOCATIONS = ['Nairobi', 'Nakuru', 'Eldoret', 'Kisumu', 'Mombasa', 'Meru', 'Nyeri', 'Thika', 'Kitale', 'Kakamega'];
const CROPS = ['Maize', 'Beans', 'Wheat', 'Rice', 'Tea', 'Coffee', 'Tomatoes', 'Kales', 'Potatoes', 'Sorghum'];

export default function LoginPage() {
  const { login } = useApp();
  const [form, setForm] = useState({ name: '', phone: '', location: 'Nakuru', crops: [] });
  const [isRegister, setIsRegister] = useState(false);

  const toggleCrop = (c) => {
    setForm(f => ({
      ...f,
      crops: f.crops.includes(c) ? f.crops.filter(x => x !== c) : [...f.crops, c],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) return;
    login({ ...form, joinedAt: new Date().toISOString() });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-agro via-earth-600 to-earth-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-pale mb-3">
            <Leaf className="text-green-agro w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-earth-800">Kenya Agro AI</h1>
          <p className="text-earth-500 text-sm mt-1">Smart Farming for Every Kenyan Farmer</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-earth-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              placeholder="e.g. John Kamau"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full border border-earth-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-agro"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-earth-700 mb-1">Phone Number</label>
            <input
              type="tel"
              required
              placeholder="+254 7XX XXX XXX"
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              className="w-full border border-earth-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-agro"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-earth-700 mb-1">Location</label>
            <select
              value={form.location}
              onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
              className="w-full border border-earth-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-agro"
            >
              {KENYAN_LOCATIONS.map(l => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-earth-700 mb-2">Select Your Crops</label>
            <div className="flex flex-wrap gap-2">
              {CROPS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCrop(c)}
                  className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                    form.crops.includes(c)
                      ? 'bg-green-agro text-white border-green-agro'
                      : 'border-earth-300 text-earth-600 hover:border-green-agro'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-green-agro hover:bg-green-light text-white font-semibold py-3 rounded-xl transition-colors pulse-glow"
          >
            🌱 Enter Smart Farm
          </button>
        </form>

        <p className="text-center text-xs text-earth-400 mt-4">
          Your data is stored locally. No account required.
        </p>
      </div>
    </div>
  );
}
