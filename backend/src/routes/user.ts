import { Router } from 'express';
import { query } from '../db';

const router = Router();

// For simplicity in this demo, we assume a single user or pass a hardcoded user_id header.
// In production, use Auth middleware to extract user_id from token.
const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001'; 

// Get User Profile
router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM users WHERE id = $1', [MOCK_USER_ID]);
    
    if (result.rows.length === 0) {
      // Create default user if not exists
      const defaultUser = await query(
        `INSERT INTO users (id, name, dietary_restrictions, allergies, cuisine_preferences, goals, cooking_skill)
         VALUES ($1, 'Chef', ARRAY[]::text[], ARRAY[]::text[], ARRAY['Italian'], 'maintenance', 'intermediate')
         RETURNING *`,
        [MOCK_USER_ID]
      );
      return res.json(mapUserFromDb(defaultUser.rows[0]));
    }

    res.json(mapUserFromDb(result.rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Update User Profile
router.put('/', async (req, res) => {
  const { 
    name, 
    dietaryRestrictions, 
    allergies, 
    goals, 
    cookingSkill, 
    householdSize, 
    cuisinePreferences, 
    maxCookingTime,
    targetCalories,
    targetProtein,
    supplements
  } = req.body;

  try {
    const result = await query(
      `UPDATE users 
       SET name = $2, 
           dietary_restrictions = $3, 
           allergies = $4, 
           goals = $5, 
           cooking_skill = $6, 
           household_size = $7, 
           cuisine_preferences = $8, 
           max_cooking_time = $9,
           target_calories = $10,
           target_protein = $11,
           supplements = $12,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        MOCK_USER_ID, 
        name, 
        dietaryRestrictions, 
        allergies, 
        goals, 
        cookingSkill, 
        householdSize, 
        cuisinePreferences, 
        maxCookingTime,
        targetCalories,
        targetProtein,
        supplements
      ]
    );
    res.json(mapUserFromDb(result.rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Helper to map snake_case DB columns to camelCase API response
function mapUserFromDb(row: any) {
  return {
    name: row.name,
    dietaryRestrictions: row.dietary_restrictions || [],
    allergies: row.allergies || [],
    goals: row.goals,
    cookingSkill: row.cooking_skill,
    householdSize: row.household_size,
    cuisinePreferences: row.cuisine_preferences || [],
    maxCookingTime: row.max_cooking_time,
    targetCalories: row.target_calories,
    targetProtein: row.target_protein,
    supplements: row.supplements || []
  };
}

export default router;