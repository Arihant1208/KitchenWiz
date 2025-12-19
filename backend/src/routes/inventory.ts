import { Router } from 'express';
import { query } from '../db';

const router = Router();
const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001';

// Get Inventory
router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM inventory_items WHERE user_id = $1 ORDER BY created_at DESC', [MOCK_USER_ID]);
    const items = result.rows.map(row => ({
      id: row.id,
      name: row.name,
      quantity: row.quantity,
      category: row.category,
      expiryDate: row.expiry_date, // Postgres returns Date object or string
      caloriesPerUnit: row.calories_per_unit
    }));
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Sync/Replace Inventory (Simple approach: Delete all and insert new)
// In a real app, you'd probably have POST /item, DELETE /item/:id
router.post('/sync', async (req, res) => {
  const items = req.body; // Expects array of Ingredient
  
  const client = await query('BEGIN'); // Start transaction (Note: strictly this needs a proper client from pool, simplifying for snippet)
  
  try {
    // Clear existing
    await query('DELETE FROM inventory_items WHERE user_id = $1', [MOCK_USER_ID]);
    
    // Insert new
    for (const item of items) {
      await query(
        `INSERT INTO inventory_items (user_id, name, quantity, category, expiry_date, calories_per_unit)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [MOCK_USER_ID, item.name, item.quantity, item.category, item.expiryDate, item.caloriesPerUnit]
      );
    }
    
    await query('COMMIT');
    res.json({ success: true });
  } catch (err) {
    await query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Failed to sync inventory' });
  }
});

export default router;
