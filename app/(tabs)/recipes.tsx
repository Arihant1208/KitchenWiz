import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../services/api';
import { Recipe } from '../../types';
import { Heart, Clock, Flame, Wand2 } from 'lucide-react-native';
import { LinearGradient } from 'react-native-svg'; // You might need expo-linear-gradient in real project, using View for fallback simulation if unavailable or just standard View overlays

export default function RecipesScreen() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [activeTab, setActiveTab] = useState<'discover' | 'saved'>('discover');

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    const data = activeTab === 'discover' ? await api.recipes.getDiscovered() : await api.recipes.getSaved();
    setRecipes(data);
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-slate-50">
       <View className="px-5 pt-4 pb-2">
          <View className="flex-row justify-between items-center mb-4">
             <Text className="text-3xl font-extrabold text-slate-900">Cookbook</Text>
             {activeTab === 'discover' && (
                <TouchableOpacity className="bg-slate-900 px-4 py-2 rounded-full flex-row items-center shadow-lg shadow-slate-300">
                   <Wand2 size={16} color="white" />
                   <Text className="text-white font-bold ml-2 text-xs">Generate</Text>
                </TouchableOpacity>
             )}
          </View>

          <View className="flex-row bg-slate-200/50 p-1 rounded-2xl mb-2">
             <TouchableOpacity 
               onPress={() => setActiveTab('discover')}
               className={`flex-1 py-2.5 rounded-xl items-center ${activeTab === 'discover' ? 'bg-white shadow-sm' : ''}`}
             >
                <Text className={`font-bold text-sm ${activeTab === 'discover' ? 'text-emerald-700' : 'text-slate-500'}`}>Discover</Text>
             </TouchableOpacity>
             <TouchableOpacity 
               onPress={() => setActiveTab('saved')}
               className={`flex-1 py-2.5 rounded-xl items-center ${activeTab === 'saved' ? 'bg-white shadow-sm' : ''}`}
             >
                <Text className={`font-bold text-sm ${activeTab === 'saved' ? 'text-emerald-700' : 'text-slate-500'}`}>Saved</Text>
             </TouchableOpacity>
          </View>
       </View>

       <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 100 }}>
          {recipes.map((recipe) => (
             <TouchableOpacity key={recipe.id} className="mb-6 bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden active:scale-98 transition-transform">
                <View className="h-64 bg-slate-200 relative">
                   <Image 
                     source={{ uri: `https://image.pollinations.ai/prompt/${encodeURIComponent(recipe.title)}%20dish%20food%20photography?width=600&height=400&nologo=true` }} 
                     className="w-full h-full"
                     resizeMode="cover"
                   />
                   {/* Gradient Overlay Simulation */}
                   <View className="absolute inset-0 bg-black/30" />
                   <View className="absolute bottom-0 left-0 right-0 h-32 bg-black/60" style={{ opacity: 0.8 }} /> 
                   
                   <View className="absolute top-4 right-4 bg-black/30 p-2.5 rounded-full backdrop-blur-md">
                      <Heart size={24} color="white" />
                   </View>
                   
                   <View className="absolute bottom-4 left-5 right-5">
                      {recipe.matchScore && (
                         <View className="bg-emerald-500 self-start px-2 py-1 rounded-md mb-2 shadow-sm">
                            <Text className="text-white text-[10px] font-bold uppercase tracking-wide">{recipe.matchScore}% Match</Text>
                         </View>
                      )}
                      <Text className="text-white font-extrabold text-2xl leading-tight mb-1">{recipe.title}</Text>
                      <Text className="text-slate-300 text-xs font-medium line-clamp-1" numberOfLines={1}>{recipe.description}</Text>
                   </View>
                </View>
                
                <View className="p-4 flex-row items-center gap-4">
                   <View className="flex-row items-center gap-1.5">
                      <Clock size={16} color="#10b981" />
                      <Text className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                         {recipe.prepTime && recipe.cookTime ? recipe.prepTime + recipe.cookTime : 30}m
                      </Text>
                   </View>
                   <View className="flex-row items-center gap-1.5">
                      <Flame size={16} color="#f97316" />
                      <Text className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                         {recipe.calories || 400} kcal
                      </Text>
                   </View>
                </View>
             </TouchableOpacity>
          ))}
          <View className="h-6" />
       </ScrollView>
    </SafeAreaView>
  );
}