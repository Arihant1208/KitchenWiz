import React, { useState } from 'react';
import { ChefHat, Clock, Flame, ChevronRight, Wand2, Heart, ArrowLeft, Share2 } from 'lucide-react';
import { Ingredient, Recipe, UserProfile } from '../types';
import { generateRecipesFromInventory } from '../services/geminiService';
import { Button } from './ui/Button';

interface RecipesProps {
  inventory: Ingredient[];
  user: UserProfile;
  recipes: Recipe[];
  setRecipes: React.Dispatch<React.SetStateAction<Recipe[]>>;
  savedRecipes: Recipe[];
  setSavedRecipes: React.Dispatch<React.SetStateAction<Recipe[]>>;
}

export const Recipes: React.FC<RecipesProps> = ({ inventory, user, recipes, setRecipes, savedRecipes, setSavedRecipes }) => {
  const [loading, setLoading] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [activeTab, setActiveTab] = useState<'discover' | 'saved'>('discover');

  const handleGenerate = async () => {
    if (inventory.length === 0) {
      alert("Add some ingredients to your inventory first!");
      return;
    }
    setLoading(true);
    try {
      const result = await generateRecipesFromInventory(inventory, user);
      setRecipes(prev => [...result, ...prev]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const isRecipeSaved = (id: string) => savedRecipes.some(r => r.id === id);

  const toggleSave = (e: React.MouseEvent, recipe: Recipe) => {
    e.stopPropagation(); 
    const isSaved = isRecipeSaved(recipe.id);
    if (isSaved) {
      setSavedRecipes(prev => prev.filter(r => r.id !== recipe.id));
    } else {
      setSavedRecipes(prev => [...prev, recipe]);
    }
  };

  // Details View (Full Screen Overlay)
  if (selectedRecipe) {
    const isSaved = isRecipeSaved(selectedRecipe.id);
    return (
      <div className="fixed inset-0 bg-white z-[60] overflow-y-auto animate-in slide-in-from-right duration-300">
        <div className="sticky top-0 z-10 flex justify-between items-center px-4 py-3 bg-white/80 backdrop-blur-xl border-b border-slate-100 safe-top">
          <button 
            onClick={() => setSelectedRecipe(null)}
            className="p-3 rounded-full hover:bg-slate-100 transition-colors -ml-1"
          >
            <ArrowLeft size={24} className="text-slate-800" />
          </button>
          <span className="font-bold text-slate-900 truncate max-w-[200px] text-sm opacity-0 animate-in fade-in slide-in-from-bottom-2 delay-150 fill-mode-forwards">{selectedRecipe.title}</span>
          <div className="flex gap-2">
            <button className="p-3 rounded-full hover:bg-slate-100 text-slate-600 -mr-1">
                <Share2 size={20} />
            </button>
          </div>
        </div>
        
        <div className="relative h-96 w-full">
           <img 
             src={`https://image.pollinations.ai/prompt/${encodeURIComponent(selectedRecipe.title)}%20dish%20food%20photography?width=800&height=800&nologo=true`} 
             alt={selectedRecipe.title}
             className="w-full h-full object-cover"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-90" />
           <div className="absolute bottom-6 left-6 right-6">
              {selectedRecipe.matchScore && (
                 <span className="bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full mb-3 inline-block shadow-lg tracking-wide uppercase">
                   {selectedRecipe.matchScore}% Match
                 </span>
              )}
              <h1 className="text-3xl font-extrabold text-white leading-tight shadow-black drop-shadow-sm mb-2">{selectedRecipe.title}</h1>
           </div>
           
           <button 
              onClick={(e) => toggleSave(e, selectedRecipe)}
              className="absolute top-4 right-4 p-4 rounded-full bg-white/20 backdrop-blur-md text-white shadow-lg transition-transform hover:scale-110 active:scale-95 border border-white/20"
           >
              <Heart size={24} className={isSaved ? "fill-rose-500 text-rose-500" : ""} />
           </button>
        </div>

        <div className="p-6 pb-32 space-y-8 -mt-8 bg-white rounded-t-[2.5rem] relative z-20 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
           <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-2 opacity-50" />
           
           <div className="flex justify-around bg-slate-50 p-6 rounded-3xl border border-slate-100 shadow-sm">
              <div className="text-center">
                 <div className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mb-1.5">Time</div>
                 <div className="font-bold text-slate-900 text-xl flex items-center gap-1.5 justify-center">
                   <Clock size={20} className="text-emerald-500"/>
                   {selectedRecipe.prepTime && selectedRecipe.cookTime ? selectedRecipe.prepTime + selectedRecipe.cookTime : '30'}m
                 </div>
              </div>
              <div className="w-px bg-slate-200 h-10 self-center"></div>
              <div className="text-center">
                 <div className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mb-1.5">Calories</div>
                 <div className="font-bold text-slate-900 text-xl flex items-center gap-1.5 justify-center">
                   <Flame size={20} className="text-orange-500"/>
                   {selectedRecipe.calories || '400'}
                 </div>
              </div>
           </div>

           {selectedRecipe.description && (
             <div className="text-slate-600 leading-relaxed text-lg font-medium">{selectedRecipe.description}</div>
           )}

          {selectedRecipe.ingredients && (
            <div>
              <h3 className="font-bold text-slate-900 mb-5 text-2xl">Ingredients</h3>
              <div className="bg-emerald-50/30 rounded-3xl p-6 border border-emerald-100">
                <ul className="space-y-4">
                  {selectedRecipe.ingredients.map((ing, idx) => (
                    <li key={idx} className="flex justify-between items-center text-base py-1 border-b border-emerald-100/50 last:border-0">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                        <span className="text-slate-800 font-semibold">{ing.name}</span>
                      </div>
                      <span className="text-emerald-700 font-bold bg-white px-3 py-1 rounded-full shadow-sm text-xs border border-emerald-100">{ing.amount}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {selectedRecipe.instructions && (
            <div>
              <h3 className="font-bold text-slate-900 mb-5 text-2xl">Instructions</h3>
              <ol className="space-y-8">
                {selectedRecipe.instructions.map((step, idx) => (
                  <li key={idx} className="flex gap-5 group">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 text-slate-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors flex items-center justify-center text-sm font-bold border border-slate-200 group-hover:border-emerald-500 mt-1">
                      {idx + 1}
                    </span>
                    <p className="text-slate-600 text-base leading-relaxed font-medium">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    );
  }

  const recipesToDisplay = activeTab === 'discover' ? recipes : savedRecipes;

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-500">
      <div className="sticky top-0 bg-slate-50/95 backdrop-blur-md z-10 py-2 -mx-5 px-5 border-b border-slate-200/50">
         <div className="flex items-center justify-between mb-4 mt-2">
           <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Recipes</h2>
           {activeTab === 'discover' && (
             <Button onClick={handleGenerate} size="sm" isLoading={loading} className="rounded-full px-5 h-11 shadow-none bg-slate-900 text-white hover:bg-slate-800 active:scale-95">
                <Wand2 size={16} className="mr-2" />
                Generate
             </Button>
           )}
         </div>

         <div className="bg-slate-200/50 p-1.5 rounded-2xl flex border border-slate-200/50 shadow-inner">
            <button 
              onClick={() => setActiveTab('discover')}
              className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${
                activeTab === 'discover' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Discover
            </button>
            <button 
               onClick={() => setActiveTab('saved')}
               className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${
                 activeTab === 'saved' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
               }`}
            >
              Saved
            </button>
         </div>
      </div>

      {activeTab === 'discover' && recipes.length === 0 && !loading && (
        <div className="text-center py-24 flex flex-col items-center justify-center opacity-60">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-slate-100">
            <ChefHat size={40} className="text-slate-300" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">What's for dinner?</h3>
          <p className="text-slate-500 text-sm max-w-[220px] mt-2 leading-relaxed">
            Let AI create custom recipes from your current stock.
          </p>
        </div>
      )}

      <div className="grid gap-6">
        {recipesToDisplay.map(recipe => {
           const isSaved = isRecipeSaved(recipe.id);
           return (
            <div 
              key={recipe.id} 
              onClick={() => setSelectedRecipe(recipe)}
              className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden cursor-pointer group active:scale-[0.98] transition-all duration-300"
            >
              <div className="h-56 bg-slate-200 relative overflow-hidden">
                 <img 
                   src={`https://image.pollinations.ai/prompt/${encodeURIComponent(recipe.title)}%20dish%20food%20photography?width=600&height=400&nologo=true`} 
                   alt="Recipe" 
                   className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                 
                 <div className="absolute top-4 right-4 flex flex-col gap-2">
                    <button 
                        onClick={(e) => toggleSave(e, recipe)}
                        className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md shadow-sm transition-colors ${isSaved ? 'bg-white text-rose-500' : 'bg-black/20 text-white'}`}
                    >
                        <Heart size={22} className={isSaved ? "fill-current" : ""} />
                    </button>
                 </div>
                 {recipe.matchScore && (
                    <div className="absolute bottom-4 left-4 bg-emerald-500/90 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1.5 rounded-full shadow-lg">
                      {recipe.matchScore}% MATCH
                    </div>
                )}
              </div>
              
              <div className="p-6">
                <h3 className="font-bold text-xl text-slate-900 leading-tight mb-2">{recipe.title}</h3>
                <p className="text-sm text-slate-500 line-clamp-2 mb-5 h-10 font-medium leading-relaxed">{recipe.description}</p>
                
                <div className="flex items-center gap-5 pt-4 border-t border-slate-50">
                   <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5 uppercase tracking-wide">
                     <Clock size={16} className="text-emerald-500"/> {recipe.prepTime && recipe.cookTime ? recipe.prepTime + recipe.cookTime : '30'}m
                   </span>
                   <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5 uppercase tracking-wide">
                     <Flame size={16} className="text-orange-500"/> {recipe.calories || '400'} kcal
                   </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};