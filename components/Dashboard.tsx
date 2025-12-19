import React from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Ingredient, UserProfile, MealPlanDay } from '../types';
import { ShoppingBag, AlertCircle, Clock, Leaf, Package, ChevronRight, Flame, Dumbbell } from 'lucide-react';

interface DashboardProps {
  inventory: Ingredient[];
  user: UserProfile;
  mealPlan: MealPlanDay[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white/95 backdrop-blur-sm p-4 rounded-2xl shadow-xl border border-slate-100 text-sm min-w-[160px] animate-in fade-in zoom-in-95 duration-200 z-50">
        <div className="font-bold text-slate-900 mb-2 capitalize border-b border-slate-100 pb-2 flex justify-between items-center">
          {label}
          <span className="bg-emerald-100 text-emerald-700 text-[10px] px-2 py-0.5 rounded-full font-extrabold">{data.value}</span>
        </div>
        <div className="flex flex-col gap-2">
          {data.items.slice(0, 5).map((item: Ingredient, idx: number) => (
             <div key={idx} className="flex justify-between items-start gap-3 text-xs">
               <span className="font-semibold text-slate-700 truncate max-w-[100px]">{item.name}</span>
               <span className="text-slate-400 whitespace-nowrap font-medium">{item.quantity}</span>
             </div>
          ))}
          {data.items.length > 5 && (
            <div className="text-[10px] text-slate-400 italic pt-1 text-center font-medium">
              + {data.items.length - 5} more
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
};

export const Dashboard: React.FC<DashboardProps> = ({ inventory, user, mealPlan }) => {
  const categoryData = inventory.reduce((acc, item) => {
    const existing = acc.find(x => x.name === item.category);
    if (existing) {
       existing.value += 1;
       existing.items.push(item);
    }
    else { 
       acc.push({ name: item.category, value: 1, items: [item] }); 
    }
    return acc;
  }, [] as { name: string; value: number; items: Ingredient[] }[]);

  const today = new Date();
  const sortedByExpiry = [...inventory].sort((a, b) => 
    new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime()
  );
  
  const expiringItems = inventory.filter(i => {
    const diff = new Date(i.expiryDate).getTime() - today.getTime();
    return diff < (1000 * 3600 * 24 * 3);
  });
  
  const expiringCount = expiringItems.length;
  const nextUp = sortedByExpiry[0];
  const nextUpDays = nextUp ? Math.ceil((new Date(nextUp.expiryDate).getTime() - today.getTime()) / (1000 * 3600 * 24)) : 0;
  const freshCount = inventory.filter(i => ['produce', 'dairy', 'meat'].includes(i.category)).length;
  const pantryCount = inventory.filter(i => ['pantry', 'frozen', 'other'].includes(i.category)).length;

  // Nutrition Logic
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayName = days[today.getDay()];
  const todayPlan = mealPlan.find(d => d.day === todayName);

  const currentCals = (todayPlan?.breakfast?.calories || 0) + (todayPlan?.lunch?.calories || 0) + (todayPlan?.dinner?.calories || 0);
  const targetCals = user.targetCalories || 2000;
  const calPercent = Math.min(100, Math.round((currentCals / targetCals) * 100));

  // Visual Ring for Calories
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (calPercent / 100) * circumference;

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-500">
      {/* Header */}
      <div className="pt-6 pb-2 flex justify-between items-end">
        <div>
           <p className="text-slate-500 font-semibold text-xs uppercase tracking-wider mb-1 opacity-80">{today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
           <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Hello, {user.name || 'Chef'}!</h2>
        </div>
        <div className="w-12 h-12 rounded-full bg-slate-200 border-2 border-white shadow-md overflow-hidden active:scale-95 transition-transform">
            {/* Avatar placeholder */}
            <div className="w-full h-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold text-lg">
                {user.name ? user.name[0].toUpperCase() : 'C'}
            </div>
        </div>
      </div>

      {/* Nutrition Progress Card */}
      <div className="bg-slate-900 rounded-[2rem] p-6 text-white shadow-xl shadow-slate-300/50 relative overflow-hidden transition-all active:scale-[0.99]">
         <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
         
         <div className="flex justify-between items-start relative z-10 mb-6">
            <div>
               <h3 className="font-bold text-lg mb-0.5">Today's Nutrition</h3>
               <p className="text-slate-400 text-xs font-medium">Daily Goal Progress</p>
            </div>
            <div className="px-3 py-1.5 bg-white/10 rounded-full text-xs font-bold backdrop-blur-md text-emerald-300 border border-white/5">
               {todayName}
            </div>
         </div>

         <div className="flex items-center gap-8 relative z-10">
            {/* Calories Ring */}
            <div className="relative w-28 h-28 flex items-center justify-center">
               <svg className="w-full h-full transform -rotate-90">
                  <circle cx="56" cy="56" r={radius} stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-800" />
                  <circle 
                    cx="56" 
                    cy="56" 
                    r={radius} 
                    stroke="currentColor" 
                    strokeWidth="8" 
                    fill="transparent" 
                    strokeDasharray={circumference} 
                    strokeDashoffset={strokeDashoffset} 
                    strokeLinecap="round" 
                    className="text-emerald-500 transition-all duration-1000 ease-out" 
                  />
               </svg>
               <div className="absolute flex flex-col items-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Calories</span>
                  <span className="text-2xl font-bold tracking-tight">{currentCals}</span>
               </div>
            </div>

            {/* Stats List */}
            <div className="flex-1 space-y-5">
               <div>
                  <div className="flex justify-between text-xs mb-2">
                     <span className="text-slate-400 font-bold uppercase tracking-wide flex items-center gap-1.5">
                       <Flame size={12} className="text-emerald-500"/> Goal: {targetCals}
                     </span>
                     <span className="font-bold text-white">{calPercent}%</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                     <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${calPercent}%` }}></div>
                  </div>
               </div>
               
               {user.targetProtein && (
                 <div>
                    <div className="flex justify-between text-xs mb-2">
                       <span className="text-slate-400 font-bold uppercase tracking-wide flex items-center gap-1.5">
                         <Dumbbell size={12} className="text-blue-500"/> Protein
                       </span>
                       <span className="font-bold text-slate-300">Target: {user.targetProtein}g</span>
                    </div>
                    {/* Placeholder for protein tracking - assuming 0 for now as strict tracking isn't in meal plan yet */}
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                       <div className="h-full bg-blue-500 rounded-full w-1/4 opacity-50"></div>
                    </div>
                 </div>
               )}
            </div>
         </div>
      </div>

      {/* Grid Status */}
      <div className="grid grid-cols-2 gap-4">
        {/* Total Items Card */}
        <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between h-36 active:scale-[0.98] transition-all duration-200">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
             <ShoppingBag size={22} />
          </div>
          <div>
            <h3 className="text-3xl font-extrabold text-slate-900 mb-1">{inventory.length}</h3>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Items</p>
          </div>
        </div>

        {/* Expiring Card */}
        <div className={`p-5 rounded-[2rem] border flex flex-col justify-between h-36 transition-all duration-300 active:scale-[0.98] ${expiringCount > 0 ? 'bg-rose-50 border-rose-100' : 'bg-white border-slate-100 shadow-sm'}`}>
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${expiringCount > 0 ? 'bg-rose-100 text-rose-500' : 'bg-slate-50 text-slate-400'}`}>
             <AlertCircle size={22} />
          </div>
          <div>
            <h3 className={`text-3xl font-extrabold mb-1 ${expiringCount > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
               {expiringCount}
            </h3>
            <p className={`text-xs font-bold uppercase tracking-wider ${expiringCount > 0 ? 'text-rose-400' : 'text-slate-400'}`}>Expiring Soon</p>
          </div>
        </div>
      </div>

      {/* Next Up Row */}
      <div className="bg-white p-5 pr-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between active:scale-[0.98] transition-transform cursor-pointer group">
         <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
               <Clock size={24} strokeWidth={2.5} />
            </div>
            <div>
               <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Eat Next</div>
               {nextUp ? (
                 <>
                   <div className="text-lg font-bold text-slate-900 leading-tight mb-0.5">{nextUp.name}</div>
                   <div className={`text-xs font-bold px-2 py-0.5 rounded-md inline-block ${nextUpDays <= 3 ? "bg-rose-100 text-rose-600" : "bg-slate-100 text-slate-500"}`}>
                     Expires in {nextUpDays} days
                   </div>
                 </>
               ) : (
                 <div className="text-slate-500 font-bold text-sm">Pantry is safe</div>
               )}
            </div>
         </div>
         <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-slate-100 transition-colors">
            <ChevronRight size={20} className="text-slate-400" />
         </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
         <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
               <div className="p-2 bg-green-100 rounded-xl text-green-600">
                 <Leaf size={16} />
               </div>
               <span className="font-bold text-slate-700 text-sm">Fresh</span>
            </div>
            <div className="flex items-end gap-2 mb-3">
               <span className="text-2xl font-bold text-slate-900 leading-none">{freshCount}</span>
               <span className="text-xs font-bold text-slate-400 mb-1">items</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
               <div className="h-full bg-green-500 rounded-full" style={{ width: `${inventory.length ? (freshCount / inventory.length) * 100 : 0}%` }} />
            </div>
         </div>

         <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
               <div className="p-2 bg-orange-100 rounded-xl text-orange-600">
                  <Package size={16} />
               </div>
               <span className="font-bold text-slate-700 text-sm">Pantry</span>
            </div>
            <div className="flex items-end gap-2 mb-3">
               <span className="text-2xl font-bold text-slate-900 leading-none">{pantryCount}</span>
               <span className="text-xs font-bold text-slate-400 mb-1">items</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
               <div className="h-full bg-orange-400 rounded-full" style={{ width: `${inventory.length ? (pantryCount / inventory.length) * 100 : 0}%` }} />
            </div>
         </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900 text-lg">Inventory Breakdown</h3>
          </div>
          <div className="h-48 w-full -ml-4">
            {categoryData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={categoryData} barSize={32}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                        dataKey="name" 
                        tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 700}} 
                        interval={0} 
                        tickLine={false} 
                        axisLine={false} 
                        dy={10} 
                    />
                    <Tooltip 
                      content={<CustomTooltip />}
                      cursor={{fill: '#f8fafc', radius: 8}} 
                    />
                    <Bar dataKey="value" fill="#10b981" radius={[8, 8, 8, 8]} />
                 </BarChart>
               </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm font-bold bg-slate-50 rounded-2xl mx-4 border border-dashed border-slate-200">
                 Add items to see stats
              </div>
            )}
          </div>
      </div>
    </div>
  );
};