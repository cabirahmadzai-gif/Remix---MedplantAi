
import React, { useState } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  Leaf, 
  Search, 
  MessageSquare, 
  History, 
  Home, 
  Menu, 
  ShieldCheck,
  Globe,
  FlaskConical
} from 'lucide-react';
import HomePage from './pages/HomePage';
import IdentifyPage from './pages/IdentifyPage';
import ChatPage from './pages/ChatPage';
import HistoryPage from './pages/HistoryPage';
import PharmaPage from './pages/PharmaPage';

const SystemStatus = () => (
  <div className="flex items-center gap-6 px-4 py-2 border-b border-slate-200 bg-white text-[11px] font-medium text-slate-500 uppercase tracking-wider">
    <div className="flex items-center gap-2">
      <div className="w-2 h-2 rounded-full bg-sky-500"></div>
      <span>وضعیت شبکه: عملیاتی</span>
    </div>
    <div className="flex items-center gap-2 border-r pr-6 border-slate-200">
      <Globe className="w-3.5 h-3.5" />
      <span>پایگاه داده بین‌المللی</span>
    </div>
  </div>
);

const Sidebar = ({ isOpen, toggle }: { isOpen: boolean, toggle: () => void }) => {
  const location = useLocation();
  const navItems = [
    { path: '/', icon: <Home className="w-5 h-5" />, label: 'صفحه اصلی' },
    { path: '/identify', icon: <Search className="w-5 h-5" />, label: 'شناسایی و آنالیز' },
    { path: '/pharma', icon: <FlaskConical className="w-5 h-5" />, label: 'تحلیل دارویی شیمیایی' },
    { path: '/chat', icon: <MessageSquare className="w-5 h-5" />, label: 'مشاوره تخصصی' },
    { path: '/history', icon: <History className="w-5 h-5" />, label: 'آرشیو گزارشات' },
  ];

  return (
    <aside 
      className={`fixed inset-y-0 right-0 z-40 w-72 bg-white border-l border-slate-200 transition-transform duration-300 lg:translate-x-0 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
    >
      <div className="flex flex-col h-full">
        <div className="p-8 border-b border-slate-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-slate-800 rounded-lg">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-extrabold text-slate-900">MedPlantAI</h1>
          </div>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">سامانه تحلیل فیتوتراپی</p>
        </div>

        <nav className="flex-1 py-6 overflow-y-auto">
          <p className="px-8 text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">ناوبری پورتال</p>
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  onClick={() => window.innerWidth < 1024 && toggle()}
                  className={`flex items-center gap-4 px-8 py-4 text-sm font-semibold transition-all ${
                    location.pathname === item.path 
                      ? 'bg-sky-50 text-sky-600 border-r-4 border-sky-500' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className={location.pathname === item.path ? 'text-sky-500' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-8 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3 mb-4">
            <ShieldCheck className="w-5 h-5 text-slate-400" />
            <span className="text-[11px] font-bold text-slate-500">پروتکل ایمنی تایید شده</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            این پلتفرم از استانداردهای سازمان بهداشت جهانی (WHO) در طبقه‌بندی گیاهان دارویی پیروی می‌کند.
          </p>
        </div>
      </div>
    </aside>
  );
};

const App: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="min-h-screen flex flex-row-reverse bg-[#f8fafc]">
        <Sidebar isOpen={isSidebarOpen} toggle={() => setIsSidebarOpen(false)} />
        
        <main className="flex-1 lg:mr-72 min-w-0">
          <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-sm border-b border-slate-200 px-6 py-4 flex justify-between items-center lg:px-12">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="hidden lg:block">
              <SystemStatus />
            </div>
            <div className="flex items-center gap-4">
              <span className="text-[11px] font-bold text-slate-400">نسخه ۲.۶.۰</span>
            </div>
          </header>

          <div className="p-6 lg:p-12 max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/identify" element={<IdentifyPage />} />
              <Route path="/pharma" element={<PharmaPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/history" element={<HistoryPage />} />
            </Routes>
          </div>
        </main>
      </div>
    </HashRouter>
  );
};

export default App;
