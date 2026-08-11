import { useState } from 'react';
import { generateText } from '../services/gemini';
import { RotateCcw, Loader2, Sprout } from 'lucide-react';
import { useApp } from '../context/AppContext';

const CROPS = ['Maize', 'Beans', 'Wheat', 'Rice', 'Tea', 'Coffee', 'Tomatoes', 'Kales', 'Potatoes', 'Sorghum', 'Sunflower', 'Groundnuts', 'Soybeans', 'Sweet Potatoes', 'Cassava'];

export default function CropRotationPage() {
  const { user, getSystemPromptSuffix } = useApp();
  const [lastCrop, setLastCrop] = useState('');
  const [landSize, setLandSize] = useState('');
  const [soilType, setSoilType] = useState('loam');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const optimize = async (e) => {
    e.preventDefault();
    if (!lastCrop) return;
    setLoading(true);
    const prompt = `You are an expert agronomist for Kenyan farmers.
A farmer in ${user?.location || 'Kenya'} just harvested ${lastCrop} from ${landSize || 'their'} acres of ${soilType} soil.

Suggest:
1. The best 3 crops to plant next (with reasons why they suit the rotation)
2. Optimal planting dates for ${user?.location || 'Kenya'} climate
3. Soil preparation tips between crops
4. Expected yield improvement from the rotation

Keep advice specific to Kenyan conditions, varieties, and market prices.${getSystemPromptSuffix()}`;
    const text = await generateText(prompt);
    setResult(text);
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-earth-800 flex items-center gap-2">
          <RotateCcw className="text-purple-600" size={22} />
          Crop Rotation Optimizer
        </h2>
        <p className="text-earth-500 text-sm mt-0.5">Get AI-powered crop rotation advice tailored for your farm</p>
      </div>

      <form onSubmit={optimize} className="bg-white rounded-xl border border-earth-200 p-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-earth-700 mb-2">Last Crop Grown</label>
          <div className="flex flex-wrap gap-2">
            {CROPS.map(c => (
              <button key={c} type="button" onClick={() => setLastCrop(c)}
                className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                  lastCrop === c ? 'bg-purple-600 text-white border-purple-600' : 'border-earth-300 text-earth-600 hover:border-purple-400'
                }`}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-earth-700 mb-1">Land Size (acres)</label>
            <input type="number" placeholder="e.g. 2" value={landSize}
              onChange={e => setLandSize(e.target.value)}
              className="w-full border border-earth-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-earth-700 mb-1">Soil Type</label>
            <select value={soilType} onChange={e => setSoilType(e.target.value)}
              className="w-full border border-earth-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400">
              <option value="loam">Loam</option>
              <option value="clay">Clay</option>
              <option value="sandy">Sandy</option>
              <option value="black cotton">Black Cotton</option>
              <option value="volcanic">Volcanic</option>
            </select>
          </div>
        </div>
        <button type="submit" disabled={!lastCrop || loading}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl text-sm font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
          {loading ? <><Loader2 size={16} className="animate-spin" /> Optimizing…</> : <><Sprout size={16} /> Get Rotation Plan</>}
        </button>
      </form>

      {result && (
        <div className="bg-white rounded-xl border border-purple-200 p-5">
          <h3 className="font-bold text-earth-800 mb-3 flex items-center gap-2">
            <Sprout size={16} className="text-purple-600" /> Rotation Plan for {lastCrop}
          </h3>
          <div className="text-sm text-earth-600 space-y-1 leading-relaxed">
            {result.split('\n').filter(l => l.trim()).map((l, i) => {
              const isBold = l.includes('**');
              const text = l.replace(/\*\*/g, '');
              return <p key={i} className={isBold ? 'font-semibold text-earth-800 mt-2' : ''}>{text}</p>;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
