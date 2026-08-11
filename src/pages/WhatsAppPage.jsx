import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { generateText } from '../services/gemini';
import { MessageCircle, Send, Phone, Loader2 } from 'lucide-react';

// Mock WhatsApp webhook endpoint (simulates /api/whatsapp-webhook)
async function mockWhatsappWebhook(message, systemSuffix) {
  const systemPrompt = `You are Kenya Agro AI responding via WhatsApp to a Kenyan farmer. Be very brief (max 3 sentences), practical, and use simple language. Include an emoji.${systemSuffix}`;
  return await generateText(message, systemPrompt);
}

export default function WhatsAppPage() {
  const { whatsappConvos, addWhatsapp, user, getSystemPromptSuffix } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { from: user?.phone || '+254700000000', body: input.trim(), direction: 'in' };
    addWhatsapp(userMsg);
    setInput('');
    setLoading(true);
    const reply = await mockWhatsappWebhook(input.trim(), getSystemPromptSuffix());
    addWhatsapp({ from: 'Kenya Agro AI', body: reply, direction: 'out' });
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-earth-800 flex items-center gap-2">
          <MessageCircle className="text-green-500" size={22} />
          WhatsApp AI Integration
        </h2>
        <p className="text-earth-500 text-sm mt-0.5">Simulate WhatsApp conversations with AI (mock webhook)</p>
      </div>

      {/* WhatsApp UI */}
      <div className="bg-[#e5ddd5] rounded-2xl overflow-hidden shadow-md">
        {/* WA Header */}
        <div className="bg-[#075e54] px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-green-400 flex items-center justify-center text-lg">🌾</div>
          <div>
            <p className="text-white font-semibold text-sm">Kenya Agro AI</p>
            <p className="text-white/60 text-xs flex items-center gap-1"><Phone size={10} /> +254-AGRO-AI</p>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-400"></span>
            <span className="text-white/70 text-xs">Online</span>
          </div>
        </div>

        {/* Messages */}
        <div className="p-4 space-y-2 min-h-64 max-h-80 overflow-y-auto scrollbar-thin bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDQwIDQwIj48Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIxIiBmaWxsPSIjYzFiNGE4IiBmaWxsLW9wYWNpdHk9IjAuMyIvPjwvc3ZnPg==')]">
          {whatsappConvos.length === 0 && (
            <div className="text-center py-8 text-earth-600 text-sm">
              <p>💬 Send a WhatsApp message to Kenya Agro AI</p>
            </div>
          )}
          {whatsappConvos.map((msg, i) => (
            <div key={i} className={`flex ${msg.direction === 'in' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-lg px-3 py-2 text-sm shadow-sm ${
                msg.direction === 'in' ? 'bg-[#dcf8c6] text-gray-800' : 'bg-white text-gray-800'
              }`}>
                {msg.direction === 'out' && <p className="text-xs text-[#075e54] font-semibold mb-0.5">Kenya Agro AI</p>}
                <p>{msg.body}</p>
                <p className="text-xs text-gray-400 mt-0.5 text-right">
                  {new Date(msg.ts).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white rounded-lg px-3 py-2 shadow-sm">
                <Loader2 size={14} className="animate-spin text-gray-400" />
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="bg-[#f0f0f0] px-3 py-2 flex items-center gap-2">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="Type a message…"
            className="flex-1 bg-white rounded-full px-4 py-2 text-sm focus:outline-none"
          />
          <button onClick={sendMessage} disabled={!input.trim() || loading}
            className="w-10 h-10 rounded-full bg-[#075e54] flex items-center justify-center text-white disabled:opacity-50 transition-opacity">
            <Send size={16} />
          </button>
        </div>
      </div>

      <div className="bg-earth-100 rounded-xl p-4 text-xs text-earth-600 space-y-1">
        <p className="font-semibold text-earth-700">📡 Webhook Structure</p>
        <p>Endpoint: <code className="bg-white px-1 rounded">/api/whatsapp-webhook</code></p>
        <p>Method: POST · Payload: {'{'} From, Body, To {'}'}</p>
        <p>This mock is structured for real WhatsApp Cloud API integration.</p>
      </div>
    </div>
  );
}
