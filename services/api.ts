import { db } from './mockDb';
import { Ingredient, Recipe, MealPlanDay, UserProfile, ShoppingItem } from '../types';

// This file mimics a frontend API client (e.g., using axios or fetch)
// In a real app, these methods would call: fetch('https://api.kitchenwiz.com/inventory', ...)

export const api = {
  inventory: {
    get: async () => db.inventory.getAll(),
    sync: async (items: Ingredient[]) => db.inventory.save(items),
  },
  
  user: {
    get: async () => db.user.getAll(),
    update: async (profile: UserProfile) => db.user.save(profile),
  },

  recipes: {
    getDiscovered: async () => db.recipes.getAll(),
    saveDiscovered: async (recipes: Recipe[]) => db.recipes.save(recipes),
    
    getSaved: async () => db.savedRecipes.getAll(),
    syncSaved: async (recipes: Recipe[]) => db.savedRecipes.save(recipes),
  },

  mealPlan: {
    get: async () => db.mealPlan.getAll(),
    sync: async (plan: MealPlanDay[]) => db.mealPlan.save(plan),
  },

  shoppingList: {
    get: async () => db.shoppingList.getAll(),
    sync: async (list: ShoppingItem[]) => db.shoppingList.save(list),
  }
};
