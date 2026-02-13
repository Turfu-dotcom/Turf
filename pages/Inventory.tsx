import React, { useState } from 'react';
import { AppData, Product, Category } from '../types';
import { Search, Plus, Filter, Edit2, Trash2, X, ChevronRight } from 'lucide-react';

interface InventoryProps {
  data: AppData;
  updateData: (newData: AppData) => void;
}

const Inventory: React.FC<InventoryProps> = ({ data, updateData }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    category: 'Bières',
    minStockLevel: 24,
    maxStockLevel: 240,
    currentStock: 0,
    costPrice: 0,
    sellingPrice: 0,
    supplier: 'SOBRAGA'
  });

  const categories: Category[] = ['Bières', 'Vins', 'Spiritueux', 'Champagne', 'Softs', 'Mixers', 'Eau'];

  const handleAddProduct = () => {
    if (!newProduct.name) return;

    const product: Product = {
      id: Math.random().toString(36).substr(2, 9),
      name: newProduct.name!,
      category: newProduct.category as Category,
      sku: newProduct.sku || Math.floor(Math.random() * 1000000000000).toString(),
      currentStock: Number(newProduct.currentStock),
      minStockLevel: Number(newProduct.minStockLevel),
      maxStockLevel: Number(newProduct.maxStockLevel),
      costPrice: Number(newProduct.costPrice),
      sellingPrice: Number(newProduct.sellingPrice),
      supplier: newProduct.supplier || 'SOBRAGA',
      lastUpdated: new Date().toISOString()
    };

    updateData({
      ...data,
      inventory: [product, ...data.inventory]
    });
    setIsModalOpen(false);
    setNewProduct({ category: 'Bières', minStockLevel: 24, maxStockLevel: 240, currentStock: 0, supplier: 'SOBRAGA' });
  };

  const filteredInventory = data.inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.sku.includes(searchTerm);
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Inventaire Global</h1>
          <p className="text-sm text-slate-500">{data.inventory.length} références actives au Gabon</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-brand-500/20 transition-all active:scale-95"
        >
          <Plus size={20} /> Nouveau Produit
        </button>
      </div>

      <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Rechercher par nom, marque ou code..." 
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-500 transition-all outline-none text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto px-2 py-1 no-scrollbar">
          <button 
             onClick={() => setSelectedCategory('All')}
             className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${selectedCategory === 'All' ? 'bg-gabon-blue-800 text-white shadow-md' : 'bg-white text-slate-500 hover:bg-slate-50'}`}
          >
            TOUT
          </button>
          {categories.map(cat => (
             <button 
               key={cat}
               onClick={() => setSelectedCategory(cat)}
               className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${selectedCategory === cat ? 'bg-brand-600 text-white shadow-md' : 'bg-white text-slate-500 hover:bg-slate-50'}`}
             >
               {cat.toUpperCase()}
             </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Produit & SKU</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Catégorie</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Stock Actuel</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Prix Vente</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredInventory.map((item) => {
                const stockPercent = (item.currentStock / item.maxStockLevel) * 100;
                let statusLabel = 'Optimal';
                let statusClass = 'bg-green-100 text-green-700';
                
                if (item.currentStock <= 0) {
                  statusLabel = 'Rupture';
                  statusClass = 'bg-red-500 text-white';
                } else if (item.currentStock <= item.minStockLevel) {
                  statusLabel = 'Alerte';
                  statusClass = 'bg-red-100 text-red-600';
                } else if (stockPercent < 50) {
                  statusLabel = 'Bas';
                  statusClass = 'bg-accent-500/20 text-accent-600';
                }

                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800">{item.name}</span>
                        <span className="text-[10px] font-mono text-slate-400">{item.sku}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md">{item.category}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col items-center gap-1.5">
                        <span className={`text-sm font-bold ${item.currentStock <= item.minStockLevel ? 'text-red-600' : 'text-slate-800'}`}>
                          {item.currentStock}
                        </span>
                        <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-500 ${item.currentStock <= item.minStockLevel ? 'bg-red-500' : 'bg-brand-500'}`} 
                            style={{ width: `${Math.min(stockPercent, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-700">{item.sellingPrice.toLocaleString()} F</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-tight ${statusClass}`}>
                        {statusLabel}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all"><Edit2 size={14} /></button>
                         <button className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"><Trash2 size={14} /></button>
                       </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredInventory.length === 0 && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
               <Search size={32} />
            </div>
            <p className="text-slate-500 font-medium">Aucun résultat ne correspond à votre recherche.</p>
          </div>
        )}
      </div>

      {/* Modal d'Ajout */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 max-h-[90vh] overflow-y-auto relative border border-white/20">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
            
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-800">Nouveau Produit</h2>
              <p className="text-sm text-slate-500 mt-1">Enregistrez une nouvelle référence dans votre base locale.</p>
            </div>

            <div className="space-y-5">
               <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Désignation</label>
                  <input 
                    placeholder="Ex: Régab 65cl..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-500 outline-none transition-all font-medium" 
                    value={newProduct.name || ''} 
                    onChange={e => setNewProduct({...newProduct, name: e.target.value})} 
                  />
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Catégorie</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-500 outline-none transition-all font-medium appearance-none" 
                      value={newProduct.category} 
                      onChange={e => setNewProduct({...newProduct, category: e.target.value as Category})}
                    >
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Fournisseur</label>
                    <input 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-500 outline-none transition-all font-medium" 
                      value={newProduct.supplier || ''} 
                      onChange={e => setNewProduct({...newProduct, supplier: e.target.value})} 
                    />
                  </div>
               </div>

               <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                     <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">En Stock</label>
                     <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-3 focus:ring-2 focus:ring-brand-500 outline-none font-bold" value={newProduct.currentStock} onChange={e => setNewProduct({...newProduct, currentStock: Number(e.target.value)})} />
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Min (Seuil)</label>
                     <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-3 focus:ring-2 focus:ring-brand-500 outline-none font-bold" value={newProduct.minStockLevel} onChange={e => setNewProduct({...newProduct, minStockLevel: Number(e.target.value)})} />
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Max</label>
                     <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-3 focus:ring-2 focus:ring-brand-500 outline-none font-bold" value={newProduct.maxStockLevel} onChange={e => setNewProduct({...newProduct, maxStockLevel: Number(e.target.value)})} />
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                     <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Prix Achat (F)</label>
                     <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-500 outline-none font-bold text-brand-700" value={newProduct.costPrice} onChange={e => setNewProduct({...newProduct, costPrice: Number(e.target.value)})} />
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Prix Vente (F)</label>
                     <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-500 outline-none font-bold text-gabon-blue-800" value={newProduct.sellingPrice} onChange={e => setNewProduct({...newProduct, sellingPrice: Number(e.target.value)})} />
                  </div>
               </div>

               <button 
                onClick={handleAddProduct} 
                className="w-full bg-brand-600 text-white py-4 rounded-2xl font-bold shadow-xl shadow-brand-500/30 hover:bg-brand-700 hover:-translate-y-0.5 transition-all mt-4 uppercase tracking-widest text-sm"
               >
                  Valider l'enregistrement
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;