import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, TrendingUp, ShoppingCart, DollarSign, ScanBarcode, Settings, Menu, X } from 'lucide-react';
import { NavItem } from '../types';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const navItems: NavItem[] = [
  { label: 'Tableau de Bord', icon: <LayoutDashboard size={20} />, path: '/' },
  { label: 'Inventaire', icon: <Package size={20} />, path: '/inventory' },
  { label: 'Analyses', icon: <TrendingUp size={20} />, path: '/analytics' },
  { label: 'Commandes', icon: <ShoppingCart size={20} />, path: '/orders' },
  { label: 'Finances', icon: <DollarSign size={20} />, path: '/finance' },
  { label: 'Scanner', icon: <ScanBarcode size={20} />, path: '/scanner' },
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Content - Changed from slate-900 to gabon-blue-900 */}
      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-gabon-blue-900 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between h-16 px-6 bg-gabon-blue-950">
          <span className="text-xl font-bold tracking-wider text-accent-500">Turf IA</span>
          <button 
            className="lg:hidden text-blue-300 hover:text-white"
            onClick={() => setIsOpen(false)}
          >
            <X size={24} />
          </button>
        </div>

        <nav className="mt-6 px-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-md'
                    : 'text-blue-100 hover:bg-gabon-blue-800 hover:text-white'
                }`
              }
            >
              <span className="mr-3">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gabon-blue-800">
           <div className="flex items-center text-blue-200 hover:text-white cursor-pointer transition-colors">
              <Settings size={20} className="mr-3" />
              <span className="text-sm font-medium">Paramètres</span>
           </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;