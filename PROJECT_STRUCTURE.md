# 记账应用项目结构

```
budget-app/
├── .trae/                    # Trae 工具配置目录
│   └── documents/            # 项目文档
│       ├── arch.md           # 技术架构文档
│       └── prd.md            # 产品需求文档
├── api/                      # 后端代码
│   ├── app.ts                # Express 应用配置
│   ├── db.ts                 # SQLite 数据库配置
│   ├── routes/               # API 路由
│   │   ├── auth.ts           # 认证路由
│   │   ├── categories.ts     # 分类管理路由
│   │   ├── stats.ts          # 统计数据路由
│   │   └── transactions.ts   # 交易记录路由
│   └── server.ts             # 服务器入口文件
├── data/                     # SQLite 数据库文件存储
│   └── budget.db             # 数据库文件（运行后自动生成）
├── public/                   # 静态资源
│   └── favicon.svg           # 网站图标
├── src/                      # 前端代码
│   ├── components/           # React 组件
│   │   ├── Empty.tsx         # 空状态组件
│   │   └── Layout.tsx        # 布局组件（侧边栏导航）
│   ├── hooks/                # 自定义 Hooks
│   │   └── useTheme.ts       # 主题切换 Hook
│   ├── lib/                  # 工具库
│   │   └── utils.ts          # 通用工具函数
│   ├── pages/                # 页面组件
│   │   ├── BillImport.tsx    # 账单导入页面
│   │   ├── Home.tsx          # 首页（概览统计）
│   │   ├── Records.tsx       # 记账页面
│   │   ├── Settings.tsx      # 设置页面
│   │   └── Stats.tsx         # 统计分析页面
│   ├── utils/                # 工具函数
│   │   └── billParser.ts     # 微信/支付宝账单解析器
│   ├── App.tsx               # 应用主组件
│   ├── index.css             # 全局样式
│   ├── main.tsx              # 应用入口
│   ├── store.ts              # Zustand 状态管理
│   └── types.ts              # TypeScript 类型定义
├── .gitignore                # Git 忽略文件
├── package.json              # 项目依赖配置
├── PROJECT_STRUCTURE.md      # 项目结构文档
├── README.md                 # 项目说明文档
├── tsconfig.json             # TypeScript 配置
├── tsconfig.node.json        # TypeScript Node 配置
├── vite.config.ts            # Vite 配置
├── tailwind.config.js        # Tailwind CSS 配置
└── postcss.config.js         # PostCSS 配置
```

## 📁 目录说明

| 目录/文件 | 说明 |
|-----------|------|
| `api/` | Express 后端代码，包含数据库和 API 路由 |
| `src/` | React 前端代码，包含页面和组件 |
| `src/pages/` | 页面组件，包含首页、记账、统计、设置、账单导入 |
| `src/components/` | 可复用的 React 组件 |
| `src/utils/` | 工具函数，如账单解析器 |
| `src/store.ts` | Zustand 全局状态管理 |
| `data/` | SQLite 数据库文件存储目录 |

## 🔧 核心功能模块

```
┌─────────────────────────────────────────────────────────┐
│                     前端页面                            │
├─────────────────┬─────────────────┬─────────────────────┤
│    首页         │    记账页       │    统计页           │
│  (Home.tsx)    │  (Records.tsx)  │   (Stats.tsx)       │
│  - 概览统计     │  - 添加记录     │  - 收支图表         │
│  - 快捷记账     │  - 编辑记录     │  - 分类明细         │
│  - 最近记录     │  - 删除记录     │                     │
├─────────────────┴─────────────────┴─────────────────────┤
│    设置页         │    账单导入页                        │
│  (Settings.tsx)  │   (BillImport.tsx)                  │
│  - 分类管理      │  - 微信账单导入                      │
│  - 数据导入导出  │  - 支付宝账单导入                    │
│                 │  - 预览编辑                          │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                     状态管理 (store.ts)                 │
│  - transactions: Transaction[]  // 交易记录            │
│  - categories: Category[]       // 分类列表            │
│  - stats: Stats                 // 统计数据            │
│  - CRUD 操作方法                                        │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                     后端 API                            │
│  GET    /api/transactions     // 获取交易记录          │
│  POST   /api/transactions     // 添加交易记录          │
│  PUT    /api/transactions/:id // 更新交易记录          │
│  DELETE /api/transactions/:id // 删除交易记录          │
│  GET    /api/categories       // 获取分类列表          │
│  POST   /api/categories       // 添加分类              │
│  DELETE /api/categories/:id   // 删除分类              │
│  GET    /api/stats            // 获取统计数据          │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                     数据库 (SQLite)                    │
│  transactions 表: 交易记录                             │
│    - id, type, amount, category, description, date     │
│  categories 表: 分类                                   │
│    - id, name, type, color                             │
└─────────────────────────────────────────────────────────┘
```
