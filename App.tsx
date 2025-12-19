import React, { useState, useEffect, useRef } from 'react';
import { LayoutGrid, List, UtensilsCrossed, User, Calendar, Bot, Sparkles } from 'lucide-react';
import { Inventory } from './components/Inventory';
import { Dashboard } from './components/Dashboard';
import { Recipes } from './components/Recipes';
import { Assistant } from './components/Assistant';
import { Profile } from './components/Profile';
import { Planner } from './components/Planner';
import { Ingredient, UserProfile, ViewState, MealPlanDay, Recipe, ShoppingItem } from './types';
import { api } from './services/api';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  
  // Data States
  const [inventory, setInventory] = useState<Ingredient[]>([]);
  const [user, setUser] = useState<UserProfile>({
    name: '',
    dietaryRestrictions: [],
    allergies: [],
    goals: 'maintenance',
    cookingSkill: 'intermediate',
    householdSize: 1,
    cuisinePreferences: [],
    maxCookingTime: 60
  });
  const [mealPlan, setMealPlan] = useState<MealPlanDay[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);

  // Initial Data Fetch
  useEffect(() => {
    const loadData = async () => {
      try {
        const [
          fetchedInventory,
          fetchedUser,
          fetchedMealPlan,
          fetchedRecipes,
          fetchedSavedRecipes,
          fetchedShoppingList
        ] = await Promise.all([
          api.inventory.get(),
          api.user.get(),
          api.mealPlan.get(),
          api.recipes.getDiscovered(),
          api.recipes.getSaved(),
          api.shoppingList.get()
        ]);

        setInventory(fetchedInventory);
        setUser(fetchedUser);
        setMealPlan(fetchedMealPlan);
        setRecipes(fetchedRecipes);
        setSavedRecipes(fetchedSavedRecipes);
        setShoppingList(fetchedShoppingList);
      } catch (error) {
        console.error("Failed to load data from backend:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const useDebouncedSync = <T,>(value: T, syncFn: (val: T) => Promise<void>, delay = 1000) => {
    const firstRender = useRef(true);
    useEffect(() => {
      if (firstRender.current) {
        firstRender.current = false;
        return;
      }
      const handler = setTimeout(() => {
        syncFn(value);
      }, delay);
      return () => clearTimeout(handler);
    }, [value, syncFn, delay]);
  };

  useDebouncedSync(inventory, api.inventory.sync);
  useDebouncedSync(user, api.user.update);
  useDebouncedSync(mealPlan, api.mealPlan.sync);
  useDebouncedSync(recipes, api.recipes.saveDiscovered);
  useDebouncedSync(savedRecipes, api.recipes.syncSaved);
  useDebouncedSync(shoppingList, api.shoppingList.sync);

  useEffect(() => {
    if (isLoading) return;

    const checkExpiryAndNotify = async () => {
      if (!("Notification" in window)) return;
      
      let permission = Notification.permission;
      if (permission === 'default') {
        try {
          permission = await Notification.requestPermission();
        } catch (e) {
          console.error("Failed to request notification permission", e);
        }
      }
      
      if (permission === 'granted') {
        const today = new Date();
        const expiringItems = inventory.filter(item => {
          const expiry = new Date(item.expiryDate);
          const diffTime = expiry.getTime() - today.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          return diffDays <= 3 && diffDays >= 0;
        });

        if (expiringItems.length > 0) {
          const hasNotified = sessionStorage.getItem('notifiedExpiry');
          if (!hasNotified) {
             new Notification('KitchenWiz Alert', {
               body: `${expiringItems.length} items are expiring soon! Check your inventory.`,
             });
             sessionStorage.setItem('notifiedExpiry', 'true');
          }
        }
      }
    };
    
    checkExpiryAndNotify();
  }, [inventory, isLoading]);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-slate-50">
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-emerald-200 rounded-full animate-ping opacity-25"></div>
            <div className="relative bg-white p-6 rounded-full text-emerald-600 shadow-xl shadow-emerald-100">
               <UtensilsCrossed size={48} />
            </div>
          </div>
          <p className="font-medium text-slate-500 animate-pulse tracking-wide">Preparing your kitchen...</p>
        </div>
      );
    }

    switch (currentView) {
      case 'dashboard': return <Dashboard inventory={inventory} user={user} mealPlan={mealPlan} />;
      case 'inventory': 
        return (
          <Inventory 
            items={inventory} 
            setItems={setInventory} 
            shoppingList={shoppingList}
            setShoppingList={setShoppingList}
            mealPlan={mealPlan}
          />
        );
      case 'recipes': return <Recipes 
        inventory={inventory} 
        user={user} 
        recipes={recipes} 
        setRecipes={setRecipes}
        savedRecipes={savedRecipes}
        setSavedRecipes={setSavedRecipes}
      />;
      case 'planner': return <Planner 
        mealPlan={mealPlan} 
        setMealPlan={setMealPlan} 
        user={user} 
        inventory={inventory} 
        availableRecipes={[...savedRecipes, ...recipes]} 
      />;
      case 'assistant': return <Assistant inventory={inventory} />;
      case 'profile': return <Profile user={user} setUser={setUser} />;
      default: return <Dashboard inventory={inventory} user={user} mealPlan={mealPlan} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex justify-center selection:bg-emerald-100">
      {/* Mobile container: Fixed height 100dvh for mobile browsers */}
      <main className="w-full max-w-md bg-slate-50 shadow-2xl h-[100dvh] relative flex flex-col overflow-hidden border-x border-slate-200/50">
        
        {/* Main Content Area - Flexible height, scrollable */}
        <div className="flex-1 overflow-y-auto no-scrollbar scroll-smooth relative">
           {/* Padding bottom accounts for bottom nav height + safe area */}
           <div className="pb-28 pt- safe-top px-5 min-h-full">
             {renderContent()}
           </div>
        </div>

        {/* Floating Assistant Button */}
        {!isLoading && currentView !== 'assistant' && (
          <button
            onClick={() => setCurrentView('assistant')}
            className="absolute bottom-24 right-5 w-14 h-14 bg-slate-900 rounded-full shadow-lg shadow-slate-400/30 flex items-center justify-center text-white hover:scale-105 active:scale-90 transition-all z-40 group"
            aria-label="Open Assistant"
          >
            <Sparkles size={24} className="group-hover:animate-pulse text-emerald-400 fill-emerald-400" />
          </button>
        )}

        {/* Bottom Navigation - Fixed at bottom of container */}
        {!isLoading && (
          <nav className="absolute bottom-0 left-0 right-0 bg-white/85 backdrop-blur-xl border-t border-slate-200/60 pb-6 pt-2 px-6 flex justify-between items-center z-50 safe-bottom">
            <button 
              onClick={() => setCurrentView('dashboard')}
              className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all duration-300 w-14 ${currentView === 'dashboard' ? 'text-emerald-600' : 'text-slate-400 active:text-slate-600'}`}
            >
              <LayoutGrid size={24} strokeWidth={currentView === 'dashboard' ? 2.5 : 2} />
              <span className={`text-[10px] font-bold transition-all ${currentView === 'dashboard' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 hidden'}`}>Home</span>
            </button>

            <button 
              onClick={() => setCurrentView('inventory')}
              className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all duration-300 w-14 ${currentView === 'inventory' ? 'text-emerald-600' : 'text-slate-400 active:text-slate-600'}`}
            >
              <List size={24} strokeWidth={currentView === 'inventory' ? 2.5 : 2} />
              <span className={`text-[10px] font-bold transition-all ${currentView === 'inventory' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 hidden'}`}>Stock</span>
            </button>

            <button 
               onClick={() => setCurrentView('recipes')}
               className={`relative -top-6 flex flex-col items-center justify-center w-14 h-14 rounded-full shadow-lg transition-all duration-300 ${
                 currentView === 'recipes' 
                 ? 'bg-emerald-600 text-white scale-110 shadow-emerald-300/50' 
                 : 'bg-white border border-slate-100 text-slate-400 shadow-slate-200'
               }`}
            >
               <UtensilsCrossed size={24} className={currentView === 'recipes' ? '' : ''} />
            </button>

            <button 
              onClick={() => setCurrentView('planner')}
              className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all duration-300 w-14 ${currentView === 'planner' ? 'text-emerald-600' : 'text-slate-400 active:text-slate-600'}`}
            >
              <Calendar size={24} strokeWidth={currentView === 'planner' ? 2.5 : 2} />
              <span className={`text-[10px] font-bold transition-all ${currentView === 'planner' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 hidden'}`}>Plan</span>
            </button>

            <button 
              onClick={() => setCurrentView('profile')}
              className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all duration-300 w-14 ${currentView === 'profile' ? 'text-emerald-600' : 'text-slate-400 active:text-slate-600'}`}
            >
              <User size={24} strokeWidth={currentView === 'profile' ? 2.5 : 2} />
              <span className={`text-[10px] font-bold transition-all ${currentView === 'profile' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 hidden'}`}>Me</span>
            </button>
          </nav>
        )}
      </main>
    </div>
  );
};

export default App;