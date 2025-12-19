import React, { useState } from 'react';
import { Calendar, Wand2, Trash2, Plus, Edit3, Search, ChefHat, Clock, Flame, ChevronRight, X, Sparkles, Check } from 'lucide-react';
import { MealPlanDay, Recipe, UserProfile, Ingredient } from '../types';
import { generateWeeklyMealPlan } from '../services/geminiService';
import { Button } from './ui/Button';

interface PlannerProps {
  mealPlan: MealPlanDay[];
  setMealPlan: React.Dispatch<React.SetStateAction<MealPlanDay[]>>;
  user: UserProfile;
  inventory: Ingredient[];
  availableRecipes: Recipe[];
}

export const Planner: React.FC<PlannerProps> = ({ mealPlan, setMealPlan, user, inventory, availableRecipes }) => {
  const [loading, setLoading] = useState(false);
  const [editingSlot, setEditingSlot] = useState<{dayIndex: number, type: 'breakfast'|'lunch'|'dinner'} | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const newPlan = await generateWeeklyMealPlan(user, inventory);
      setMealPlan(newPlan);
    } catch (e) {
      alert("Failed to generate plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    if (window.confirm("Clear the entire week's plan?")) {
      const emptyWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => ({ day }));
      setMealPlan(emptyWeek);
    }
  };

  const openEdit = (dayIndex: number, type: 'breakfast'|'lunch'|'dinner', currentMeal?: Recipe) => {
    setEditingSlot({ dayIndex, type });
    setSearchTerm(''); // Reset search term to show suggestions
  };

  const updateMealSlot = (recipe: Recipe) => {
    if (!editingSlot) return;
    
    setMealPlan(prev => {
      const newPlan = [...prev];
      const day = { ...newPlan[editingSlot.dayIndex] };
      day[editingSlot.type] = recipe;
      newPlan[editingSlot.dayIndex] = day;
      return newPlan;
    });
    
    setEditingSlot(null);
    setSearchTerm('');
  };

  const clearCurrentSlot = () => {
    if (!editingSlot) return;
    
    setMealPlan(prev => {
      const newPlan = [...prev];
      const day = { ...newPlan[editingSlot.dayIndex] };
      day[editingSlot.type] = undefined;
      newPlan[editingSlot.dayIndex] = day;
      return newPlan;
    });
    
    setEditingSlot(null);
    setSearchTerm('');
  };

  const saveManualEntry = () => {
    if (!editingSlot) return;
    if (!searchTerm.trim()) {
      clearCurrentSlot();
      return;
    }
    
    const manualRecipe: Recipe = {
      id: Math.random().toString(36).substring(7),
      title: searchTerm,
      calories: 0,
      description: 'Manually added meal',
      tags: ['manual']
    };
    
    updateMealSlot(manualRecipe);
  };

  const filteredRecipes = availableRecipes.filter(r => 
    r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.ingredients?.some(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const displayPlan = days.map(d => mealPlan.find(m => m.day === d) || { day: d });
  const currentSlotMeal = editingSlot ? displayPlan[editingSlot.dayIndex]?.[editingSlot.type] : undefined;

  const targetCals = user.targetCalories || 2000;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="sticky top-0 bg-slate-50/95 backdrop-blur-md z-10 py-2 -mx-5 px-5 border-b border-slate-200/50">
        <div className="flex justify-between items-center mt-2 mb-2">
           <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Weekly Plan</h2>
           <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={handleClear} disabled={loading || mealPlan.length === 0} className="text-slate-400 hover:text-rose-500 rounded-full w-11 h-11 p-0 flex items-center justify-center">
                <Trash2 size={20} />
              </Button>
              <Button onClick={handleGenerate} size="sm" isLoading={loading} className="rounded-full px-5 bg-slate-900 shadow-xl shadow-slate-300/50 hover:bg-slate-800 h-11 active:scale-95 transition-all">
                <Wand2 size={16} className="mr-2" />
                Auto-Plan
              </Button>
           </div>
        </div>
      </div>

      <div className="space-y-6 pb-24">
        {displayPlan.map((day, idx) => {
          const totalCals = ((day.breakfast?.calories || 0) + (day.lunch?.calories || 0) + (day.dinner?.calories || 0));
          const isToday = new Date().toLocaleDateString('en-US', { weekday: 'long' }) === day.day;
          const progress = Math.min(100, Math.round((totalCals / targetCals) * 100));
          const progressColor = progress > 110 ? 'bg-rose-500' : 'bg-emerald-500';

          return (
            <div key={day.day} className={`rounded-[2rem] shadow-sm border overflow-hidden transition-all duration-300 ${isToday ? 'border-emerald-200 ring-4 ring-emerald-50/50 bg-white' : 'border-slate-100 bg-white'}`}>
              
              {/* Day Header & Progress */}
              <div className={`px-6 py-5 border-b border-slate-50 flex flex-col gap-3 ${isToday ? 'bg-emerald-50/30' : 'bg-slate-50/30'}`}>
                <div className="flex justify-between items-end">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className={`font-extrabold text-xl ${isToday ? 'text-emerald-900' : 'text-slate-800'}`}>{day.day}</span>
                            {isToday && <span className="text-[10px] font-bold bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full uppercase tracking-wide">Today</span>}
                        </div>
                        <div className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider flex items-center gap-1">
                            {totalCals > 0 ? (
                                <>Target: {targetCals} kcal</>
                            ) : (
                                "No meals planned"
                            )}
                        </div>
                    </div>
                    {totalCals > 0 && (
                        <div className="text-right">
                             <div className="text-lg font-bold text-slate-900 leading-none">{totalCals}</div>
                             <div className="text-[10px] font-bold text-slate-400 uppercase">kcal</div>
                        </div>
                    )}
                </div>
                
                {/* Progress Bar */}
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-500 ${progressColor}`} style={{ width: `${progress}%` }}></div>
                </div>
              </div>

              {/* Meal Slots */}
              <div className="p-4 space-y-3">
                {(['breakfast', 'lunch', 'dinner'] as const).map(type => {
                  const meal = day[type];
                  return (
                    <div 
                      key={type} 
                      className={`relative group rounded-2xl transition-all duration-200 overflow-hidden cursor-pointer active:scale-[0.98] ${
                          meal 
                          ? 'bg-white border border-slate-100 shadow-sm hover:shadow-md' 
                          : 'bg-slate-50 border-2 border-dashed border-slate-100 hover:border-slate-200'
                      }`}
                      onClick={() => openEdit(idx, type, meal)}
                    >
                      {meal ? (
                          <div className="flex p-3 gap-4">
                              <div className="w-20 h-20 rounded-xl bg-slate-200 overflow-hidden flex-shrink-0">
                                  <img 
                                    src={`https://image.pollinations.ai/prompt/${encodeURIComponent(meal.title)}%20dish%20food%20photography?width=200&height=200&nologo=true`}
                                    alt={meal.title} 
                                    className="w-full h-full object-cover"
                                  />
                              </div>
                              <div className="flex-1 py-1 min-w-0">
                                  <div className="flex justify-between items-start">
                                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">{type}</span>
                                      <ChevronRight size={16} className="text-slate-300" />
                                  </div>
                                  <h4 className="font-bold text-slate-900 truncate text-sm mb-2">{meal.title}</h4>
                                  <div className="flex gap-2">
                                      {meal.calories && (
                                          <span className="text-[10px] font-bold px-2 py-0.5 bg-orange-50 text-orange-600 rounded-md flex items-center gap-1">
                                              <Flame size={10} className="fill-current"/> {meal.calories}
                                          </span>
                                      )}
                                      {meal.cookTime && (
                                          <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md flex items-center gap-1">
                                              <Clock size={10} className="fill-current"/> {meal.cookTime}m
                                          </span>
                                      )}
                                  </div>
                              </div>
                          </div>
                      ) : (
                          <div className="flex items-center justify-between p-4">
                              <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-300">
                                      <Plus size={16} />
                                  </div>
                                  <span className="text-sm font-bold text-slate-400">Add {type.charAt(0).toUpperCase() + type.slice(1)}</span>
                              </div>
                          </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Slot Bottom Sheet */}
      <div 
        className={`fixed inset-0 z-50 transition-all duration-500 ${editingSlot ? 'bg-slate-900/60 backdrop-blur-sm' : 'pointer-events-none bg-transparent delay-100'}`}
        onClick={() => setEditingSlot(null)}
      >
        <div 
          className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-[2.5rem] h-[92vh] flex flex-col transition-transform duration-500 cubic-bezier(0.32, 0.72, 0, 1) shadow-2xl ${editingSlot ? 'translate-y-0' : 'translate-y-full'}`}
          onClick={e => e.stopPropagation()}
        >
           {/* Handle Bar */}
           <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mt-4 mb-2 flex-shrink-0 opacity-60" />
           
           <div className="px-6 py-4 flex-shrink-0 border-b border-slate-50">
              <div className="flex justify-between items-start mb-6">
                <div>
                   <h3 className="text-2xl font-extrabold text-slate-900">
                     {editingSlot && `${days[editingSlot.dayIndex]}`}
                   </h3>
                   <div className="flex items-center gap-2 mt-1">
                        <span className="text-emerald-600 font-bold uppercase tracking-widest text-xs bg-emerald-50 px-2 py-1 rounded-md">
                            {editingSlot?.type} Slot
                        </span>
                   </div>
                </div>
                <button onClick={() => setEditingSlot(null)} className="p-2 bg-slate-50 rounded-full text-slate-400 hover:bg-slate-100">
                    <X size={20} />
                </button>
              </div>

              {/* Current Meal Summary (if exists) */}
              {currentSlotMeal && (
                  <div className="mb-6 bg-slate-50 rounded-2xl p-4 border border-slate-100 flex gap-4">
                      <div className="w-16 h-16 bg-white rounded-xl overflow-hidden shadow-sm flex-shrink-0">
                          <img 
                            src={`https://image.pollinations.ai/prompt/${encodeURIComponent(currentSlotMeal.title)}%20dish%20food%20photography?width=200&height=200&nologo=true`} 
                            className="w-full h-full object-cover" 
                            alt={currentSlotMeal.title}
                          />
                      </div>
                      <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-slate-900 text-sm truncate">{currentSlotMeal.title}</h4>
                          <p className="text-xs text-slate-500 line-clamp-1 mb-2">{currentSlotMeal.description || 'No description'}</p>
                          <div className="flex gap-2">
                              <Button size="sm" variant="danger" onClick={clearCurrentSlot} className="py-1 px-3 h-auto text-xs rounded-lg">Remove</Button>
                          </div>
                      </div>
                  </div>
              )}
              
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  className="w-full pl-10 pr-4 py-3 bg-slate-100 border-none rounded-2xl focus:ring-2 focus:ring-emerald-500/50 transition-all font-semibold text-slate-800 placeholder:text-slate-400 text-base"
                  placeholder="Search recipes to swap..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  autoFocus={!!editingSlot}
                />
              </div>
           </div>

           <div className="flex-1 overflow-y-auto px-5 space-y-3 pb-8 pt-4">
              {searchTerm && !filteredRecipes.find(r => r.title.toLowerCase() === searchTerm.toLowerCase()) && (
                <button 
                  onClick={saveManualEntry}
                  className="w-full text-left p-4 rounded-3xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 flex items-center gap-4 text-emerald-700 font-bold transition-colors group"
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <Plus size={20} />
                  </div>
                  <div>
                    <div className="text-sm">Add "{searchTerm}"</div>
                    <div className="text-[10px] opacity-70 font-normal uppercase tracking-wide">Custom Entry</div>
                  </div>
                </button>
              )}
              
              {filteredRecipes.map(recipe => (
                <button
                  key={recipe.id}
                  onClick={() => updateMealSlot(recipe)}
                  className="w-full text-left p-3 rounded-2xl border border-slate-100 hover:border-emerald-500 hover:ring-1 hover:ring-emerald-500 transition-all flex gap-3 items-center active:scale-[0.98] bg-white shadow-sm"
                >
                  <div className="w-14 h-14 bg-slate-200 rounded-xl overflow-hidden flex-shrink-0 relative">
                     <img 
                       src={`https://image.pollinations.ai/prompt/${encodeURIComponent(recipe.title)}%20dish%20food%20photography?width=200&height=200&nologo=true`} 
                       alt={recipe.title} 
                       className="w-full h-full object-cover"
                     />
                     {currentSlotMeal?.id === recipe.id && (
                         <div className="absolute inset-0 bg-emerald-500/60 flex items-center justify-center">
                             <Check size={20} className="text-white" strokeWidth={3} />
                         </div>
                     )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-slate-900 truncate mb-1 text-sm">{recipe.title}</div>
                    <div className="flex gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                       {recipe.calories && <span className="bg-slate-50 px-1.5 py-0.5 rounded text-slate-500">{recipe.calories} kcal</span>}
                       {recipe.cookTime && <span className="bg-slate-50 px-1.5 py-0.5 rounded text-slate-500">{recipe.cookTime}m</span>}
                    </div>
                  </div>
                </button>
              ))}
              
              {filteredRecipes.length === 0 && !searchTerm && (
                <div className="text-center py-10 opacity-50 flex flex-col items-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-3">
                      <ChefHat size={32} className="text-slate-300" />
                  </div>
                  <p className="text-sm font-bold text-slate-400">Search for a recipe</p>
                  <p className="text-xs text-slate-400 max-w-[200px] mt-1">Type above to find saved recipes or create a custom entry.</p>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};