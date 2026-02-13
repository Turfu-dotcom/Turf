import { GoogleGenAI, Type } from "@google/genai";
import { Product, Sale, OrderRecommendation } from '../types';

// Initialize Gemini Client
// In a real app, ensure API_KEY is set in environment.
// For this demo, we assume process.env.API_KEY is available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

// Helper to clean JSON string from Markdown code blocks
const cleanJsonString = (str: string): string => {
  if (!str) return '[]';
  // Remove ```json ... ``` or ``` ... ``` wrappers
  let cleaned = str.replace(/```json/g, '').replace(/```/g, '');
  return cleaned.trim();
};

export const analyzeStockForOrders = async (inventory: Product[], sales: Sale[]): Promise<OrderRecommendation[]> => {
  if (!process.env.API_KEY) {
    console.warn("API Key missing for Gemini.");
    // Fallback simple logic if no API key
    return inventory
      .filter(p => p.currentStock <= p.minStockLevel)
      .map(p => {
        const quantityNeeded = Math.max(0, p.maxStockLevel - p.currentStock);
        return {
          productId: p.id,
          productName: p.name,
          currentStock: p.currentStock,
          suggestedQuantity: quantityNeeded,
          reason: "Stock critique (Mode hors ligne/Sans IA)",
          estimatedCost: quantityNeeded * p.costPrice
        };
      })
      .filter(r => r.suggestedQuantity > 0);
  }

  try {
    const prompt = `
      Agis comme un expert en gestion de stock pour un bar en Afrique.
      Analyse l'inventaire et les ventes suivantes pour suggérer des commandes.
      Inventaire actuel: ${JSON.stringify(inventory.map(p => ({name: p.name, current: p.currentStock, min: p.minStockLevel, max: p.maxStockLevel, cost: p.costPrice})))}
      Ventes récentes: ${JSON.stringify(sales.slice(0, 20))}
      
      Règles:
      1. Suggère de commander si le stock est proche du min ou s'il y a une tendance de vente forte.
      2. Ne dépasse pas le niveau max.
      3. Donne une raison brève en français.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              productName: { type: Type.STRING },
              suggestedQuantity: { type: Type.NUMBER },
              reason: { type: Type.STRING },
              estimatedCost: { type: Type.NUMBER }
            }
          }
        }
      }
    });

    const cleanedText = cleanJsonString(response.text || '[]');
    const rawRecommendations = JSON.parse(cleanedText);
    
    // Map back to our internal structure including IDs
    const recommendations: OrderRecommendation[] = rawRecommendations.map((rec: any) => {
      const product = inventory.find(p => p.name === rec.productName);
      return {
        productId: product?.id || 'unknown',
        productName: rec.productName,
        currentStock: product?.currentStock || 0,
        suggestedQuantity: Number(rec.suggestedQuantity) || 0,
        reason: rec.reason,
        estimatedCost: Number(rec.estimatedCost) || 0
      };
    });

    return recommendations;

  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return [];
  }
};

export const analyzeInvoiceImage = async (base64Image: string): Promise<any> => {
    if (!process.env.API_KEY) return null;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: {
                parts: [
                    { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
                    { text: "Extrais les données de cette facture fournisseur: Date, Nom du fournisseur, Liste des articles (nom, quantité, prix unitaire), Total. Retourne un JSON." }
                ]
            },
            config: {
                responseMimeType: "application/json"
            }
        });
        const cleanedText = cleanJsonString(response.text || '{}');
        return JSON.parse(cleanedText);
    } catch (e) {
        console.error("Invoice analysis failed", e);
        return null;
    }
}