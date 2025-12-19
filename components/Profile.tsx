import React, { useState } from 'react';
import { UserProfile } from '../types';
import { User, ChefHat, Heart, Target, Flame, Dumbbell, Clock, Sparkles, Save, Check } from 'lucide-react';
import { Button } from './ui/Button';

interface ProfileProps {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

export const Profile: React.FC<ProfileProps> = ({ user, setUser }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [showSaved, setShowSaved] = useState(false);

  // Helper to update fields
  const updateField = (key: keyof UserProfile, value: any) => {
    setUser(prev => ({ ...prev, [key]: value }));
  };

  const updateArray = (key: 'dietaryRestrictions' | 'allergies' | 'cuisinePreferences' | 'supplements', value: string) => {
    const arr = value.split(',').map(s => s.trim()).filter(s => s);
    setUser(prev => ({ ...prev, [key]: arr }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate API call delay since the parent component debounces sync
    await new Promise(resolve => setTimeout(resolve, 800));
    setIsSaving(false);
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-24">
      {/* Header */}
      <div className="flex flex-col items-center py-8">
        <div className="w-24 h-24 rounded-full bg-slate-200 border-4 border-white shadow-xl flex items-center justify-center mb-4 relative">
           <div className="w-full h-full rounded-full bg-emerald-500 flex items-center justify-center overflow-hidden">
              <span className="text-white font-bold text-4xl">{user.name ? user.name[0].toUpperCase() : 'C'}</span>
           </div>
           <div className="absolute -bottom-2 -right-2 bg-slate-900 rounded-full p-2 border-2 border-white">
             <ChefHat size={16} className="text-white" />
           </div>
        </div>
        <div className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-1">Kitchen Profile</div>
        <h2 className="text-3xl font-extrabold text-slate-900">{user.name || 'Chef'}</h2>
      </div>

      {/* The Basics */}
      <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 mb-6 border-b border-slate-50 pb-2">
          <User size={20} className="text-emerald-500" />
          <h3 className="font-bold text-lg text-slate-800">The Basics</h3>
        </div>
        
        <div className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 ml-1">Call me...</label>
            <input 
              type="text" 
              value={user.name} 
              onChange={e => updateField('name', e.target.value)}
              className="w-full bg-slate-50 px-4 py-3.5 rounded-2xl text-slate-900 font-semibold border border-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              placeholder="Your Name"
            />
          </div>
          
          <div>
             <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 ml-1">Kitchen Skill Level</label>
             <div className="grid grid-cols-3 gap-2">
                {['beginner', 'intermediate', 'advanced'].map((level) => (
                  <button 
                    key={level}
                    onClick={() => updateField('cookingSkill', level)}
                    className={`py-3 rounded-2xl border transition-all ${user.cookingSkill === level ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                  >
                    <span className="font-bold capitalize block text-sm">
                      {level === 'beginner' ? 'Newbie' : level === 'intermediate' ? 'Home Cook' : 'Pro Chef'}
                    </span>
                  </button>
                ))}
             </div>
          </div>
        </div>
      </div>

      {/* Taste & Restrictions */}
      <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
         <div className="flex items-center gap-2 mb-6 border-b border-slate-50 pb-2">
           <Heart size={20} className="text-rose-500" />
           <h3 className="font-bold text-lg text-slate-800">Taste & Restrictions</h3>
         </div>

         <div className="space-y-6">
            <div>
               <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 ml-1">Favorite Flavors</label>
               <input
                 defaultValue={user.cuisinePreferences?.join(', ')}
                 onBlur={(e) => updateArray('cuisinePreferences', e.target.value)}
                 className="w-full bg-slate-50 px-4 py-3.5 rounded-2xl text-slate-900 font-medium border border-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                 placeholder="e.g. Italian, Mexican, Thai"
               />
            </div>

            <div>
               <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 ml-1">My Food Rules (Diet)</label>
               <input
                 defaultValue={user.dietaryRestrictions?.join(', ')}
                 onBlur={(e) => updateArray('dietaryRestrictions', e.target.value)}
                 className="w-full bg-slate-50 px-4 py-3.5 rounded-2xl text-slate-900 font-medium border border-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                 placeholder="e.g. Vegetarian, Keto, Paleo"
               />
            </div>

            <div>
               <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 ml-1">Avoid (Allergies)</label>
               <input
                 defaultValue={user.allergies?.join(', ')}
                 onBlur={(e) => updateArray('allergies', e.target.value)}
                 className="w-full bg-rose-50 px-4 py-3.5 rounded-2xl text-rose-900 font-medium border border-rose-100 placeholder:text-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                 placeholder="e.g. Peanuts, Shellfish"
               />
            </div>
         </div>
      </div>

      {/* Goals & Limits */}
      <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
         <div className="flex items-center gap-2 mb-6 border-b border-slate-50 pb-2">
           <Target size={20} className="text-blue-500" />
           <h3 className="font-bold text-lg text-slate-800">Body & Fuel</h3>
         </div>

         <div className="space-y-6">
            <div>
               <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 ml-1">Main Objective</label>
               <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                   {[
                     {id: 'maintenance', label: 'Balance', icon: '⚖️'},
                     {id: 'weight-loss', label: 'Get Lean', icon: '🥗'},
                     {id: 'muscle-gain', label: 'Build Muscle', icon: '💪'},
                     {id: 'budget-friendly', label: 'Save Money', icon: '💰'}
                   ].map((goal) => (
                      <button 
                         key={goal.id}
                         onClick={() => updateField('goals', goal.id)}
                         className={`px-5 py-3 rounded-2xl border flex items-center gap-2 whitespace-nowrap transition-all ${user.goals === goal.id ? 'bg-blue-50 border-blue-500' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}
                      >
                         <span>{goal.icon}</span>
                         <span className={`font-bold ${user.goals === goal.id ? 'text-blue-700' : 'text-slate-600'}`}>{goal.label}</span>
                      </button>
                   ))}
               </div>
            </div>

            <div className="flex gap-4">
               <div className="flex-1">
                  <div className="flex items-center gap-1.5 mb-1.5 ml-1">
                     <Flame size={12} className="text-orange-500" />
                     <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Daily Cals</label>
                  </div>
                  <input
                    type="number"
                    placeholder="2000"
                    value={user.targetCalories || ''}
                    onChange={(e) => updateField('targetCalories', parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-50 px-4 py-3.5 rounded-2xl text-slate-900 font-bold border border-slate-100 text-center focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
               </div>
               <div className="flex-1">
                  <div className="flex items-center gap-1.5 mb-1.5 ml-1">
                     <Dumbbell size={12} className="text-blue-500" />
                     <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Protein (g)</label>
                  </div>
                  <input
                    type="number"
                    placeholder="150"
                    value={user.targetProtein || ''}
                    onChange={(e) => updateField('targetProtein', parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-50 px-4 py-3.5 rounded-2xl text-slate-900 font-bold border border-slate-100 text-center focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
               </div>
            </div>

            <div>
               <div className="flex items-center gap-1.5 mb-1.5 ml-1">
                  <Clock size={12} className="text-slate-500" />
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Time Budget (per meal)</label>
               </div>
               <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                  <button 
                    onClick={() => updateField('maxCookingTime', Math.max(15, (user.maxCookingTime || 45) - 15))}
                    className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-200 hover:bg-slate-50 active:scale-95 transition-transform font-bold text-xl text-slate-600"
                  >
                     -
                  </button>
                  <span className="font-bold text-xl text-slate-800">{user.maxCookingTime || 45} min</span>
                  <button 
                    onClick={() => updateField('maxCookingTime', (user.maxCookingTime || 45) + 15)}
                    className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-200 hover:bg-slate-50 active:scale-95 transition-transform font-bold text-xl text-slate-600"
                  >
                     +
                  </button>
               </div>
            </div>
            
            <div>
               <div className="flex items-center gap-1.5 mb-1.5 ml-1">
                  <Sparkles size={12} className="text-violet-500" />
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Supplement Stack</label>
               </div>
               <input
                 defaultValue={user.supplements?.join(', ')}
                 onBlur={(e) => updateArray('supplements', e.target.value)}
                 className="w-full bg-slate-50 px-4 py-3.5 rounded-2xl text-slate-900 font-medium border border-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                 placeholder="e.g. Whey, Creatine, Multivitamin"
               />
            </div>
         </div>
      </div>

      {/* Floating Save Button */}
      <div className="fixed bottom-24 left-5 right-5 z-30">
         <Button 
           onClick={handleSave}
           isLoading={isSaving}
           className="w-full py-4 text-base rounded-2xl shadow-xl shadow-slate-400/20 bg-slate-900 hover:bg-slate-800"
         >
           {showSaved ? (
             <><Check size={20} className="mr-2" /> Saved!</>
           ) : (
             <><Save size={20} className="mr-2" /> Save Profile</>
           )}
         </Button>
      </div>
    </div>
  );
};