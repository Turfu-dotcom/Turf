import { Product, Sale, AppData } from '../types';

const STORAGE_KEY = 'afristock_data_v1';

const MOCK_INVENTORY: Product[] = [
  // Bières
  { id: '1', name: 'Régab 65cl', category: 'Bières', sku: '6001234567890', currentStock: 150, minStockLevel: 48, maxStockLevel: 500, costPrice: 500, sellingPrice: 900, supplier: 'SOBRAGA', lastUpdated: new Date().toISOString() },
  { id: '2', name: 'Beaufort Lager 50cl', category: 'Bières', sku: '6009876543210', currentStock: 80, minStockLevel: 24, maxStockLevel: 200, costPrice: 600, sellingPrice: 1200, supplier: 'SOBRAGA', lastUpdated: new Date().toISOString() },
  { id: '3', name: 'Castel Beer 65cl', category: 'Bières', sku: '6001122334455', currentStock: 90, minStockLevel: 36, maxStockLevel: 300, costPrice: 500, sellingPrice: 900, supplier: 'SOBRAGA', lastUpdated: new Date().toISOString() },
  { id: '4', name: '33 Export 65cl', category: 'Bières', sku: '6005566778899', currentStock: 110, minStockLevel: 40, maxStockLevel: 400, costPrice: 500, sellingPrice: 900, supplier: 'SOBRAGA', lastUpdated: new Date().toISOString() },
  { id: '5', name: 'Guinness 33cl', category: 'Bières', sku: '6009988776655', currentStock: 60, minStockLevel: 24, maxStockLevel: 150, costPrice: 700, sellingPrice: 1500, supplier: 'SOBRAGA', lastUpdated: new Date().toISOString() },
  
  // Eau
  { id: '6', name: 'Andza 1.5L', category: 'Eau', sku: '6001010101010', currentStock: 120, minStockLevel: 30, maxStockLevel: 300, costPrice: 400, sellingPrice: 1000, supplier: 'SOBRAGA', lastUpdated: new Date().toISOString() },
  { id: '7', name: 'Akewa 1.5L', category: 'Eau', sku: '6002020202020', currentStock: 45, minStockLevel: 20, maxStockLevel: 100, costPrice: 350, sellingPrice: 800, supplier: 'Akewa', lastUpdated: new Date().toISOString() },

  // Softs
  { id: '8', name: 'Djino Pamplemousse 50cl', category: 'Softs', sku: '6003030303030', currentStock: 24, minStockLevel: 24, maxStockLevel: 100, costPrice: 400, sellingPrice: 800, supplier: 'SOBRAGA', lastUpdated: new Date().toISOString() },
  { id: '9', name: 'Coca-Cola 50cl', category: 'Softs', sku: '6004040404040', currentStock: 200, minStockLevel: 50, maxStockLevel: 500, costPrice: 400, sellingPrice: 800, supplier: 'SOBRAGA', lastUpdated: new Date().toISOString() },
  { id: '10', name: 'Orangina 50cl', category: 'Softs', sku: '6005050505050', currentStock: 60, minStockLevel: 20, maxStockLevel: 120, costPrice: 450, sellingPrice: 900, supplier: 'SOBRAGA', lastUpdated: new Date().toISOString() },
  
  // Spiritueux
  { id: '11', name: 'Hennessy VS 70cl', category: 'Spiritueux', sku: '3245990000000', currentStock: 8, minStockLevel: 5, maxStockLevel: 24, costPrice: 25000, sellingPrice: 45000, supplier: 'Global Spirits', lastUpdated: new Date().toISOString() },
  { id: '12', name: 'Jack Daniels 70cl', category: 'Spiritueux', sku: '0821840900000', currentStock: 12, minStockLevel: 6, maxStockLevel: 30, costPrice: 18000, sellingPrice: 35000, supplier: 'Global Spirits', lastUpdated: new Date().toISOString() },
  
  // Champagne
  { id: '13', name: 'Moët & Chandon Impérial', category: 'Champagne', sku: '3185370000000', currentStock: 5, minStockLevel: 5, maxStockLevel: 20, costPrice: 35000, sellingPrice: 75000, supplier: 'Luxe Import', lastUpdated: new Date().toISOString() },
  { id: '14', name: 'Laurent Perrier Rosé', category: 'Champagne', sku: '3258430000000', currentStock: 3, minStockLevel: 3, maxStockLevel: 10, costPrice: 55000, sellingPrice: 120000, supplier: 'Luxe Import', lastUpdated: new Date().toISOString() },

  // Vins
  { id: '15', name: 'Baron de Madrid Rouge', category: 'Vins', sku: '8410000000000', currentStock: 24, minStockLevel: 12, maxStockLevel: 48, costPrice: 2000, sellingPrice: 4000, supplier: 'Vins du Gabon', lastUpdated: new Date().toISOString() },
];

const MOCK_SALES: Sale[] = [
  { id: 's1', productId: '1', quantity: 24, totalAmount: 21600, date: new Date(Date.now() - 86400000).toISOString() }, // Regab
  { id: 's2', productId: '11', quantity: 2, totalAmount: 90000, date: new Date(Date.now() - 86400000).toISOString() }, // Hennessy
  { id: 's3', productId: '6', quantity: 12, totalAmount: 12000, date: new Date(Date.now() - 172800000).toISOString() }, // Andza
  { id: 's4', productId: '13', quantity: 1, totalAmount: 75000, date: new Date(Date.now() - 43200000).toISOString() }, // Moet
];

export const loadData = (): AppData => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    inventory: MOCK_INVENTORY,
    sales: MOCK_SALES,
    lastSync: new Date().toISOString(),
  };
};

export const saveData = (data: AppData): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const resetData = (): AppData => {
  const initial = {
    inventory: MOCK_INVENTORY,
    sales: MOCK_SALES,
    lastSync: new Date().toISOString(),
  };
  saveData(initial);
  return initial;
};