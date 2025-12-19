import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, FlatList, Modal, ScrollView, Alert, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Plus, Trash2, Camera, ChevronDown, CheckCircle, Circle, AlertTriangle, Package, Leaf, Beef, Snowflake, Milk, MoreHorizontal } from 'lucide-react-native';
import { api } from '../../services/api';
import { Ingredient, ShoppingItem } from '../../types';

type CategoryType = 'produce' | 'meat' | 'dairy' | 'pantry' | 'frozen' | 'other';

const CATEGORY_CONFIG: Record<CategoryType, { color: string; icon: any; label: string; bg: string }> = {
  produce: { color: '#16a34a', bg: '#dcfce7', icon: Leaf, label: 'Produce' },
  meat: { color: '#e11d48', bg: '#ffe4e6', icon: Beef, label: 'Meat' },
  dairy: { color: '#d97706', bg: '#fef3c7', icon: Milk, label: 'Dairy' },
  pantry: { color: '#ea580c', bg: '#ffedd5', icon: Package, label: 'Pantry' },
  frozen: { color: '#0ea5e9', bg: '#e0f2fe', icon: Snowflake, label: 'Frozen' },
  other: { color: '#64748b', bg: '#f1f5f9', icon: MoreHorizontal, label: 'Other' },
};

export default function InventoryScreen() {
  const [activeTab, setActiveTab] = useState<'stock' | 'shop'>('stock');
  const [items, setItems] = useState<Ingredient[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  
  // New Item State
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('');
  const [newItemCat, setNewItemCat] = useState<CategoryType>('produce');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [inv, shop] = await Promise.all([api.inventory.get(), api.shoppingList.get()]);
    setItems(inv);
    setShoppingList(shop);
  };

  const addItem = async () => {
    if (!newItemName) return;
    
    if (activeTab === 'stock') {
        const newItem: Ingredient = {
            id: Date.now().toString(),
            name: newItemName,
            quantity: newItemQty || '1 unit',
            category: newItemCat,
            expiryDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0] // Default 7 days
        };
        const updated = [newItem, ...items];
        setItems(updated);
        await api.inventory.sync(updated);
    } else {
        const newItem: ShoppingItem = {
            id: Date.now().toString(),
            name: newItemName,
            quantity: newItemQty || '1 unit',
            category: newItemCat,
            checked: false
        };
        const updated = [newItem, ...shoppingList];
        setShoppingList(updated);
        await api.shoppingList.sync(updated);
    }
    
    setModalVisible(false);
    setNewItemName('');
    setNewItemQty('');
  };

  const deleteItem = async (id: string) => {
      if (activeTab === 'stock') {
          const updated = items.filter(i => i.id !== id);
          setItems(updated);
          await api.inventory.sync(updated);
      } else {
          const updated = shoppingList.filter(i => i.id !== id);
          setShoppingList(updated);
          await api.shoppingList.sync(updated);
      }
  };

  const toggleCheck = async (id: string) => {
      const updated = shoppingList.map(i => i.id === id ? { ...i, checked: !i.checked } : i);
      setShoppingList(updated);
      await api.shoppingList.sync(updated);
  };

  const filteredItems = items.filter(i => i.name.toLowerCase().includes(search.toLowerCase()));
  const filteredShopping = shoppingList.filter(i => i.name.toLowerCase().includes(search.toLowerCase()));

  const renderStockItem = ({ item }: { item: Ingredient }) => {
    const config = CATEGORY_CONFIG[item.category as CategoryType] || CATEGORY_CONFIG.other;
    const Icon = config.icon;
    const daysLeft = Math.ceil((new Date(item.expiryDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
    
    return (
      <View className="bg-white p-4 rounded-[1.5rem] mb-3 border border-slate-100 flex-row items-center gap-4 shadow-sm">
        <View className="w-14 h-14 rounded-2xl items-center justify-center" style={{ backgroundColor: config.bg }}>
           <Icon size={24} color={config.color} />
        </View>
        <View className="flex-1">
           <Text className="font-bold text-slate-900 text-base">{item.name}</Text>
           <View className="flex-row items-center gap-2 mt-1">
              <Text className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md">{item.quantity}</Text>
              <View className={`px-2 py-0.5 rounded-md ${daysLeft <= 3 ? 'bg-rose-100' : 'bg-slate-50'}`}>
                 <Text className={`text-xs font-bold ${daysLeft <= 3 ? 'text-rose-600' : 'text-slate-400'}`}>
                    {daysLeft < 0 ? 'Expired' : `${daysLeft}d left`}
                 </Text>
              </View>
           </View>
        </View>
        <TouchableOpacity onPress={() => deleteItem(item.id)} className="p-3 bg-slate-50 rounded-xl">
           <Trash2 size={18} color="#cbd5e1" />
        </TouchableOpacity>
      </View>
    );
  };

  const renderShopItem = ({ item }: { item: ShoppingItem }) => {
    const config = CATEGORY_CONFIG[item.category as CategoryType] || CATEGORY_CONFIG.other;
    
    return (
      <TouchableOpacity 
        onPress={() => toggleCheck(item.id)}
        className={`p-4 rounded-[1.5rem] mb-3 border flex-row items-center gap-4 shadow-sm transition-all ${item.checked ? 'bg-emerald-50/50 border-emerald-100' : 'bg-white border-slate-100'}`}
      >
        <View>
            {item.checked ? <CheckCircle size={24} color="#10b981" weight="fill" /> : <Circle size={24} color="#cbd5e1" />}
        </View>
        <View className="flex-1">
           <Text className={`font-bold text-base ${item.checked ? 'text-emerald-800 line-through' : 'text-slate-900'}`}>{item.name}</Text>
           <Text className={`text-xs font-medium ${item.checked ? 'text-emerald-600' : 'text-slate-400'}`}>{item.quantity} • {config.label}</Text>
        </View>
        <TouchableOpacity onPress={() => deleteItem(item.id)} className="p-2">
           <Trash2 size={18} color="#e2e8f0" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-slate-50">
       <View className="px-5 pt-4 pb-2 bg-slate-50 z-10">
          <View className="flex-row justify-between items-center mb-4">
             <Text className="text-3xl font-extrabold text-slate-900">Kitchen</Text>
             <TouchableOpacity className="w-10 h-10 bg-slate-100 rounded-full items-center justify-center border border-slate-200">
                <Camera size={20} color="#64748b" />
             </TouchableOpacity>
          </View>

          {/* Search */}
          <View className="bg-white border border-slate-200 rounded-2xl flex-row items-center px-4 h-12 mb-4 shadow-sm">
             <Search size={20} color="#94a3b8" />
             <TextInput 
                className="flex-1 ml-3 font-semibold text-slate-700"
                placeholder={activeTab === 'stock' ? "Search pantry..." : "Search list..."}
                placeholderTextColor="#94a3b8"
                value={search}
                onChangeText={setSearch}
             />
          </View>

          {/* Tabs */}
          <View className="flex-row bg-slate-200/50 p-1 rounded-2xl mb-2">
             <TouchableOpacity 
               onPress={() => setActiveTab('stock')}
               className={`flex-1 py-3 rounded-xl items-center ${activeTab === 'stock' ? 'bg-white shadow-sm' : ''}`}
             >
                <Text className={`font-bold text-sm ${activeTab === 'stock' ? 'text-emerald-700' : 'text-slate-500'}`}>Pantry</Text>
             </TouchableOpacity>
             <TouchableOpacity 
               onPress={() => setActiveTab('shop')}
               className={`flex-1 py-3 rounded-xl items-center ${activeTab === 'shop' ? 'bg-white shadow-sm' : ''}`}
             >
                <Text className={`font-bold text-sm ${activeTab === 'shop' ? 'text-emerald-700' : 'text-slate-500'}`}>Restock</Text>
             </TouchableOpacity>
          </View>
       </View>

       {activeTab === 'stock' ? (
          <FlatList 
            data={filteredItems}
            renderItem={renderStockItem}
            keyExtractor={i => i.id}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
            ListEmptyComponent={
                <View className="items-center justify-center py-20">
                    <Package size={48} color="#e2e8f0" />
                    <Text className="text-slate-400 font-bold mt-4">Pantry is empty</Text>
                </View>
            }
          />
       ) : (
          <FlatList 
            data={filteredShopping}
            renderItem={renderShopItem}
            keyExtractor={i => i.id}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
            ListEmptyComponent={
                <View className="items-center justify-center py-20">
                    <CheckCircle size={48} color="#e2e8f0" />
                    <Text className="text-slate-400 font-bold mt-4">All caught up!</Text>
                </View>
            }
          />
       )}

       {/* FAB */}
       <TouchableOpacity 
         onPress={() => setModalVisible(true)}
         className="absolute bottom-24 right-5 w-16 h-16 bg-slate-900 rounded-full shadow-2xl items-center justify-center"
         style={{ shadowColor: '#0f172a', shadowOpacity: 0.4, shadowRadius: 10, elevation: 8 }}
       >
          <Plus size={32} color="white" />
       </TouchableOpacity>

       {/* Add Item Modal */}
       <Modal
         animationType="slide"
         transparent={true}
         visible={modalVisible}
         onRequestClose={() => setModalVisible(false)}
       >
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end bg-black/50">
             <View className="bg-white rounded-t-[2.5rem] p-6 pb-10">
                <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-6" />
                <Text className="text-2xl font-extrabold text-slate-900 mb-6">
                    {activeTab === 'stock' ? 'Add to Pantry' : 'Add to List'}
                </Text>

                <View className="gap-4">
                   <View className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
                      <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1 ml-1">Name</Text>
                      <TextInput 
                        className="text-xl font-bold text-slate-900 p-0"
                        placeholder="e.g. Avocados"
                        value={newItemName}
                        onChangeText={setNewItemName}
                        autoFocus
                      />
                   </View>

                   <View className="flex-row gap-4">
                      <View className="flex-1 bg-slate-50 p-4 rounded-3xl border border-slate-100">
                        <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1 ml-1">Qty</Text>
                        <TextInput 
                            className="text-lg font-bold text-slate-900 p-0"
                            placeholder="e.g. 2 pcs"
                            value={newItemQty}
                            onChangeText={setNewItemQty}
                        />
                      </View>
                      <View className="flex-1 bg-slate-50 p-4 rounded-3xl border border-slate-100 justify-center">
                         <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1 ml-1">Category</Text>
                         {/* Simple visual selector placeholder since strict select is hard in native without libs */}
                         <TouchableOpacity className="flex-row items-center justify-between">
                            <Text className="text-lg font-bold text-slate-900 capitalize">{newItemCat}</Text>
                            <ChevronDown size={20} color="#94a3b8" />
                         </TouchableOpacity>
                      </View>
                   </View>
                   
                   <TouchableOpacity onPress={addItem} className="bg-emerald-600 py-4 rounded-2xl mt-2 shadow-xl shadow-emerald-200">
                      <Text className="text-white font-bold text-center text-lg">Add Item</Text>
                   </TouchableOpacity>
                </View>
             </View>
          </KeyboardAvoidingView>
       </Modal>
    </SafeAreaView>
  );
}