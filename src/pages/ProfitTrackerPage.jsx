import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { generateText } from '../services/gemini';
import { TrendingUp, Plus, Trash2, BarChart3, Loader2 } from 'lucide-react';

export default function ProfitTrackerPage() {
  const { finances, addFinance, removeFinance, getSystemPromptSuffix } = useApp();
  const [form, setForm] = useState({ type: 'expense', category: '', amount: '', description: '' });
  const [analysis, setAnalysis] = useState('');
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  const totalIncome = finances.filter(f => f.type === 'income').reduce((s, f) => s + Number(f.amount), 0);
  const totalExpense = finances.filter(f => f.type === 'expense').reduce((s, f) => s + Number(f.amount), 0);
  const profit = totalIncome - totalExpense;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.amount || !form.description) return;
    addFinance(form);
    setForm({ type: 'expense', category: '', amount: '', description: '' });
  };

  const analyze = async () => {
    if (!finances.length) return;
    setLoadingAnalysis(true);
    const summary = finances.map(f => `${f.type}: ${f.description} - KES ${f.amount}`).join('\n');
    const prompt = `As a farm financial advisor for a Kenyan farmer, analyse these farm finances:
${summary}

Total Income: KES ${totalIncome}
Total Expenses: KES ${totalExpense}
Net Profit/Loss: KES ${profit}

Provide:
1. Monthly profit summary
2. Top 3 tips to reduce costs and increase profit
3. Any red flags you notice
Keep advice practical and specific to Kenyan farming context.${getSystemPromptSuffix()}`;
    const text = await generateText(prompt);
    setAnalysis(text);
    setLoadingAnalysis(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-earth-800 flex items-center gap-2">
          <TrendingUp className="text-yellow-600" size={22} />
          Profit/Loss Tracker
        </h2>
        <p className="text-earth-500 text-sm mt-0.5">Track farm income and expenses, get AI financial advice</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Income', value: totalIncome, color: 'text-green-600', bg: 'bg-green-50 border-green-200' },
          { label: 'Expenses', value: totalExpense, color: 'text-red-500', bg: 'bg-red-50 border-red-200' },
          { label: profit >= 0 ? 'Profit' : 'Loss', value: Math.abs(profit), color: profit >= 0 ? 'text-green-700' : 'text-red-600', bg: profit >= 0 ? 'bg-green-pale border-green-300' : 'bg-red-50 border-red-300' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`rounded-xl border p-3 text-center ${bg}`}>
            <p className="text-xs text-earth-500 mb-1">{label}</p>
            <p className={`font-bold text-sm ${color}`}>KES {value.toLocaleString()}</p>
          </div>
        ))}
      </div>

      {/* Add Entry */}
      <form onSubmit={handleAdd} className="bg-white rounded-xl border border-earth-200 p-4 space-y-3">
        <h3 className="font-semibold text-earth-700 text-sm flex items-center gap-2"><Plus size={16} /> Add Entry</h3>
        <div className="grid grid-cols-2 gap-3">
          <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
            className="border border-earth-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-agro">
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <input placeholder="Amount (KES)" type="number" value={form.amount}
            onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
            className="border border-earth-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-agro" />
        </div>
        <input placeholder="Description (e.g. Fertilizer purchase, Maize sale)" value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          className="w-full border border-earth-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-agro" />
        <button type="submit" className="w-full bg-green-agro hover:bg-green-light text-white py-2 rounded-lg text-sm font-medium transition-colors">
          Add Entry
        </button>
      </form>

      {/* Entries List */}
      {finances.length > 0 && (
        <div className="bg-white rounded-xl border border-earth-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-earth-200 flex items-center justify-between">
            <span className="font-semibold text-earth-700 text-sm">Entries</span>
            <button onClick={analyze} disabled={loadingAnalysis}
              className="flex items-center gap-1.5 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 text-xs px-3 py-1.5 rounded-full transition-colors disabled:opacity-60">
              {loadingAnalysis ? <Loader2 size={12} className="animate-spin" /> : <BarChart3 size={12} />}
              AI Analysis
            </button>
          </div>
          <div className="divide-y divide-earth-100 max-h-60 overflow-y-auto scrollbar-thin">
            {finances.map(f => (
              <div key={f.id} className="flex items-center px-4 py-2.5 text-sm">
                <span className={`w-2 h-2 rounded-full mr-3 shrink-0 ${f.type === 'income' ? 'bg-green-500' : 'bg-red-400'}`} />
                <span className="flex-1 text-earth-700 truncate">{f.description}</span>
                <span className={`font-semibold mr-3 ${f.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                  {f.type === 'income' ? '+' : '-'} KES {Number(f.amount).toLocaleString()}
                </span>
                <button onClick={() => removeFinance(f.id)} className="text-earth-300 hover:text-red-400 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Analysis */}
      {analysis && (
        <div className="bg-white rounded-xl border border-yellow-200 p-5">
          <h3 className="font-bold text-earth-800 mb-3 flex items-center gap-2"><BarChart3 size={16} className="text-yellow-600" /> AI Financial Summary</h3>
          <div className="text-sm text-earth-600 space-y-1 leading-relaxed">
            {analysis.split('\n').filter(l => l.trim()).map((l, i) => (
              <p key={i} className={l.startsWith('**') ? 'font-semibold text-earth-800' : ''}>{l.replace(/\*\*/g, '')}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
