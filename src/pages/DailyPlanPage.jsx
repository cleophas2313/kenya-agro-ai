import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { generateText } from '../services/gemini';
import { RefreshCw, CheckSquare, Square, CalendarDays } from 'lucide-react';

export default function DailyPlanPage() {
  const { user, getSystemPromptSuffix } = useApp();
  const [plan, setPlan] = useState(() => {
    try { return JSON.parse(localStorage.getItem('agro_daily_plan') || 'null'); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState({});
  const today = new Date().toDateString();

  useEffect(() => {
    if (!plan || plan.date !== today) {
      fetchPlan();
    }
  }, []);

  async function fetchPlan() {
    setLoading(true);
    const prompt = `Create a personalized daily farm action plan for a Kenyan farmer.
Farmer details:
- Name: ${user?.name}
- Location: ${user?.location}, Kenya
- Crops: ${user?.crops?.join(', ') || 'mixed crops'}
- Date: ${new Date().toLocaleDateString('en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
- Simulated Weather: Partly cloudy, 22°C, light winds, 60% humidity

Generate 6-8 specific, actionable tasks for today. Format as a numbered list. Each task should be short (one sentence), practical, and specific to their crops and location.${getSystemPromptSuffix()}`;

    const text = await generateText(prompt);
    const tasks = text.split('\n').filter(l => l.match(/^\d+\./)).map((l, i) => ({
      id: i,
      text: l.replace(/^\d+\.\s*/, '').trim(),
      done: false,
    }));
    const newPlan = { date: today, tasks, raw: text };
    setPlan(newPlan);
    localStorage.setItem('agro_daily_plan', JSON.stringify(newPlan));
    setLoading(false);
  }

  const toggle = (id) => setChecked(c => ({ ...c, [id]: !c[id] }));
  const doneCount = plan?.tasks?.filter(t => checked[t.id]).length || 0;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-earth-800 flex items-center gap-2">
            <CalendarDays className="text-green-agro" size={22} />
            Daily Farm Plan
          </h2>
          <p className="text-earth-500 text-sm mt-0.5">{new Date().toLocaleDateString('en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <button
          onClick={fetchPlan}
          disabled={loading}
          className="flex items-center gap-2 bg-green-agro hover:bg-green-light text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors disabled:opacity-60"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Generating…' : "Refresh Today's Plan"}
        </button>
      </div>

      {loading && (
        <div className="bg-white rounded-xl border border-earth-200 p-8 text-center">
          <div className="inline-flex gap-1 mb-3">
            {[0,1,2].map(i => <span key={i} className="w-2 h-2 rounded-full bg-green-agro typing-dot" />)}
          </div>
          <p className="text-earth-500 text-sm">AI is crafting your personalized plan…</p>
        </div>
      )}

      {!loading && plan && (
        <>
          <div className="bg-white rounded-xl border border-earth-200 p-1 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-green-pale rounded-lg mb-1">
              <span className="text-green-agro font-semibold text-sm">Today's Tasks</span>
              <span className="text-xs text-earth-500">{doneCount}/{plan.tasks.length} done</span>
            </div>
            <div className="p-3 space-y-2">
              {plan.tasks.map(task => (
                <button
                  key={task.id}
                  onClick={() => toggle(task.id)}
                  className="w-full flex items-start gap-3 p-3 rounded-lg hover:bg-earth-50 transition-colors text-left"
                >
                  {checked[task.id]
                    ? <CheckSquare size={18} className="text-green-agro shrink-0 mt-0.5" />
                    : <Square size={18} className="text-earth-300 shrink-0 mt-0.5" />
                  }
                  <span className={`text-sm ${checked[task.id] ? 'line-through text-earth-400' : 'text-earth-700'}`}>
                    {task.text}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {doneCount === plan.tasks.length && plan.tasks.length > 0 && (
            <div className="bg-green-pale rounded-xl p-4 text-center">
              <p className="text-green-agro font-bold">🎉 Excellent work today, {user?.name?.split(' ')[0]}!</p>
              <p className="text-earth-600 text-sm mt-1">All tasks completed. Your farm will thank you.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
