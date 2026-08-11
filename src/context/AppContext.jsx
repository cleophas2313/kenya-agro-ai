import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('agro_user')); } catch { return null; }
  });
  const [chatHistory, setChatHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('agro_chat')) || []; } catch { return []; }
  });
  const [badQA, setBadQA] = useState(() => {
    try { return JSON.parse(localStorage.getItem('agro_bad_qa')) || []; } catch { return []; }
  });
  const [finances, setFinances] = useState(() => {
    try { return JSON.parse(localStorage.getItem('agro_finances')) || []; } catch { return []; }
  });
  const [whatsappConvos, setWhatsappConvos] = useState(() => {
    try { return JSON.parse(localStorage.getItem('agro_whatsapp')) || []; } catch { return []; }
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (user) localStorage.setItem('agro_user', JSON.stringify(user));
    else localStorage.removeItem('agro_user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('agro_chat', JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    localStorage.setItem('agro_bad_qa', JSON.stringify(badQA));
  }, [badQA]);

  useEffect(() => {
    localStorage.setItem('agro_finances', JSON.stringify(finances));
  }, [finances]);

  useEffect(() => {
    localStorage.setItem('agro_whatsapp', JSON.stringify(whatsappConvos));
  }, [whatsappConvos]);

  const login = useCallback((userData) => {
    const users = JSON.parse(localStorage.getItem('agro_users') || '[]');
    const existing = users.find(u => u.phone === userData.phone);
    if (!existing) {
      users.push(userData);
      localStorage.setItem('agro_users', JSON.stringify(users));
    }
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setChatHistory([]);
  }, []);

  const addBadQA = useCallback((q, a) => {
    setBadQA(prev => {
      const updated = [...prev, { q, a, ts: Date.now() }].slice(-20);
      return updated;
    });
  }, []);

  const getSystemPromptSuffix = useCallback(() => {
    const recent = badQA.slice(-5);
    if (!recent.length) return '';
    const pairs = recent.map(x => `Q: ${x.q}\nA: ${x.a}`).join('\n---\n');
    return `\n\nAVOID repeating these poor responses from recent history:\n${pairs}`;
  }, [badQA]);

  const addFinance = useCallback((entry) => {
    setFinances(prev => [...prev, { ...entry, id: Date.now() }]);
  }, []);

  const removeFinance = useCallback((id) => {
    setFinances(prev => prev.filter(f => f.id !== id));
  }, []);

  const addWhatsapp = useCallback((msg) => {
    setWhatsappConvos(prev => [...prev, { ...msg, ts: Date.now() }]);
  }, []);

  return (
    <AppContext.Provider value={{
      user, login, logout,
      chatHistory, setChatHistory,
      badQA, addBadQA, getSystemPromptSuffix,
      finances, addFinance, removeFinance,
      whatsappConvos, addWhatsapp,
      sidebarOpen, setSidebarOpen,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
