import express from 'express';
import db from '../db';

const router = express.Router();

router.get('/', (req, res) => {
  const stmt = db.prepare('SELECT * FROM transactions ORDER BY date DESC, createdAt DESC');
  const transactions = stmt.all();
  res.json(transactions);
});

router.post('/', (req, res) => {
  const { id, type, amount, category, description, date, createdAt } = req.body;
  const stmt = db.prepare(`
    INSERT INTO transactions (id, type, amount, category, description, date, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(id, type, amount, category, description, date, createdAt);
  res.json({ success: true });
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { type, amount, category, description, date } = req.body;
  const stmt = db.prepare(`
    UPDATE transactions
    SET type = ?, amount = ?, category = ?, description = ?, date = ?
    WHERE id = ?
  `);
  stmt.run(type, amount, category, description, date, id);
  res.json({ success: true });
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const stmt = db.prepare('DELETE FROM transactions WHERE id = ?');
  stmt.run(id);
  res.json({ success: true });
});

export default router;

