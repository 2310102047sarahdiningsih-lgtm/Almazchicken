import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import OverviewView from "./components/OverviewView";
import SalesView from "./components/SalesView";
import ShariaFinanceView from "./components/ShariaFinanceView";
import AIInsightsView from "./components/AIInsightsView";
import InventoryView from "./components/InventoryView";
import AuditSyariahView from "./components/AuditSyariahView";
import SettingsView from "./components/SettingsView";

import { 
  initialSalesItems, 
  initialTransactions, 
  initialInventory, 
  initialAuditTasks, 
  initialFinancingContracts 
} from "./data";
import { Transaction, InventoryItem, ShariaAuditTask, ShariaFinancingContract } from "./types";

export default function App() {
  const [activeMenu, setActiveMenu] = useState<string>("overview");

  // State Management for entire App
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [auditTasks, setAuditTasks] = useState<ShariaAuditTask[]>(initialAuditTasks);
  const [contracts, setContracts] = useState<ShariaFinancingContract[]>(initialFinancingContracts);
  const [salesItems, setSalesItems] = useState(initialSalesItems);

  // Unified score calculators
  const totalAudits = auditTasks.length;
  const passedAudits = auditTasks.filter(t => t.isChecked).length;
  const auditScore = Math.round((passedAudits / (totalAudits || 1)) * 100);

  // Core Mutation Handlers
  const handleAddTransaction = (newTx: Transaction) => {
    setTransactions([newTx, ...transactions]);
    
    // Auto-update critical ingredients on payment completion in a simulated way
    if (newTx.items && newTx.items.length > 0) {
      setInventory(prevInv => {
        return prevInv.map(invItem => {
          // If selling Paket Chicken, let's decrement raw chicken stock
          if (invItem.id === "inv1") {
            const chickenQty = newTx.items.reduce((sum, cartItem) => {
              if (cartItem.item.category === "food" || cartItem.item.category === "package") {
                return sum + cartItem.quantity;
              }
              return sum;
            }, 0);
            const nextStock = Math.max(0, invItem.stock - chickenQty);
            return {
              ...invItem,
              stock: nextStock,
              status: nextStock === 0 ? "Out of Stock" : nextStock <= 15 ? "Low Stock" : "Safe"
            };
          }
          return invItem;
        });
      });
    }
  };

  const handleAddInventoryItem = (newItem: InventoryItem) => {
    setInventory([...inventory, newItem]);
  };

  const handleUpdateStock = (id: string, newAmount: number) => {
    setInventory(prev => prev.map(item => {
      if (item.id === id) {
        return {
          ...item,
          stock: newAmount,
          status: newAmount === 0 ? "Out of Stock" : newAmount <= 15 ? "Low Stock" : "Safe"
        };
      }
      return item;
    }));
  };

  const handleToggleAuditTask = (id: string) => {
    setAuditTasks(prev => prev.map(task => {
      if (task.id === id) {
        const nextState = !task.isChecked;
        return {
          ...task,
          isChecked: nextState,
          updatedAt: new Date().toISOString().slice(0, 10)
        };
      }
      return task;
    }));
  };

  const handleAddAuditTask = (newTask: ShariaAuditTask) => {
    setAuditTasks([...auditTasks, newTask]);
  };

  const handleAddContract = (newContract: ShariaFinancingContract) => {
    setContracts([newContract, ...contracts]);
  };

  // Tab router
  const renderActiveView = () => {
    switch (activeMenu) {
      case "overview":
        return (
          <OverviewView 
            transactions={transactions} 
            inventory={inventory} 
            auditTasks={auditTasks}
            onNavigate={(menu) => setActiveMenu(menu)}
            onUpdateStock={handleUpdateStock}
            onToggleTask={handleToggleAuditTask}
          />
        );
      case "sales":
        return (
          <SalesView 
            salesItems={salesItems}
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
          />
        );
      case "sharia":
        return (
          <ShariaFinanceView 
            contracts={contracts}
            onAddContract={handleAddContract}
          />
        );
      case "insights":
        return (
          <AIInsightsView 
            transactions={transactions}
            inventory={inventory}
            auditTasks={auditTasks}
          />
        );
      case "inventory":
        return (
          <InventoryView 
            inventory={inventory}
            onAddInventoryItem={handleAddInventoryItem}
            onUpdateStock={handleUpdateStock}
          />
        );
      case "audit":
        return (
          <AuditSyariahView 
            auditTasks={auditTasks}
            onToggleTask={handleToggleAuditTask}
            onAddAuditTask={handleAddAuditTask}
          />
        );
      case "settings":
        return <SettingsView />;
      default:
        return (
          <div className="py-12 text-center text-zinc-500 text-xs italic">
            Fitur sedang dikembangkan oleh tim developer Tazkia.
          </div>
        );
    }
  };

  return (
    <div className="flex bg-[#fbfbfa] min-h-screen font-sans antialiased text-zinc-800">
      
      {/* Sidebar Navigation */}
      <Sidebar activeMenu={activeMenu} setActiveMenu={setActiveMenu} />

      {/* Main Workspace Frame container */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header bar */}
        <Header activeMenu={activeMenu} auditScore={auditScore} />

        {/* Dynamic Inner Tab Workspace */}
        <main className="flex-1 p-8 w-full max-w-7xl mx-auto space-y-6">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
}
