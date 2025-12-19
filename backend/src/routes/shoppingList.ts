import { Router } from 'express';
import { query } from '../db';

const router = Router();
const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001';

router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM shopping_items WHERE user_id = $1', [MOCK_USER_ID]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.post('/sync', async (req, res) => {
  const list = req.body;
  try {
    await query('DELETE FROM shopping_items WHERE user_id = $1', [MOCK_USER_ID]);
    for (const item of list) {
      await query(
        `INSERT INTO shopping_items (user_id, name, quantity, category, checked)
         VALUES ($1, $2, $3, $4, $5)`,
        [MOCK_USER_ID, item.name, item.quantity, item.category, item.checked]
      );
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed' });
  }
});

export default router;
