import { Router } from 'express';
import { getDB } from '../db/db';

const router = Router();

// List saved houses
router.get('/', async (req, res) => {
  try {
    const db = await getDB();
    const houses = await db.all('SELECT * FROM saved_houses ORDER BY created_at DESC');
    res.json(houses);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch saved houses' });
  }
});

// Save a house
router.post('/', async (req, res) => {
  const { url, address, price, image_url, features, notes } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    const db = await getDB();
    const result = await db.run(
      `INSERT INTO saved_houses (url, address, price, image_url, features, notes) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [url, address, price, image_url, JSON.stringify(features || []), notes]
    );
    res.status(201).json({ id: result.lastID, ...req.body });
  } catch (error: any) {
    if (error.code === 'SQLITE_CONSTRAINT') {
        return res.status(409).json({ error: 'House already saved' });
    }
    res.status(500).json({ error: 'Failed to save house' });
  }
});

// Update notes for a house
router.patch('/:id', async (req, res) => {
    const { id } = req.params;
    const { notes } = req.body;

    try {
        const db = await getDB();
        await db.run('UPDATE saved_houses SET notes = ? WHERE id = ?', [notes, id]);
        res.json({ message: 'Notes updated' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update notes' });
    }
});


// Delete a house
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const db = await getDB();
    await db.run('DELETE FROM saved_houses WHERE id = ?', [id]);
    res.json({ message: 'House deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete house' });
  }
});

export default router;
