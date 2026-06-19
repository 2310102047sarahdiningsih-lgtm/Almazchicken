export interface SalesItem {
  id: string;
  name: string;
  price: number;
  category: 'food' | 'beverage' | 'package';
  halalCertNo: string;
  isPopular?: boolean;
}

export interface Transaction {
  id: string;
  timestamp: string;
  customerName: string;
  items: { item: SalesItem; quantity: number }[];
  totalPrice: number;
  paymentMethod: 'Murabahah Cash' | 'Syariah Bank' | 'Almaz Pay' | 'Qris Syariah';
  zakatAllocation: number; // 2.5% of net profit
  purificationTax: number; // For non-sharia compliance mitigation
  status: 'Completed' | 'Pending' | 'Verifying';
}

export interface InventoryItem {
  id: string;
  name: string;
  stock: number;
  unit: string;
  status: 'Safe' | 'Low Stock' | 'Out of Stock';
  supplier: string;
  halalMUIDate: string; // Halal certificate expiration
  halalMUIID: string;
  isCriticalHalal: boolean; // items like meat require strict verification
}

export interface ShariaAuditTask {
  id: string;
  category: 'Supply Chain' | 'Cooking Process' | 'Financial & Pricing' | 'Social Responsibility';
  task: string;
  description: string;
  isChecked: boolean;
  auditorRemarks?: string;
  updatedAt: string;
}

export interface ShariaFinancingContract {
  id: string;
  investorName: string;
  principalAmount: number;
  durationMonths: number;
  rateType: 'Mudharabah' | 'Murabahah';
  profitRatioOwner: number; // percentage (e.g., 60 for owner, 40 for investor)
  profitRatioInvestor: number;
  commodityCost?: number; // for Murabahah
  sellingPrice?: number; // for Murabahah cost+markup
  status: 'Draft' | 'Active' | 'Settled';
  createdAt: string;
}

export interface AIAdviceResponse {
  advice: string;
  score: number;
  actionItems: string[];
  zakatEstimate: number;
}
