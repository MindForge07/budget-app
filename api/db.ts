import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(__dirname, '../data', 'budget.db');

// 确保目录存在
import fs from 'fs';
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);

// 初始化数据库表
function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      date TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      color TEXT NOT NULL
    );
  `);

  // 检查是否有默认分类
  const checkStmt = db.prepare('SELECT COUNT(*) as count FROM categories');
  const result = checkStmt.get() as { count: number };

  if (result.count === 0) {
    const insertStmt = db.prepare(`
      INSERT INTO categories (id, name, type, color) VALUES (?, ?, ?, ?)
    `);

    const defaultCategories = [
      ['cat_1', '餐饮', 'expense', '#ef4444'],
      ['cat_2', '交通', 'expense', '#f97316'],
      ['cat_3', '购物', 'expense', '#8b5cf6'],
      ['cat_4', '娱乐', 'expense', '#06b6d4'],
      ['cat_5', '工资', 'income', '#10b981'],
      ['cat_6', '奖金', 'income', '#3b82f6'],
      ['cat_7', '投资', 'income', '#ec4899'],
    ];

    defaultCategories.forEach((cat) => {
      insertStmt.run(...cat);
    });
  }
}

initDb();

export default db;

