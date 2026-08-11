import { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { generateText } from '../services/gemini';
import { Send, Mic, MicOff, ThumbsUp, ThumbsDown, Volume2 } from 'lucide-react';

function AvatarFarmer({ isTalking }) {
  return (
    <div className={`w-14 h-14 rounded-full bg-gradient-to-br from-green-agro to-earth-500 flex items-center justify-center text-2xl shadow-lg transition-transform ${isTalking ? 'scale-110' : 'scale-100'}`}
      style={isTalking ? { animation: 'pulse-glow 1s infinite' } : {}}>
      🧑‍🌾
    </div>
  );
}

export default function ChatPage() {
  const { chatHistory, setChatHistory, user, addBadQA, getSystemPromptSuffix } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [feedback, setFeedback] = useState({});
  const bottomRef = useRef();
  const recognitionRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, loading]);

  const speak = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/\*\*/g, '').substring(0, 300));
    utter.lang = 'en-KE';
    utter.rate = 0.9;
    setIsTalking(true);
    utter.onend = () => setIsTalking(false);
    window.speechSynthesis.speak(utter);
  };

  const sendMessage = async (text) => {
    if (!text.trim()) return;
    const userMsg = { role: 'user', text: text.trim(), ts: Date.now() };
    setChatHistory(h => [...h, userMsg]);
    setInput('');
    setLoading(true);

    const systemPrompt = `You are Kenya Agro AI, a helpful agricultural assistant for Kenyan farmers. Respond in the same language as the user (Swahili or English). Be practical, mention specific Kenyan products, brands, and local context.${getSystemPromptSuffix()}`;
    const context = chatHistory.slice(-6).map(m => `${m.role === 'user' ? 'Farmer' : 'AI'}: ${m.text}`).join('\n');
    const fullPrompt = context ? `${context}\nFarmer: ${text}` : text;

    const reply = await generateText(fullPrompt, systemPrompt);
    const aiMsg = { role: 'ai', text: reply, ts: Date.now() };
    setChatHistory(h => [...h, aiMsg]);
    setLoading(false);
    speak(reply);
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { alert('Speech recognition not supported in this browser.'); return; }
    const r = new SpeechRecognition();
    r.lang = 'sw-KE';
    r.interimResults = false;
    r.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
    };
    r.onerror = () => setIsListening(false);
    r.onend = () => setIsListening(false);
    r.start();
    recognitionRef.current = r;
    setIsListening(true);
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  const handleFeedback = (msg, type) => {
    if (type === 'down') {
      const idx = chatHistory.indexOf(msg);
      const prevUser = chatHistory[idx - 1];
      if (prevUser) addBadQA(prevUser.text, msg.text);
    }
    setFeedback(f => ({ ...f, [msg.ts]: type }));
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[calc(100vh-8rem)]">
      {/* Header with Avatar */}
      <div className="flex items-center gap-4 mb-4 bg-white rounded-xl border border-earth-200 p-4 shadow-sm">
        <AvatarFarmer isTalking={isTalking} />
        <div>
          <h2 className="font-bold text-earth-800">Kenya Agro AI</h2>
          <p className="text-xs text-earth-500">Ask me anything in Swahili or English</p>
          {isTalking && <p className="text-xs text-green-agro animate-pulse">Speaking…</p>}
        </div>
        <button onClick={() => window.speechSynthesis?.cancel()} className="ml-auto text-earth-400 hover:text-earth-600">
          <Volume2 size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 scrollbar-thin pr-1">
        {chatHistory.length === 0 && (
          <div className="text-center py-12 text-earth-400">
            <p className="text-4xl mb-3">🌾</p>
            <p className="font-medium">Karibu! Ask me anything about farming.</p>
            <p className="text-sm mt-1">e.g. "Ninaweza panda mahindi lini?" or "How do I treat Fall Armyworm?"</p>
          </div>
        )}
        {chatHistory.map((msg) => (
          <div key={msg.ts} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} gap-2`}>
            {msg.role === 'ai' && <div className="w-7 h-7 rounded-full bg-green-agro flex items-center justify-center text-sm shrink-0 mt-1">🌱</div>}
            <div className="max-w-[80%] space-y-1">
              <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-green-agro text-white rounded-tr-sm'
                  : 'bg-white border border-earth-200 text-earth-700 rounded-tl-sm shadow-sm'
              }`}>
                {msg.text}
              </div>
              {msg.role === 'ai' && (
                <div className="flex items-center gap-2 pl-1">
                  <button onClick={() => handleFeedback(msg, 'up')} className={`p-1 rounded transition-colors ${feedback[msg.ts] === 'up' ? 'text-green-600' : 'text-earth-300 hover:text-green-500'}`}>
                    <ThumbsUp size={13} />
                  </button>
                  <button onClick={() => handleFeedback(msg, 'down')} className={`p-1 rounded transition-colors ${feedback[msg.ts] === 'down' ? 'text-red-500' : 'text-earth-300 hover:text-red-400'}`}>
                    <ThumbsDown size={13} />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start gap-2">
            <div className="w-7 h-7 rounded-full bg-green-agro flex items-center justify-center text-sm shrink-0">🌱</div>
            <div className="bg-white border border-earth-200 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1">
                {[0,1,2].map(i => <span key={i} className="w-2 h-2 rounded-full bg-earth-400 typing-dot" />)}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="mt-4 bg-white border border-earth-200 rounded-2xl shadow-sm p-2 flex items-end gap-2">
        <button
          onClick={isListening ? stopListening : startListening}
          className={`p-2.5 rounded-xl transition-colors shrink-0 ${isListening ? 'bg-red-100 text-red-500 pulse-glow' : 'bg-earth-100 text-earth-500 hover:text-earth-700'}`}
        >
          {isListening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
          placeholder="Type or speak your question…"
          rows={1}
          className="flex-1 resize-none text-sm focus:outline-none text-earth-700 placeholder-earth-400 py-1.5 bg-transparent"
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || loading}
          className="bg-green-agro hover:bg-green-light disabled:opacity-40 text-white p-2.5 rounded-xl transition-colors shrink-0"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
