import React, { useState, useEffect } from 'react';
import { AppData, OrderRecommendation } from '../types';
import { analyzeStockForOrders } from '../services/geminiService';
import { Sparkles, ShoppingCart, Loader2, Send } from 'lucide-react';

interface OrdersProps {
  data: AppData;
}

const Orders: React.FC<OrdersProps> = ({ data }) => {
  const [recommendations, setRecommendations] = useState<OrderRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const handleGenerateRecommendations = async () => {
    setLoading(true);
    setGenerated(false); // Fix: Reset generated state so old data doesn't show during loading
    const recs = await analyzeStockForOrders(data.inventory, data.sales);
    setRecommendations(recs);
    setLoading(false);
    setGenerated(true);
  };

  const totalCost = recommendations.reduce((sum, item) => sum + item.estimatedCost, 0);

  return (
    <div className="space-y-6">
       <header className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Commandes Fournisseurs</h1>
            <p className="text-slate-500">Gestion des réapprovisionnements assistée par IA.</p>
          </div>
          <button 
             onClick={handleGenerateRecommendations}
             disabled={loading}
             className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-3 rounded-xl shadow-lg shadow-brand-500/20 flex items-center gap-2 font-medium disabled:opacity-70 transition-all"
          >
             {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
             Générer Suggestions IA
          </button>
       </header>

       {!generated && !loading && (
         <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
            <ShoppingCart size={48} className="mx-auto text-slate-300 mb-4" />
            <h3 className="text-lg font-medium text-slate-600">Aucune recommandation générée</h3>
            <p className="text-slate-400 max-w-md mx-auto mt-2">Cliquez sur le bouton ci-dessus pour laisser l'IA analyser votre stock et vos ventes pour suggérer les meilleures commandes.</p>
         </div>
       )}

       {loading && (
          <div className="py-20 text-center">
             <Loader2 size={48} className="mx-auto text-brand-500 animate-spin mb-4" />
             <p className="text-slate-600 animate-pulse">L'IA analyse vos tendances de vente...</p>
          </div>
       )}

       {generated && recommendations.length > 0 && (
         <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
               <div>
                 <h2 className="font-bold text-lg text-slate-800">Bon de Commande Suggéré</h2>
                 <p className="text-sm text-slate-500">{recommendations.length} articles identifiés</p>
               </div>
               <div className="text-right">
                  <p className="text-sm text-slate-500">Coût Estimé</p>
                  <p className="text-xl font-bold text-green-600">{totalCost.toLocaleString()} FCFA</p>
               </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Produit</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Stock Actuel</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-brand-600">Qté Suggérée</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Raison (IA)</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Coût Est.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {recommendations.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-slate-900">{item.productName}</td>
                      <td className="px-6 py-4 text-slate-500">{item.currentStock}</td>
                      <td className="px-6 py-4 font-bold text-brand-600 bg-brand-50">{item.suggestedQuantity}</td>
                      <td className="px-6 py-4 text-sm text-slate-600 italic">"{item.reason}"</td>
                      <td className="px-6 py-4 text-right font-medium text-slate-700">{(item.estimatedCost).toLocaleString()} F</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end gap-4">
               <button className="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium">Ignorer</button>
               <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium shadow-sm flex items-center gap-2">
                  <Send size={18} /> Envoyer aux Fournisseurs
               </button>
            </div>
         </div>
       )}

       {generated && recommendations.length === 0 && (
         <div className="p-8 bg-green-50 text-center rounded-xl border border-green-100">
            <p className="text-green-800 font-medium">Tout semble parfait ! Aucun réapprovisionnement nécessaire pour le moment selon l'IA.</p>
         </div>
       )}
    </div>
  );
};

export default Orders;