import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Orders from './pages/Orders';
import Scanner from './pages/Scanner';
import { AppData, Product } from './types';
import { loadData, saveData } from './services/storageService';
import { Menu, Wifi, WifiOff, Bell } from 'lucide-react';

const App: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [data, setData] = useState<AppData>(loadData());
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    saveData(data);
  }, [data]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const updateData = (newData: AppData) => {
    setData(newData);
  };

  const handleScanUpdate = (sku: string) => {
    // Logic can be added here for global scan handling if needed
    console.log("Scanned SKU:", sku);
  };

  const lowStockCount = data.inventory.filter(p => p.currentStock <= p.minStockLevel).length;

  return (
    <Router>
      <div className="flex h-screen bg-slate-50 overflow-hidden">
        <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header Dynamique */}
          <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 z-10 shrink-0">
            <div className="flex items-center gap-3">
              <button 
                className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Menu size={24} />
              </button>
              <div className="hidden sm:block">
                <h2 className="text-sm font-semibold text-slate-700">Turf IA Stock</h2>
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Établissement Gabonais</p>
              </div>
            </div>

            <div className="flex items-center gap-3 md:gap-6">
              <div className="hidden lg:flex flex-col items-end">
                <span className="text-xs font-bold text-slate-500">
                  {new Date().toLocaleDateString('fr-GA', { weekday: 'long', day: 'numeric', month: 'long' })}
                </span>
                <span className="text-[10px] text-slate-400">Libreville, Gabon</span>
              </div>

              <div className="flex items-center gap-2">
                {lowStockCount > 0 && (
                  <div className="relative p-2 text-slate-400 hover:text-red-500 cursor-pointer transition-colors">
                    <Bell size={20} />
                    <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                      {lowStockCount}
                    </span>
                  </div>
                )}
                
                {isOnline ? (
                  <span className="flex items-center text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100 uppercase">
                    <Wifi size={10} className="mr-1" /> Connecté
                  </span>
                ) : (
                  <span className="flex items-center text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded-full border border-orange-100 uppercase">
                    <WifiOff size={10} className="mr-1" /> Local
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 pl-2 border-l border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                  JD
                </div>
              </div>
            </div>
          </header>

          {/* Zone de contenu principale */}
          <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
              <Routes>
                <Route path="/" element={<Dashboard data={data} />} />
                <Route path="/inventory" element={<Inventory data={data} updateData={updateData} />} />
                <Route path="/orders" element={<Orders data={data} />} />
                <Route path="/scanner" element={<Scanner data={data} updateData={updateData} onScan={handleScanUpdate} />} />
                <Route path="/analytics" element={<div className="p-12 text-center bg-white rounded-2xl border border-slate-100 shadow-sm text-slate-400 font-medium">Statistiques avancées bientôt disponibles.</div>} />
                <Route path="/finance" element={<div className="p-12 text-center bg-white rounded-2xl border border-slate-100 shadow-sm text-slate-400 font-medium">Gestion de caisse et dépenses en cours de développement.</div>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </main>
        </div>
      </div>
    </Router>
  );
};

export default App;