import { Router } from 'express';
import { query } from '../db';

const router = Router();
const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001';

router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM meal_plans WHERE user_id = $1 ORDER BY id', [MOCK_USER_ID]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.post('/sync', async (req, res) => {
  const plan = req.body; // Array of MealPlanDay
  try {
    await query('DELETE FROM meal_plans WHERE user_id = $1', [MOCK_USER_ID]);
    for (const day of plan) {
      await query(
        `INSERT INTO meal_plans (user_id, day, breakfast, lunch, dinner)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          MOCK_USER_ID, 
          day.day, 
          day.breakfast ? JSON.stringify(day.breakfast) : null, 
          day.lunch ? JSON.stringify(day.lunch) : null, 
          day.dinner ? JSON.stringify(day.dinner) : null
        ]
      );
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed' });
  }
});

export default router;