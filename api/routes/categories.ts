import express from 'express';
import db from '../db';

const router = express.Router();

router.get('/', (req, res) => {
  const stmt = db.prepare('SELECT * FROM categories');
  const categories = stmt.all();
  res.json(categories);
});

router.post('/', (req, res) => {
  const { id, name, type, color } = req.body;
  const stmt = db.prepare(`
    INSERT INTO categories (id, name, type, color)
    VALUES (?, ?, ?, ?)
  `);
  stmt.run(id, name, type, color);
  res.json({ success: true });
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const stmt = db.prepare('DELETE FROM categories WHERE id = ?');
  stmt.run(id);
  res.json({ success: true });
});

export default router;

