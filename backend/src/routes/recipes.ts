import { Router } from 'express';
import { query } from '../db';

const router = Router();
const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001';

// Get All Discovered Recipes (Not Saved)
// In a real app, discovered recipes might be transient or cached differently.
// Here we store everything but filter by is_saved flag.
router.get('/discovered', async (req, res) => {
  try {
    const result = await query('SELECT * FROM recipes WHERE user_id = $1 AND is_saved = FALSE', [MOCK_USER_ID]);
    res.json(result.rows.map(mapRecipe));
  } catch (err) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Get Saved Recipes
router.get('/saved', async (req, res) => {
  try {
    const result = await query('SELECT * FROM recipes WHERE user_id = $1 AND is_saved = TRUE', [MOCK_USER_ID]);
    res.json(result.rows.map(mapRecipe));
  } catch (err) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Save a list of recipes (Sync logic for discovered)
router.post('/discovered', async (req, res) => {
  const recipes = req.body;
  // This logic is complex because we don't want to duplicate.
  // For this prototype, we'll just insert if not exists logic or simple replace for the "current session" recipes.
  // Simplified: Delete non-saved recipes and re-insert.
  try {
    await query('DELETE FROM recipes WHERE user_id = $1 AND is_saved = FALSE', [MOCK_USER_ID]);
    for (const r of recipes) {
      await insertRecipe(r, false);
    }
    res.json({ success: true });
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: 'Failed' });
  }
});

// Sync saved recipes
router.post('/saved', async (req, res) => {
  const recipes = req.body;
  try {
    // This is destructive sync. In production, use UPSERT or individual endpoints.
    await query('DELETE FROM recipes WHERE user_id = $1 AND is_saved = TRUE', [MOCK_USER_ID]);
    for (const r of recipes) {
      await insertRecipe(r, true);
    }
    res.json({ success: true });
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: 'Failed' });
  }
});

async function insertRecipe(r: any, isSaved: boolean) {
  await query(
    `INSERT INTO recipes (user_id, title, description, ingredients, instructions, prep_time, cook_time, calories, match_score, tags, is_saved)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [MOCK_USER_ID, r.title, r.description, JSON.stringify(r.ingredients), JSON.stringify(r.instructions), r.prepTime, r.cookTime, r.calories, r.matchScore, r.tags, isSaved]
  );
}

function mapRecipe(row: any) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    ingredients: row.ingredients,
    instructions: row.instructions,
    prepTime: row.prep_time,
    cookTime: row.cook_time,
    calories: row.calories,
    matchScore: row.match_score,
    tags: row.tags
  };
}

export default router;
