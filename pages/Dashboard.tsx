import React from 'react';
import { AppData, Product } from '../types';
import { AlertTriangle, TrendingUp, Package, DollarSign } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  data: AppData;
}

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode; color: string; textColor?: string; trend?: string }> = ({ title, value, icon, color, textColor, trend }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <h3 className="text-2xl font-bold mt-1 text-slate-900">{value}</h3>
      {trend && <p className="text-xs mt-2 text-brand-600 font-medium flex items-center"><TrendingUp size={12} className="mr-1"/> {trend}</p>}
    </div>
    <div className={`p-3 rounded-lg ${color} ${textColor || 'text-white'}`}>
      {icon}
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const lowStockItems = data.inventory.filter(p => p.currentStock <= p.minStockLevel);
  const totalStockValue = data.inventory.reduce((sum, p) => sum + (p.currentStock * p.costPrice), 0);
  const totalSales = data.sales.reduce((sum, s) => sum + s.totalAmount, 0);

  // Prepare chart data (Sales by Product mostly)
  const salesByProduct = data.sales.reduce((acc: any, sale) => {
    const prod = data.inventory.find(p => p.id === sale.productId);
    const name = prod ? prod.name : 'Inconnu';
    if (!acc[name]) acc[name] = 0;
    acc[name] += sale.totalAmount;
    return acc;
  }, {});

  const chartData = Object.keys(salesByProduct).map(key => ({
    name: key.split(' ').slice(0, 2).join(' '), // Shorten name
    ventes: salesByProduct[key]
  })).slice(0, 5); // Top 5

  return (
    <div className="space-y-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Tableau de Bord</h1>
        <p className="text-slate-500">Aperçu de votre activité aujourd'hui</p>
      </header>

      {/* Stats Grid - Using Gabonese Colors: Blue, Yellow, Green */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Blue: Valeur (Money/Ocean/Depth) */}
        <StatCard 
          title="Valeur du Stock" 
          value={`${totalStockValue.toLocaleString()} FCFA`} 
          icon={<Package size={24} />} 
          color="bg-gabon-blue-800" 
        />
        {/* Yellow: Ventes (Gold/Wealth) */}
        <StatCard 
          title="Ventes Totales" 
          value={`${totalSales.toLocaleString()} FCFA`} 
          icon={<DollarSign size={24} />} 
          color="bg-accent-500"
          textColor="text-slate-900" 
          trend="+12% cette semaine" 
        />
        {/* Red: Alerts (Keep as alert color) */}
        <StatCard 
          title="Alertes Rupture" 
          value={lowStockItems.length.toString()} 
          icon={<AlertTriangle size={24} />} 
          color="bg-red-500" 
        />
        {/* Green: Produits (Stock/Nature) */}
        <StatCard 
          title="Produits Totaux" 
          value={data.inventory.length.toString()} 
          icon={<Package size={24} />} 
          color="bg-brand-600" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alerts Section - Warning Red */}
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-semibold mb-4 text-slate-800 flex items-center">
            <AlertTriangle className="mr-2 text-red-500" size={20}/> Alertes Stock
          </h2>
          {lowStockItems.length === 0 ? (
            <p className="text-slate-500 text-sm">Tout est en ordre.</p>
          ) : (
            <ul className="space-y-3">
              {lowStockItems.map(item => (
                <li key={item.id} className="flex justify-between items-center p-3 bg-red-50 rounded-lg border border-red-100">
                  <div>
                    <p className="font-medium text-red-900 text-sm">{item.name}</p>
                    <p className="text-xs text-red-700">Stock: {item.currentStock} / Min: {item.minStockLevel}</p>
                  </div>
                  <button className="text-xs bg-white text-red-600 px-2 py-1 rounded border border-red-200 hover:bg-red-50">
                    Commander
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Chart Section - Using Blue for charts to complement Green UI buttons */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-semibold mb-4 text-slate-800">Top Ventes (Valeur)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 12}} />
                <YAxis tick={{fontSize: 12}} />
                <Tooltip />
                {/* Changed bar color to Blue to provide contrast with green buttons elsewhere */}
                <Bar dataKey="ventes" fill="#1e40af" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;