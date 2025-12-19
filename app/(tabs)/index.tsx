import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ShoppingBag, AlertCircle, Clock, Leaf, Package, ChevronRight, Flame, Dumbbell } from 'lucide-react-native';
import { api } from '../../services/api';
import { Ingredient, UserProfile, MealPlanDay } from '../../types';
import Svg, { Circle } from 'react-native-svg';
import { useRouter } from 'expo-router';

export default function DashboardScreen() {
  const router = useRouter();
  const [inventory, setInventory] = useState<Ingredient[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [mealPlan, setMealPlan] = useState<MealPlanDay[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const [inv, usr, mp] = await Promise.all([
        api.inventory.get(),
        api.user.get(),
        api.mealPlan.get()
      ]);
      setInventory(inv);
      setUser(usr);
      setMealPlan(mp);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  if (!user) return <View className="flex-1 bg-slate-50" />;

  // Logic Ported from Web Component
  const today = new Date();
  const expiringItems = inventory.filter(i => {
    const diff = new Date(i.expiryDate).getTime() - today.getTime();
    return diff < (1000 * 3600 * 24 * 3);
  });
  
  const sortedByExpiry = [...inventory].sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
  const nextUp = sortedByExpiry[0];
  const nextUpDays = nextUp ? Math.ceil((new Date(nextUp.expiryDate).getTime() - today.getTime()) / (1000 * 3600 * 24)) : 0;
  
  const freshCount = inventory.filter(i => ['produce', 'dairy', 'meat'].includes(i.category)).length;
  const pantryCount = inventory.filter(i => ['pantry', 'frozen', 'other'].includes(i.category)).length;

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayName = days[today.getDay()];
  const todayPlan = mealPlan.find(d => d.day === todayName);
  const currentCals = (todayPlan?.breakfast?.calories || 0) + (todayPlan?.lunch?.calories || 0) + (todayPlan?.dinner?.calories || 0);
  const targetCals = user.targetCalories || 2000;
  const calPercent = Math.min(100, Math.round((currentCals / targetCals) * 100));

  // Ring Calculation
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (calPercent / 100) * circumference;

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-slate-100">
      <ScrollView 
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View className="pt-4 pb-6 flex-row justify-between items-end">
          <View>
            <Text className="text-slate-500 font-semibold text-xs uppercase tracking-wider mb-1 opacity-80">
              {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </Text>
            <Text className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome back, {user.name || 'Chef'}!
            </Text>
          </View>
          <TouchableOpacity 
            onPress={() => router.push('/profile')}
            className="w-12 h-12 rounded-full bg-slate-200 border-2 border-white overflow-hidden items-center justify-center active:opacity-80"
          >
             <View className="w-full h-full bg-emerald-500 items-center justify-center">
                <Text className="text-white font-bold text-lg">{user.name ? user.name[0].toUpperCase() : 'C'}</Text>
             </View>
          </TouchableOpacity>
        </View>

        {/* Nutrition Card - Navigate to Planner */}
        <TouchableOpacity 
          onPress={() => router.push('/planner')}
          activeOpacity={0.95}
          className="bg-slate-900 rounded-[2rem] p-6 mb-6 shadow-xl relative overflow-hidden"
        >
           {/* Decorative Blur Circle */}
           <View className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 rounded-full opacity-20 -translate-y-1/2 translate-x-1/2" />
           
           <View className="flex-row justify-between items-start mb-6 z-10">
              <View>
                 <Text className="text-white font-bold text-lg mb-0.5">Fuel for the Day</Text>
                 <Text className="text-slate-400 text-xs font-medium">Daily Goal Progress</Text>
              </View>
              <View className="px-3 py-1.5 bg-white/10 rounded-full border border-white/5">
                 <Text className="text-emerald-300 text-xs font-bold">{todayName}</Text>
              </View>
           </View>

           <View className="flex-row items-center gap-6 z-10">
              {/* Ring Chart */}
              <View className="items-center justify-center w-24 h-24">
                <Svg height="100%" width="100%" viewBox="0 0 120 120">
                  <Circle cx="60" cy="60" r={radius} stroke="#1e293b" strokeWidth="8" fill="none" />
                  <Circle 
                    cx="60" 
                    cy="60" 
                    r={radius} 
                    stroke="#10b981" 
                    strokeWidth="8" 
                    fill="none" 
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    rotation="-90"
                    origin="60, 60"
                  />
                </Svg>
                <View className="absolute items-center">
                   <Text className="text-[10px] text-slate-400 font-bold uppercase">Cals</Text>
                   <Text className="text-white text-xl font-bold">{currentCals}</Text>
                </View>
              </View>

              {/* Stats */}
              <View className="flex-1 gap-4">
                 <View>
                    <View className="flex-row justify-between mb-2">
                       <View className="flex-row items-center gap-1.5">
                          <Flame size={12} color="#10b981" />
                          <Text className="text-slate-400 text-xs font-bold uppercase">Goal: {targetCals}</Text>
                       </View>
                       <Text className="text-white font-bold text-xs">{calPercent}%</Text>
                    </View>
                    <View className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                       <View className="bg-emerald-500 h-full rounded-full" style={{ width: `${calPercent}%` }} />
                    </View>
                 </View>

                 {user.targetProtein && (
                   <View>
                      <View className="flex-row justify-between mb-2">
                         <View className="flex-row items-center gap-1.5">
                            <Dumbbell size={12} color="#3b82f6" />
                            <Text className="text-slate-400 text-xs font-bold uppercase">Protein</Text>
                         </View>
                         <Text className="text-slate-300 text-xs font-bold">{user.targetProtein}g</Text>
                      </View>
                      <View className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                         <View className="bg-blue-500 h-full rounded-full w-1/4 opacity-50" />
                      </View>
                   </View>
                 )}
              </View>
           </View>
        </TouchableOpacity>

        {/* Stats Grid - Navigate to Inventory */}
        <View className="flex-row gap-4 mb-4">
           <TouchableOpacity 
             onPress={() => router.push('/inventory')}
             activeOpacity={0.9}
             className="flex-1 bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm h-36 justify-between"
           >
              <View className="w-12 h-12 rounded-2xl bg-emerald-50 items-center justify-center">
                 <ShoppingBag size={22} color="#059669" />
              </View>
              <View>
                 <Text className="text-3xl font-extrabold text-slate-900 mb-1">{inventory.length}</Text>
                 <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider">Pantry Count</Text>
              </View>
           </TouchableOpacity>

           <TouchableOpacity 
             onPress={() => router.push('/inventory')}
             activeOpacity={0.9}
             className={`flex-1 p-5 rounded-[2rem] border h-36 justify-between ${expiringItems.length > 0 ? 'bg-rose-50 border-rose-100' : 'bg-white border-slate-100'}`}
           >
              <View className={`w-12 h-12 rounded-2xl items-center justify-center ${expiringItems.length > 0 ? 'bg-rose-100' : 'bg-slate-50'}`}>
                 <AlertCircle size={22} color={expiringItems.length > 0 ? '#e11d48' : '#94a3b8'} />
              </View>
              <View>
                 <Text className={`text-3xl font-extrabold mb-1 ${expiringItems.length > 0 ? 'text-rose-600' : 'text-slate-900'}`}>{expiringItems.length}</Text>
                 <Text className={`text-xs font-bold uppercase tracking-wider ${expiringItems.length > 0 ? 'text-rose-400' : 'text-slate-400'}`}>Spoilage Alert</Text>
              </View>
           </TouchableOpacity>
        </View>

        {/* Next Up - Navigate to Inventory */}
        <TouchableOpacity 
           onPress={() => router.push('/inventory')}
           activeOpacity={0.9}
           className="bg-white p-5 pr-6 rounded-[2rem] border border-slate-100 shadow-sm flex-row items-center justify-between mb-4 active:scale-95 transition-all"
        >
           <View className="flex-row items-center gap-4">
              <View className="w-14 h-14 bg-blue-50 rounded-2xl items-center justify-center">
                 <Clock size={24} color="#2563eb" strokeWidth={2.5} />
              </View>
              <View>
                 <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Use It or Lose It</Text>
                 {nextUp ? (
                    <>
                      <Text className="text-lg font-bold text-slate-900 mb-1">{nextUp.name}</Text>
                      <View className={`self-start px-2 py-0.5 rounded-md ${nextUpDays <= 3 ? 'bg-rose-100' : 'bg-slate-100'}`}>
                         <Text className={`text-xs font-bold ${nextUpDays <= 3 ? 'text-rose-600' : 'text-slate-500'}`}>
                            Expires in {nextUpDays} days
                         </Text>
                      </View>
                    </>
                 ) : (
                    <Text className="text-slate-500 font-bold">Pantry is safe</Text>
                 )}
              </View>
           </View>
           <View className="w-10 h-10 rounded-full bg-slate-50 items-center justify-center">
              <ChevronRight size={20} color="#94a3b8" />
           </View>
        </TouchableOpacity>

        {/* Categories - Navigate to Inventory */}
        <View className="flex-row gap-4 mb-8">
           <TouchableOpacity 
              onPress={() => router.push('/inventory')}
              activeOpacity={0.9}
              className="flex-1 bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm"
            >
              <View className="flex-row items-center gap-2 mb-4">
                 <View className="p-2 bg-green-100 rounded-xl">
                   <Leaf size={16} color="#16a34a" />
                 </View>
                 <Text className="font-bold text-slate-700 text-sm">Fresh</Text>
              </View>
              <View className="flex-row items-end gap-1 mb-3">
                 <Text className="text-2xl font-bold text-slate-900">{freshCount}</Text>
                 <Text className="text-xs font-bold text-slate-400 mb-1.5">items</Text>
              </View>
              <View className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                 <View className="bg-green-500 h-full rounded-full" style={{ width: `${inventory.length ? (freshCount / inventory.length) * 100 : 0}%` }} />
              </View>
           </TouchableOpacity>

           <TouchableOpacity 
              onPress={() => router.push('/inventory')}
              activeOpacity={0.9}
              className="flex-1 bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm"
            >
              <View className="flex-row items-center gap-2 mb-4">
                 <View className="p-2 bg-orange-100 rounded-xl">
                   <Package size={16} color="#ea580c" />
                 </View>
                 <Text className="font-bold text-slate-700 text-sm">Pantry</Text>
              </View>
              <View className="flex-row items-end gap-1 mb-3">
                 <Text className="text-2xl font-bold text-slate-900">{pantryCount}</Text>
                 <Text className="text-xs font-bold text-slate-400 mb-1.5">items</Text>
              </View>
              <View className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                 <View className="bg-orange-400 h-full rounded-full" style={{ width: `${inventory.length ? (pantryCount / inventory.length) * 100 : 0}%` }} />
              </View>
           </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
