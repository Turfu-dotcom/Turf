import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCw, CheckCircle, Search, X, Minus, Plus, Clock, History, ShoppingCart } from 'lucide-react';
import { AppData, Product } from '../types';

interface ScannerProps {
  data: AppData;
  updateData: (newData: AppData) => void;
  onScan: (sku: string) => void;
}

const Scanner: React.FC<ScannerProps> = ({ data, updateData, onScan }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [lastScanned, setLastScanned] = useState<Product | null>(null);
  const [error, setError] = useState<string>('');
  
  // History State
  const [scanHistory, setScanHistory] = useState<{ product: Product; timestamp: Date }[]>([]);

  // Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [targetProduct, setTargetProduct] = useState<Product | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsStreaming(true);
        setError('');
      }
    } catch (err) {
      setError("Impossible d'accéder à la caméra. Vérifiez les permissions.");
      console.error(err);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const simulateScan = () => {
    let productToScan: Product | null = null;

    // Fix: Always fetch the fresh product from data.inventory using ID to avoid stale state
    if (targetProduct) {
      const freshTarget = data.inventory.find(p => p.id === targetProduct.id);
      productToScan = freshTarget || targetProduct;
    } else if (data.inventory.length > 0) {
      // Otherwise simulate finding a random product
      const randomProduct = data.inventory[Math.floor(Math.random() * data.inventory.length)];
      productToScan = randomProduct;
    }

    if (productToScan) {
      setLastScanned(productToScan);
      onScan(productToScan.sku);
      
      // Add to history
      setScanHistory(prev => {
        const newItem = { product: productToScan!, timestamp: new Date() };
        return [newItem, ...prev].slice(0, 5);
      });
    }
  };

  const handleStockUpdate = (adjustment: number) => {
    if (!lastScanned) return;

    // Calculate new stock (prevent negatives)
    const newStock = Math.max(0, lastScanned.currentStock + adjustment);
    
    // Create updated product object
    const updatedProduct = { ...lastScanned, currentStock: newStock, lastUpdated: new Date().toISOString() };
    
    // Update local state for immediate feedback
    setLastScanned(updatedProduct);
    
    // Also update targetProduct if it matches, so the UI stays consistent
    if (targetProduct && targetProduct.id === lastScanned.id) {
        setTargetProduct(updatedProduct);
    }

    // Update global data
    const newInventory = data.inventory.map(p => 
        p.id === lastScanned.id ? updatedProduct : p
    );
    
    updateData({
        ...data,
        inventory: newInventory
    });
  };

  const handleOrder = () => {
    if (lastScanned) {
      alert(`Commande de réapprovisionnement ajoutée pour : ${lastScanned.name}`);
    }
  };

  const clearSearch = () => {
    setSearchTerm('');
    setTargetProduct(null);
    setShowSuggestions(false);
  };

  const filteredProducts = searchTerm.length > 0
    ? data.inventory.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    : [];

  return (
    <div className="max-w-xl mx-auto space-y-6">
       <div className="text-center">
         <h1 className="text-2xl font-bold text-slate-800">Scanner Code-Barres</h1>
         <p className="text-slate-500">Recherchez ou scannez un produit pour gérer le stock.</p>
       </div>

       {/* Search Bar */}
       <div className="relative z-20">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                <input 
                    type="text"
                    placeholder="Rechercher un produit à scanner..."
                    className="w-full pl-10 pr-10 py-3 border border-slate-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-shadow"
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setShowSuggestions(true);
                        if (e.target.value === '') setTargetProduct(null);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                />
                {searchTerm && (
                    <button 
                        onClick={clearSearch}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                        <X size={18} />
                    </button>
                )}
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && searchTerm.length > 0 && !targetProduct && (
                <div className="absolute w-full mt-1 bg-white rounded-xl shadow-lg border border-slate-100 max-h-60 overflow-y-auto">
                    {filteredProducts.map(product => (
                        <div 
                            key={product.id}
                            className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex justify-between items-center border-b border-slate-50 last:border-0"
                            onClick={() => {
                                setTargetProduct(product);
                                setSearchTerm(product.name);
                                setShowSuggestions(false);
                                setLastScanned(null);
                            }}
                        >
                            <span className="text-slate-800 font-medium">{product.name}</span>
                            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded">{product.sku}</span>
                        </div>
                    ))}
                    {filteredProducts.length === 0 && (
                        <div className="px-4 py-3 text-slate-400 text-sm">Aucun produit trouvé</div>
                    )}
                </div>
            )}
       </div>

       {/* Target Product Indicator */}
       {targetProduct && (
           <div className="bg-brand-50 border border-brand-100 text-brand-800 px-4 py-3 rounded-lg text-sm flex items-center justify-between shadow-sm animate-fade-in">
               <div className="flex items-center">
                   <div className="w-2 h-2 bg-brand-500 rounded-full mr-2 animate-pulse"></div>
                   <span>Prêt à scanner: <strong>{targetProduct.name}</strong></span>
               </div>
               <span className="text-xs bg-white px-2 py-1 rounded border border-brand-200 font-mono text-brand-600">{targetProduct.sku}</span>
           </div>
       )}

       <div className="relative bg-black rounded-2xl overflow-hidden aspect-[3/4] shadow-xl z-10">
         {!isStreaming && !error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
               <Camera size={48} className="mb-4 opacity-50" />
               <p className="mb-6">La caméra est désactivée.</p>
               <button onClick={startCamera} className="bg-brand-500 hover:bg-brand-600 px-6 py-2 rounded-full font-medium transition-colors">
                 Activer la Caméra
               </button>
            </div>
         )}
         
         {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center bg-slate-900">
               <p className="text-red-400 mb-4">{error}</p>
            </div>
         )}

         <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className={`w-full h-full object-cover ${!isStreaming ? 'hidden' : ''}`}
         />

         {/* Scan overlay */}
         {isStreaming && (
           <div className="absolute inset-0 pointer-events-none">
             <div className={`absolute top-1/2 left-10 right-10 h-0.5 shadow-[0_0_10px_rgba(239,68,68,0.8)] animate-pulse ${targetProduct ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]' : 'bg-red-500'}`}></div>
             <div className="absolute inset-0 border-[40px] border-black border-opacity-50"></div>
           </div>
         )}

         {/* Simulator Button */}
         {isStreaming && (
            <button 
              onClick={simulateScan}
              className={`absolute bottom-8 left-1/2 transform -translate-x-1/2 px-6 py-2 rounded-full shadow-lg font-bold transition-all active:scale-95 pointer-events-auto ${targetProduct ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-white text-slate-900 hover:bg-slate-100'}`}
            >
              {targetProduct ? 'Simuler Scan (Validé)' : 'Simuler un Scan'}
            </button>
         )}
       </div>

       {lastScanned && (
         <div className={`p-4 rounded-xl shadow-lg border flex flex-col sm:flex-row items-center justify-between gap-4 animate-fade-in-up ${targetProduct && targetProduct.id === lastScanned.id ? 'bg-green-50 border-green-200' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center w-full sm:w-auto">
               <div className={`p-3 rounded-full mr-4 flex-shrink-0 ${targetProduct && targetProduct.id === lastScanned.id ? 'bg-green-100 text-green-600' : 'bg-brand-100 text-brand-600'}`}>
                  <CheckCircle size={28} />
               </div>
               <div>
                  <h3 className="font-bold text-lg text-slate-800">{lastScanned.name}</h3>
                  <div className="flex items-center text-sm text-slate-600 mt-1">
                    <span className="font-medium mr-2">Stock Actuel:</span>
                    <span className="text-lg font-bold text-slate-900 bg-white px-2 rounded border border-slate-200">{lastScanned.currentStock}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">SKU: {lastScanned.sku}</p>
               </div>
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto justify-center">
               <button 
                 onClick={() => handleStockUpdate(-1)}
                 className="flex items-center justify-center w-12 h-12 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 hover:text-red-600 transition-all shadow-sm active:scale-95"
                 aria-label="Diminuer stock"
               >
                 <Minus size={20} />
               </button>
               <button 
                 onClick={() => handleStockUpdate(1)}
                 className="flex items-center justify-center w-12 h-12 rounded-lg bg-brand-600 text-white hover:bg-brand-700 hover:shadow-md transition-all shadow-sm active:scale-95"
                 aria-label="Augmenter stock"
               >
                 <Plus size={20} />
               </button>
               
               {lastScanned.currentStock <= lastScanned.minStockLevel && (
                 <button
                   onClick={handleOrder}
                   className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 hover:shadow-md transition-all shadow-sm font-medium text-sm ml-2"
                   title="Stock bas - Commander"
                 >
                   <ShoppingCart size={18} />
                   <span className="hidden sm:inline">Commander</span>
                 </button>
               )}
            </div>
         </div>
       )}

       {/* Scan History */}
       {scanHistory.length > 0 && (
         <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden animate-fade-in">
           <div className="px-4 py-3 border-b border-slate-50 bg-slate-50/50 flex items-center gap-2">
             <History size={16} className="text-slate-400" />
             <h3 className="text-sm font-semibold text-slate-600">Derniers scans</h3>
           </div>
           <ul className="divide-y divide-slate-50">
             {scanHistory.map((item, index) => (
               <li key={index} className="px-4 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                 <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                      <Clock size={14} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">{item.product.name}</p>
                      <p className="text-xs text-slate-400">{item.timestamp.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
                    </div>
                 </div>
                 <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded">
                   {item.product.sku}
                 </span>
               </li>
             ))}
           </ul>
         </div>
       )}
    </div>
  );
};

export default Scanner;