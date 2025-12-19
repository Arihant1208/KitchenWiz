import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User, ChefHat, Clock, Target, Heart, AlertTriangle, Save, Sparkles, Utensils, Flame, Dumbbell } from 'lucide-react-native';
import { api } from '../../services/api';
import { UserProfile } from '../../types';

export default function ProfileScreen() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await api.user.get();
      setUser(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await api.user.update(user);
      Alert.alert("Profile Updated", "Your kitchen preferences have been saved.");
    } catch (e) {
      Alert.alert("Error", "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const updateField = (key: keyof UserProfile, value: any) => {
    if (user) setUser({ ...user, [key]: value });
  };

  const updateArray = (key: 'dietaryRestrictions' | 'allergies' | 'cuisinePreferences' | 'supplements', text: string) => {
    if (user) setUser({ ...user, [key]: text.split(',').map(s => s.trim()) });
  };

  if (loading || !user) {
    return (
      <View className="flex-1 bg-slate-100 items-center justify-center">
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-slate-50">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1">
        <ScrollView 
          className="flex-1 px-5"
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View className="items-center py-8">
            <View className="w-24 h-24 rounded-full bg-slate-200 border-4 border-white shadow-lg items-center justify-center mb-4 relative">
               <View className="w-full h-full rounded-full bg-emerald-500 items-center justify-center overflow-hidden">
                  <Text className="text-white font-bold text-4xl">{user.name ? user.name[0].toUpperCase() : 'C'}</Text>
               </View>
               <View className="absolute -bottom-2 -right-2 bg-slate-900 rounded-full p-2 border-2 border-white">
                 <ChefHat size={16} color="white" />
               </View>
            </View>
            <Text className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-1">Kitchen Profile</Text>
            <Text className="text-3xl font-extrabold text-slate-900">{user.name || 'Chef'}</Text>
          </View>

          {/* Section: The Basics */}
          <View className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 mb-6">
            <View className="flex-row items-center gap-2 mb-6 border-b border-slate-50 pb-2">
              <User size={20} color="#10b981" />
              <Text className="font-bold text-lg text-slate-800">The Basics</Text>
            </View>
            
            <View className="space-y-4">
              <View>
                <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 ml-1">Call me...</Text>
                <TextInput
                  value={user.name}
                  onChangeText={(t) => updateField('name', t)}
                  className="bg-slate-50 px-4 py-3.5 rounded-2xl text-slate-900 font-semibold border border-slate-100"
                  placeholder="Your Name"
                />
              </View>
              
              <View>
                 <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 ml-1">Kitchen Skill Level</Text>
                 <View className="flex-row gap-2">
                    {['beginner', 'intermediate', 'advanced'].map((level) => (
                      <TouchableOpacity 
                        key={level}
                        onPress={() => updateField('cookingSkill', level)}
                        className={`flex-1 py-3 rounded-2xl border items-center ${user.cookingSkill === level ? 'bg-emerald-50 border-emerald-500' : 'bg-white border-slate-200'}`}
                      >
                        <Text className={`font-bold capitalize ${user.cookingSkill === level ? 'text-emerald-700' : 'text-slate-500'}`}>
                          {level === 'beginner' ? 'Newbie' : level === 'intermediate' ? 'Home Cook' : 'Pro Chef'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                 </View>
              </View>
            </View>
          </View>

          {/* Section: Taste & Style */}
          <View className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 mb-6">
             <View className="flex-row items-center gap-2 mb-6 border-b border-slate-50 pb-2">
               <Heart size={20} color="#f43f5e" />
               <Text className="font-bold text-lg text-slate-800">Taste & Restrictions</Text>
             </View>

             <View className="space-y-4">
                <View>
                   <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 ml-1">Favorite Flavors</Text>
                   <TextInput
                     defaultValue={user.cuisinePreferences?.join(', ')}
                     onEndEditing={(e) => updateArray('cuisinePreferences', e.nativeEvent.text)}
                     className="bg-slate-50 px-4 py-3.5 rounded-2xl text-slate-900 font-medium border border-slate-100"
                     placeholder="e.g. Italian, Mexican, Thai"
                   />
                </View>

                <View>
                   <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 ml-1">My Food Rules (Diet)</Text>
                   <TextInput
                     defaultValue={user.dietaryRestrictions?.join(', ')}
                     onEndEditing={(e) => updateArray('dietaryRestrictions', e.nativeEvent.text)}
                     className="bg-slate-50 px-4 py-3.5 rounded-2xl text-slate-900 font-medium border border-slate-100"
                     placeholder="e.g. Vegetarian, Keto, Paleo"
                   />
                </View>

                <View>
                   <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 ml-1">Avoid (Allergies)</Text>
                   <TextInput
                     defaultValue={user.allergies?.join(', ')}
                     onEndEditing={(e) => updateArray('allergies', e.nativeEvent.text)}
                     className="bg-rose-50 px-4 py-3.5 rounded-2xl text-rose-900 font-medium border border-rose-100 placeholder:text-rose-300"
                     placeholder="e.g. Peanuts, Shellfish"
                   />
                </View>
             </View>
          </View>

          {/* Section: Goals & Limits */}
          <View className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 mb-6">
             <View className="flex-row items-center gap-2 mb-6 border-b border-slate-50 pb-2">
               <Target size={20} color="#3b82f6" />
               <Text className="font-bold text-lg text-slate-800">Body & Fuel</Text>
             </View>

             <View className="space-y-5">
                <View>
                   <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 ml-1">Main Objective</Text>
                   <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-2 px-2">
                      <View className="flex-row gap-3">
                         {[
                           {id: 'maintenance', label: 'Balance', icon: '⚖️'},
                           {id: 'weight-loss', label: 'Get Lean', icon: '🥗'},
                           {id: 'muscle-gain', label: 'Build Muscle', icon: '💪'},
                           {id: 'budget-friendly', label: 'Save Money', icon: '💰'}
                         ].map((goal) => (
                            <TouchableOpacity 
                               key={goal.id}
                               onPress={() => updateField('goals', goal.id)}
                               className={`px-5 py-3 rounded-2xl border flex-row items-center gap-2 ${user.goals === goal.id ? 'bg-blue-50 border-blue-500' : 'bg-slate-50 border-slate-200'}`}
                            >
                               <Text>{goal.icon}</Text>
                               <Text className={`font-bold ${user.goals === goal.id ? 'text-blue-700' : 'text-slate-600'}`}>{goal.label}</Text>
                            </TouchableOpacity>
                         ))}
                      </View>
                   </ScrollView>
                </View>

                <View className="flex-row gap-4">
                   <View className="flex-1">
                      <View className="flex-row items-center gap-1.5 mb-1.5 ml-1">
                         <Flame size={12} color="#f97316" />
                         <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide">Daily Cals</Text>
                      </View>
                      <TextInput
                        keyboardType="numeric"
                        placeholder="2000"
                        value={user.targetCalories?.toString()}
                        onChangeText={(t) => updateField('targetCalories', parseInt(t) || 0)}
                        className="bg-slate-50 px-4 py-3.5 rounded-2xl text-slate-900 font-bold border border-slate-100 text-center"
                      />
                   </View>
                   <View className="flex-1">
                      <View className="flex-row items-center gap-1.5 mb-1.5 ml-1">
                         <Dumbbell size={12} color="#3b82f6" />
                         <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide">Protein (g)</Text>
                      </View>
                      <TextInput
                        keyboardType="numeric"
                        placeholder="150"
                        value={user.targetProtein?.toString()}
                        onChangeText={(t) => updateField('targetProtein', parseInt(t) || 0)}
                        className="bg-slate-50 px-4 py-3.5 rounded-2xl text-slate-900 font-bold border border-slate-100 text-center"
                      />
                   </View>
                </View>

                <View>
                   <View className="flex-row items-center gap-1.5 mb-1.5 ml-1">
                      <Clock size={12} color="#64748b" />
                      <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide">Time Budget (per meal)</Text>
                   </View>
                   <View className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex-row items-center justify-between">
                      <TouchableOpacity 
                        onPress={() => updateField('maxCookingTime', Math.max(15, (user.maxCookingTime || 45) - 15))}
                        className="w-10 h-10 bg-white rounded-full items-center justify-center shadow-sm border border-slate-200"
                      >
                         <Text className="font-bold text-xl text-slate-600">-</Text>
                      </TouchableOpacity>
                      <Text className="font-bold text-xl text-slate-800">{user.maxCookingTime || 45} min</Text>
                      <TouchableOpacity 
                        onPress={() => updateField('maxCookingTime', (user.maxCookingTime || 45) + 15)}
                        className="w-10 h-10 bg-white rounded-full items-center justify-center shadow-sm border border-slate-200"
                      >
                         <Text className="font-bold text-xl text-slate-600">+</Text>
                      </TouchableOpacity>
                   </View>
                </View>
                
                <View>
                   <View className="flex-row items-center gap-1.5 mb-1.5 ml-1">
                      <Sparkles size={12} color="#8b5cf6" />
                      <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide">Supplement Stack</Text>
                   </View>
                   <TextInput
                     defaultValue={user.supplements?.join(', ')}
                     onEndEditing={(e) => updateArray('supplements', e.nativeEvent.text)}
                     className="bg-slate-50 px-4 py-3.5 rounded-2xl text-slate-900 font-medium border border-slate-100"
                     placeholder="e.g. Whey, Creatine, Multivitamin"
                   />
                </View>
             </View>
          </View>

        </ScrollView>

        {/* Floating Save Button */}
        <View className="absolute bottom-24 left-5 right-5">
           <TouchableOpacity 
             onPress={handleSave}
             disabled={saving}
             className="bg-slate-900 py-4 rounded-2xl shadow-xl shadow-slate-400/40 flex-row items-center justify-center gap-3 active:scale-95 transition-transform"
           >
              {saving ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Save size={20} color="white" />
                  <Text className="text-white font-bold text-lg">Save Profile</Text>
                </>
              )}
           </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}