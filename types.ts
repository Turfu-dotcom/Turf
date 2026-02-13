import React from 'react';

export type Category = 'Bières' | 'Vins' | 'Spiritueux' | 'Champagne' | 'Softs' | 'Mixers' | 'Eau';

export interface Product {
  id: string;
  name: string;
  category: Category;
  sku: string; // Barcode
  currentStock: number;
  minStockLevel: number; // Reorder point
  maxStockLevel: number;
  costPrice: number; // Prix d'achat
  sellingPrice: number; // Prix de vente
  supplier: string;
  lastUpdated: string;
}

export interface Sale {
  id: string;
  productId: string;
  quantity: number;
  totalAmount: number;
  date: string;
}

export interface OrderRecommendation {
  productId: string;
  productName: string;
  currentStock: number;
  suggestedQuantity: number;
  reason: string;
  estimatedCost: number;
}

export interface AppData {
  inventory: Product[];
  sales: Sale[];
  lastSync: string;
}

export interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
}