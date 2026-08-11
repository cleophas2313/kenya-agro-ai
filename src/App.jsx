import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import ChatPage from './pages/ChatPage';
import VisionScannerPage from './pages/VisionScannerPage';
import DailyPlanPage from './pages/DailyPlanPage';
import ProfitTrackerPage from './pages/ProfitTrackerPage';
import CropRotationPage from './pages/CropRotationPage';
import WhatsAppPage from './pages/WhatsAppPage';
import DashboardPage from './pages/DashboardPage';

function RequireAuth({ children }) {
  const { user } = useApp();
  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { user } = useApp();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/" element={<RequireAuth><Layout /></RequireAuth>}>
        <Route index element={<HomePage />} />
        <Route path="chat" element={<ChatPage />} />
        <Route path="vision" element={<VisionScannerPage />} />
        <Route path="daily-plan" element={<DailyPlanPage />} />
        <Route path="profit" element={<ProfitTrackerPage />} />
        <Route path="rotation" element={<CropRotationPage />} />
        <Route path="whatsapp" element={<WhatsAppPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}
