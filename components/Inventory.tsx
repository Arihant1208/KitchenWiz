import React, { useState } from 'react';
import { Camera, Plus, Trash2, AlertTriangle, Search, ShoppingCart, CheckCircle, Circle, ArrowRight, Wand2, Edit3, X, ChevronDown, Utensils } from 'lucide-react';
import { Ingredient, ShoppingItem, MealPlanDay } from '../types';
import { parseReceiptImage, generateShoppingList } from '../services/geminiService';
import { Button } from './ui/Button';

interface InventoryProps {
  items: Ingredient[];
  setItems: React.Dispatch<React.SetStateAction<Ingredient[]>>;
  shoppingList: ShoppingItem[];
  setShoppingList: React.Dispatch<React.SetStateAction<ShoppingItem[]>>;
  mealPlan: MealPlanDay[];
}

export const Inventory: React.FC<InventoryProps> = ({ items, setItems, shoppingList, setShoppingList, mealPlan }) => {
  const [activeTab, setActiveTab] = useState<'stock' | 'shopping'>('stock');
  const [isScanning, setIsScanning] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Sheet States
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Ingredient | null>(null);

  // Form State
  const [newItem, setNewItem] = useState({
    name: '',
    quantity: '',
    category: 'produce' as Ingredient['category'],
    expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const result = reader.result as string;
        const matches = result.match(/^data:(.+);base64,(.+)$/);
        
        if (!matches || matches.length !== 3) throw new Error("Invalid file format");

        const mimeType = matches[1];
        const base64 = matches[2];

        const newItems = await parseReceiptImage(base64, mimeType);
        setItems(prev => [...prev, ...newItems]);
      } catch (error) {
        console.error(error);
        alert("Failed to scan receipt. Please ensure the image/PDF is clear.");
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const removeItem = (id: string) => setItems(prev => prev.filter(i => i.id !== id));

  const handleAddItem = () => {
    if (!newItem.name.trim() || !newItem.quantity.trim()) return;

    const item: Ingredient = {
      id: Math.random().toString(36).substring(7),
      name: newItem.name,
      quantity: newItem.quantity,
      category: newItem.category,
      expiryDate: newItem.expiryDate
    };

    setItems(prev => [item, ...prev]);
    setIsAddSheetOpen(false);
    setNewItem({
      name: '',
      quantity: '',
      category: 'produce',
      expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
  };

  const saveEdit = () => {
    if (!editingItem) return;
    setItems(prev => prev.map(i => i.id === editingItem.id ? editingItem : i));
    setEditingItem(null);
  };

  const getDaysUntilExpiry = (dateStr: string) => {
    const diff = new Date(dateStr).getTime() - new Date().getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  };

  const filteredItems = items.filter(i => 
    i.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCategoryColor = (cat: string) => {
    switch(cat) {
      case 'produce': return 'bg-green-100 text-green-700';
      case 'meat': return 'bg-rose-100 text-rose-700';
      case 'dairy': return 'bg-amber-100 text-amber-700';
      case 'pantry': return 'bg-orange-100 text-orange-700';
      case 'frozen': return 'bg-sky-100 text-sky-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const handleGenerateShoppingList = async () => {
    if (mealPlan.length === 0) {
      alert("Please generate a meal plan first!");
      return;
    }
    setIsGenerating(true);
    try {
      const newList = await generateShoppingList(items, mealPlan);
      setShoppingList(prev => [...prev, ...newList]);
    } catch (e) {
      alert("Failed to generate list");
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleCheck = (id: string) => {
    setShoppingList(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const removeShoppingItem = (id: string) => {
    setShoppingList(prev => prev.filter(item => item.id !== id));
  };

  const moveCheckedToStock = () => {
    const checked = shoppingList.filter(i => i.checked);
    if (checked.length === 0) return;

    const today = new Date();
    const defaultExpiry = new Date(today.setDate(today.getDate() + 7)).toISOString().split('T')[0];

    const newStockItems: Ingredient[] = checked.map(item => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      category: item.category,
      expiryDate: defaultExpiry
    }));

    setItems(prev => [...prev, ...newStockItems]);
    setShoppingList(prev => prev.filter(i => !i.checked));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header & Tabs */}
      <div className="sticky top-0 bg-slate-50/95 backdrop-blur-md z-10 py-2 -mx-5 px-5 border-b border-slate-200/50">
        <div className="flex items-center justify-between mb-4 mt-2">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Kitchen</h2>
          <div className="flex gap-2">
             {activeTab === 'stock' && (
               <>
                 <label className="cursor-pointer active:scale-90 transition-transform">
                   <input type="file" accept="image/*,application/pdf" className="hidden" onChange={handleFileUpload} />
                   <div className={`w-11 h-11 rounded-full flex items-center justify-center shadow-sm ${isScanning ? 'bg-slate-100' : 'bg-white text-emerald-600 border border-slate-100'}`}>
                      {isScanning ? (
                        <div className="w-5 h-5 border-2 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
                      ) : (
                        <Camera size={20} />
                      )}
                   </div>
                 </label>
                 <button 
                   onClick={() => setIsAddSheetOpen(true)}
                   className="w-11 h-11 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-lg shadow-slate-300 active:scale-90 transition-transform"
                 >
                   <Plus size={22} />
                 </button>
               </>
             )}
          </div>
        </div>

        <div className="bg-slate-200/50 p-1.5 rounded-2xl flex relative">
          <button 
            onClick={() => setActiveTab('stock')}
            className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300 ${
              activeTab === 'stock' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            My Stock
          </button>
          <button 
             onClick={() => setActiveTab('shopping')}
             className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300 ${
               activeTab === 'shopping' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
             }`}
          >
            Shopping List
          </button>
        </div>
      </div>

      {activeTab === 'stock' ? (
        <>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-emerald-500" size={20} />
            <input 
              type="text" 
              placeholder="Search ingredients..." 
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-slate-100 shadow-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all font-medium text-slate-700 placeholder:text-slate-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="space-y-3 pb-24">
            {filteredItems.length === 0 ? (
              <div className="text-center py-20 flex flex-col items-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                    <Utensils className="text-slate-300" size={24} />
                </div>
                <p className="text-slate-400 font-medium">No items found.</p>
              </div>
            ) : (
              filteredItems.map(item => {
                const daysLeft = getDaysUntilExpiry(item.expiryDate);
                const isExpiring = daysLeft <= 3;

                return (
                  <div key={item.id} className="bg-white p-4 rounded-[1.5rem] shadow-sm border border-slate-100 flex items-center gap-4 active:scale-[0.98] transition-transform duration-200">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-sm font-bold uppercase shrink-0 ${getCategoryColor(item.category)}`}>
                      {item.category.substring(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0 py-1">
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-slate-900 truncate text-base">{item.name}</h3>
                        {isExpiring && <AlertTriangle size={16} className="text-amber-500 shrink-0 ml-2" />}
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <p className="text-sm text-slate-500 font-medium">{item.quantity}</p>
                        <p className={`text-xs font-bold px-2 py-0.5 rounded-md ${isExpiring ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-400'}`}>
                          {daysLeft < 0 ? 'Expired' : `${daysLeft} days`}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 pl-2 border-l border-slate-50">
                       <button onClick={() => setEditingItem(item)} className="p-2 text-slate-300 hover:text-emerald-600 rounded-xl hover:bg-emerald-50 transition-colors">
                          <Edit3 size={18} />
                       </button>
                       <button onClick={() => removeItem(item.id)} className="p-2 text-slate-300 hover:text-red-500 rounded-xl hover:bg-red-50 transition-colors">
                          <Trash2 size={18} />
                       </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        <div className="flex flex-col min-h-[50vh] pb-32">
          {shoppingList.length === 0 && !isGenerating ? (
            <div className="text-center py-20 flex flex-col items-center">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-slate-100">
                 <ShoppingCart size={40} className="text-emerald-100" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">List is empty</h3>
              <p className="text-slate-500 max-w-[200px] mb-8 text-sm leading-relaxed">
                Generate a shopping list based on your weekly meal plan.
              </p>
              <Button onClick={handleGenerateShoppingList} isLoading={isGenerating}>
                 <Wand2 size={18} className="mr-2" />
                 Auto-Generate
              </Button>
            </div>
          ) : (
            <>
               <div className="flex justify-between items-center mb-4 px-2">
                 <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{shoppingList.filter(i => i.checked).length} / {shoppingList.length} checked</span>
                 <button onClick={handleGenerateShoppingList} disabled={isGenerating} className="text-emerald-600 text-xs font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1.5 rounded-full active:opacity-70">
                   {isGenerating ? 'Generating...' : <><Wand2 size={12}/> Refresh List</>}
                 </button>
               </div>
               
               <div className="space-y-3">
                 {shoppingList.map(item => (
                   <div 
                     key={item.id} 
                     className={`p-4 rounded-[1.5rem] border flex items-center gap-4 transition-all duration-300 active:scale-[0.98] cursor-pointer ${
                       item.checked 
                         ? 'bg-emerald-50/50 border-emerald-100 opacity-60' 
                         : 'bg-white border-slate-100 shadow-sm'
                     }`}
                     onClick={() => toggleCheck(item.id)}
                   >
                     <div className={`flex-shrink-0 transition-colors ${item.checked ? 'text-emerald-500' : 'text-slate-200'}`}>
                       {item.checked ? <CheckCircle size={26} className="fill-current" /> : <Circle size={26} strokeWidth={1.5} />}
                     </div>
                     <div className="flex-1 min-w-0">
                       <h3 className={`font-bold text-base ${item.checked ? 'text-emerald-800 line-through decoration-emerald-300' : 'text-slate-800'}`}>
                         {item.name}
                       </h3>
                       <p className={`text-xs font-medium ${item.checked ? 'text-emerald-600' : 'text-slate-400'}`}>
                         {item.quantity} • {item.category}
                       </p>
                     </div>
                     <button 
                       onClick={(e) => { e.stopPropagation(); removeShoppingItem(item.id); }} 
                       className="p-3 -mr-2 text-slate-300 hover:text-red-500 transition-colors"
                     >
                       <Trash2 size={18} />
                     </button>
                   </div>
                 ))}
               </div>
            </>
          )}
        </div>
      )}
      
      {/* Floating Action for Shopping List */}
      {activeTab === 'shopping' && shoppingList.some(i => i.checked) && (
        <div className="fixed bottom-28 left-5 right-5 z-30 animate-in slide-in-from-bottom-10 fade-in duration-300">
           <Button onClick={moveCheckedToStock} className="w-full shadow-xl shadow-emerald-200/50 py-4 text-base rounded-2xl">
             <ArrowRight size={20} className="mr-2" />
             Add Checked to Stock
           </Button>
        </div>
      )}

      {/* Add Item Bottom Sheet */}
      <div 
        className={`fixed inset-0 z-50 transition-all duration-500 ${isAddSheetOpen ? 'bg-slate-900/60 backdrop-blur-sm' : 'pointer-events-none bg-transparent delay-100'}`}
        onClick={() => setIsAddSheetOpen(false)}
      >
        <div 
          className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-[2.5rem] p-6 pb-safe-bottom transition-transform duration-500 cubic-bezier(0.32, 0.72, 0, 1) shadow-2xl ${isAddSheetOpen ? 'translate-y-0' : 'translate-y-full'}`}
          onClick={e => e.stopPropagation()}
        >
          <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-8" />
          <h3 className="text-2xl font-extrabold text-slate-900 mb-6 px-1">Add to Stock</h3>
          
          <div className="space-y-6 pb-10">
            <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Item Name</label>
              <input 
                autoFocus={isAddSheetOpen}
                type="text"
                placeholder="e.g. Avocado"
                value={newItem.name}
                onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                className="w-full bg-transparent border-none focus:ring-0 p-0 text-xl font-bold text-slate-900 placeholder:text-slate-300"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Quantity</label>
                <input 
                  type="text"
                  placeholder="2 pcs"
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({...newItem, quantity: e.target.value})}
                  className="w-full bg-transparent border-none focus:ring-0 p-0 text-lg font-bold text-slate-900 placeholder:text-slate-300"
                />
              </div>
              <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 relative">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Category</label>
                <select
                    value={newItem.category}
                    onChange={(e) => setNewItem({...newItem, category: e.target.value as any})}
                    className="w-full bg-transparent border-none focus:ring-0 p-0 text-lg font-bold text-slate-900 appearance-none relative z-10"
                  >
                    <option value="produce">Produce</option>
                    <option value="dairy">Dairy</option>
                    <option value="meat">Meat</option>
                    <option value="pantry">Pantry</option>
                    <option value="frozen">Frozen</option>
                    <option value="other">Other</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 mt-2 text-slate-400 pointer-events-none" size={20} />
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Expiry Date</label>
              <input 
                type="date"
                value={newItem.expiryDate} 
                onChange={(e) => setNewItem({...newItem, expiryDate: e.target.value})}
                className="w-full bg-transparent border-none focus:ring-0 p-0 text-lg font-bold text-slate-900"
              />
            </div>
            
            <Button onClick={handleAddItem} className="w-full py-4 text-base mt-2 rounded-2xl shadow-xl">Add Item</Button>
          </div>
        </div>
      </div>

      {/* Edit Item Bottom Sheet */}
      <div 
        className={`fixed inset-0 z-50 transition-all duration-500 ${editingItem ? 'bg-slate-900/60 backdrop-blur-sm' : 'pointer-events-none bg-transparent delay-100'}`}
        onClick={() => setEditingItem(null)}
      >
        <div 
          className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-[2.5rem] p-6 pb-safe-bottom transition-transform duration-500 cubic-bezier(0.32, 0.72, 0, 1) shadow-2xl ${editingItem ? 'translate-y-0' : 'translate-y-full'}`}
          onClick={e => e.stopPropagation()}
        >
          <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-8" />
          <h3 className="text-2xl font-extrabold text-slate-900 mb-6 px-1">Edit Item</h3>
          
          {editingItem && (
            <div className="space-y-6 pb-10">
              <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Item Name</label>
                <input 
                  type="text"
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({...editingItem, name: e.target.value})}
                  className="w-full bg-transparent border-none focus:ring-0 p-0 text-xl font-bold text-slate-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Quantity</label>
                  <input 
                    type="text"
                    value={editingItem.quantity}
                    onChange={(e) => setEditingItem({...editingItem, quantity: e.target.value})}
                    className="w-full bg-transparent border-none focus:ring-0 p-0 text-lg font-bold text-slate-900"
                  />
                </div>
                <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 relative">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Category</label>
                    <select
                      value={editingItem.category}
                      onChange={(e) => setEditingItem({...editingItem, category: e.target.value as any})}
                      className="w-full bg-transparent border-none focus:ring-0 p-0 text-lg font-bold text-slate-900 appearance-none relative z-10"
                    >
                      <option value="produce">Produce</option>
                      <option value="dairy">Dairy</option>
                      <option value="meat">Meat</option>
                      <option value="pantry">Pantry</option>
                      <option value="frozen">Frozen</option>
                      <option value="other">Other</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 mt-2 text-slate-400 pointer-events-none" size={20} />
                </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Expiry Date</label>
                <input 
                  type="date"
                  value={editingItem.expiryDate.split('T')[0]} 
                  onChange={(e) => setEditingItem({...editingItem, expiryDate: e.target.value})}
                  className="w-full bg-transparent border-none focus:ring-0 p-0 text-lg font-bold text-slate-900"
                />
              </div>
              <Button onClick={saveEdit} className="w-full py-4 text-base mt-2 rounded-2xl shadow-xl">Save Changes</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};