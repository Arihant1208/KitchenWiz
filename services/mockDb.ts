import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ingredient, Recipe, MealPlanDay, UserProfile, ShoppingItem } from '../types';

// Initial Mock Data
const INITIAL_INVENTORY: Ingredient[] = [
  { id: '1', name: 'Eggs', quantity: '12', category: 'dairy', expiryDate: '2023-12-10' },
  { id: '2', name: 'Spinach', quantity: '200g', category: 'produce', expiryDate: '2023-12-05' },
  { id: '3', name: 'Chicken Breast', quantity: '500g', category: 'meat', expiryDate: '2023-12-07' },
  { id: '4', name: 'Rice', quantity: '1kg', category: 'pantry', expiryDate: '2024-06-01' },
];

const INITIAL_USER: UserProfile = {
  name: 'Chef',
  dietaryRestrictions: [],
  allergies: [],
  goals: 'maintenance',
  cookingSkill: 'intermediate',
  householdSize: 2,
  cuisinePreferences: ['Italian'],
  maxCookingTime: 45,
  targetCalories: 2000,
  targetProtein: 150,
  supplements: []
};

// Generic Database Table Class for AsyncStorage
class Table<T> {
  private key: string;
  private defaultData: T;

  constructor(key: string, defaultData: T) {
    this.key = key;
    this.defaultData = defaultData;
  }

  async getAll(): Promise<T> {
    try {
      const data = await AsyncStorage.getItem(this.key);
      if (data) {
        return JSON.parse(data);
      }
      // Initialize if empty
      await this.save(this.defaultData);
      return this.defaultData;
    } catch (e) {
      console.error('Storage Error', e);
      return this.defaultData;
    }
  }

  async save(data: T): Promise<void> {
    try {
      await AsyncStorage.setItem(this.key, JSON.stringify(data));
    } catch (e) {
      console.error('Storage Save Error', e);
    }
  }
}

// Initialize "Tables"
export const db = {
  inventory: new Table<Ingredient[]>('inventory', INITIAL_INVENTORY),
  user: new Table<UserProfile>('user', INITIAL_USER),
  mealPlan: new Table<MealPlanDay[]>('mealPlan', []),
  recipes: new Table<Recipe[]>('recipes', []),
  savedRecipes: new Table<Recipe[]>('savedRecipes', []),
  shoppingList: new Table<ShoppingItem[]>('shoppingList', [])
};