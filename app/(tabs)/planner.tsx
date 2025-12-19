import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, Wand2, Clock, Flame, ChevronRight, Plus, Trash2 } from 'lucide-react-native';
import { api } from '../../services/api';
import { MealPlanDay, Recipe } from '../../types';

export default function PlannerScreen() {
  const [mealPlan, setMealPlan] = useState<MealPlanDay[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await api.mealPlan.get();
    setMealPlan(data);
  };

  const handleGenerate = () => {
    Alert.alert("Auto-Plan", "This would trigger AI generation in the full version.", [
        { text: "OK" }
    ]);
  };

  const clearPlan = async () => {
    setMealPlan([]);
    await api.mealPlan.sync([]);
  };

  const renderMealSlot = (type: 'Breakfast' | 'Lunch' | 'Dinner', recipe?: Recipe) => {
    return (
      <TouchableOpacity 
        className={`mb-3 rounded-2xl border transition-all overflow-hidden ${recipe ? 'bg-white border-slate-100 shadow-sm' : 'bg-slate-50 border-slate-200 border-dashed h-16 justify-center'}`}
      >
        {recipe ? (
          <View className="flex-row p-3 gap-3">
             <Image 
               source={{ uri: `https://image.pollinations.ai/prompt/${encodeURIComponent(recipe.title)}%20dish%20food%20photography?width=200&height=200&nologo=true` }} 
               className="w-16 h-16 rounded-xl bg-slate-200"
             />
             <View className="flex-1 justify-center">
                <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">{type}</Text>
                <Text className="font-bold text-slate-900 text-sm mb-1" numberOfLines={1}>{recipe.title}</Text>
                <View className="flex-row gap-2">
                   {recipe.calories && (
                      <View className="flex-row items-center bg-orange-50 px-1.5 py-0.5 rounded">
                         <Flame size={10} color="#ea580c" />
                         <Text className="text-[10px] font-bold text-orange-600 ml-1">{recipe.calories}</Text>
                      </View>
                   )}
                   {recipe.cookTime && (
                      <View className="flex-row items-center bg-blue-50 px-1.5 py-0.5 rounded">
                         <Clock size={10} color="#2563eb" />
                         <Text className="text-[10px] font-bold text-blue-600 ml-1">{recipe.cookTime}m</Text>
                      </View>
                   )}
                </View>
             </View>
             <View className="justify-center">
                <ChevronRight size={16} color="#cbd5e1" />
             </View>
          </View>
        ) : (
           <View className="flex-row items-center px-4 gap-3">
              <View className="w-8 h-8 rounded-full bg-white border border-slate-200 items-center justify-center">
                 <Plus size={16} color="#94a3b8" />
              </View>
              <Text className="text-slate-400 font-bold text-sm">Plan {type}</Text>
           </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-slate-50">
       <View className="px-5 pt-4 pb-4 border-b border-slate-100 bg-white/50">
          <View className="flex-row justify-between items-center mb-2">
             <Text className="text-3xl font-extrabold text-slate-900">Menu</Text>
             <View className="flex-row gap-2">
                <TouchableOpacity onPress={clearPlan} className="w-10 h-10 items-center justify-center rounded-full bg-slate-100">
                   <Trash2 size={20} color="#94a3b8" />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleGenerate} className="px-4 h-10 bg-slate-900 rounded-full flex-row items-center shadow-lg shadow-slate-300">
                   <Wand2 size={16} color="white" />
                   <Text className="text-white font-bold ml-2 text-xs">Auto-Plan</Text>
                </TouchableOpacity>
             </View>
          </View>
       </View>

       <ScrollView className="flex-1 px-5 pt-4" contentContainerStyle={{ paddingBottom: 100 }}>
          {mealPlan.length === 0 ? (
             <View className="items-center justify-center py-20 opacity-50">
                <Calendar size={64} color="#cbd5e1" />
                <Text className="text-slate-400 font-bold mt-4 text-lg">No meals planned</Text>
                <Text className="text-slate-400 text-xs mt-1">Tap Auto-Plan to generate a menu</Text>
             </View>
          ) : (
             mealPlan.map((day, idx) => {
                const totalCals = (day.breakfast?.calories || 0) + (day.lunch?.calories || 0) + (day.dinner?.calories || 0);
                const isToday = new Date().toLocaleDateString('en-US', { weekday: 'long' }) === day.day;

                return (
                   <View key={idx} className={`mb-6 bg-white rounded-[2rem] p-5 shadow-sm border ${isToday ? 'border-emerald-200' : 'border-slate-100'}`}>
                      <View className="flex-row justify-between items-end mb-4 border-b border-slate-50 pb-3">
                         <View>
                            <View className="flex-row items-center gap-2">
                               <Text className={`text-xl font-extrabold ${isToday ? 'text-emerald-900' : 'text-slate-800'}`}>{day.day}</Text>
                               {isToday && <View className="bg-emerald-100 px-2 py-0.5 rounded-full"><Text className="text-[10px] font-bold text-emerald-700 uppercase">Today</Text></View>}
                            </View>
                            <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mt-1">Daily Fuel</Text>
                         </View>
                         <View className="items-end">
                            <Text className="text-lg font-bold text-slate-900 leading-none">{totalCals}</Text>
                            <Text className="text-[10px] font-bold text-slate-400 uppercase">kcal</Text>
                         </View>
                      </View>

                      {/* Progress Bar */}
                      <View className="w-full h-1.5 bg-slate-100 rounded-full mb-4 overflow-hidden">
                         <View className="bg-emerald-500 h-full rounded-full" style={{ width: `${Math.min(100, (totalCals / 2000) * 100)}%` }} />
                      </View>

                      {renderMealSlot('Breakfast', day.breakfast)}
                      {renderMealSlot('Lunch', day.lunch)}
                      {renderMealSlot('Dinner', day.dinner)}
                   </View>
                );
             })
          )}
       </ScrollView>
    </SafeAreaView>
  );
}