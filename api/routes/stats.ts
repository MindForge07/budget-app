import express from 'express';
import db from '../db';

const router = express.Router();

router.get('/', (req, res) => {
  // 获取本月统计
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  // 总收入
  const incomeStmt = db.prepare(`
    SELECT COALESCE(SUM(amount), 0) as total
    FROM transactions
    WHERE type = 'income' AND date LIKE ?
  `);
  const incomeResult = incomeStmt.get(`${currentMonth}%`) as { total: number };

  // 总支出
  const expenseStmt = db.prepare(`
    SELECT COALESCE(SUM(amount), 0) as total
    FROM transactions
    WHERE type = 'expense' AND date LIKE ?
  `);
  const expenseResult = expenseStmt.get(`${currentMonth}%`) as { total: number };

  // 按分类统计
  const categoryStmt = db.prepare(`
    SELECT category, SUM(amount) as amount, type
    FROM transactions
    WHERE date LIKE ?
    GROUP BY category, type
  `);
  const byCategoryResult = categoryStmt.all(`${currentMonth}%`) as Array<{ category: string; amount: number; type: string }>;

  const byCategory = byCategoryResult.map(item => ({
    category: item.category,
    amount: item.amount,
    type: item.type as 'income' | 'expense'
  }));

  res.json({
    totalIncome: incomeResult.total,
    totalExpense: expenseResult.total,
    balance: incomeResult.total - expenseResult.total,
    byCategory
  });
});

export default router;

