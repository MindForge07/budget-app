import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBudgetStore } from '../store';
import { Plus, Trash2, Download, Upload, FileText } from 'lucide-react';

const COLORS = [
  '#ef4444',
  '#f97316',
  '#f59e0b',
  '#84cc16',
  '#10b981',
  '#06b6d4',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#f43f5e',
];

export default function Settings() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    categories,
    fetchCategories,
    addCategory,
    deleteCategory,
    exportData,
    importData,
  } = useBudgetStore();

  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategory, setNewCategory] = useState<{
    name: string;
    type: 'income' | 'expense';
    color: string;
  }>({
    name: '',
    type: 'expense',
    color: COLORS[0],
  });

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    addCategory({
      id: `cat-${Date.now()}`,
      ...newCategory,
    });
    setShowAddCategory(false);
    setNewCategory({ name: '', type: 'expense', color: COLORS[0] });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          if (data.transactions && data.categories) {
            importData(data);
            alert('数据导入成功！');
          } else {
            alert('无效的数据格式');
          }
        } catch (err) {
          alert('文件解析失败');
        }
      };
      reader.readAsText(file);
    }
  };

  const incomeCategories = categories.filter((c) => c.type === 'income');
  const expenseCategories = categories.filter((c) => c.type === 'expense');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white">设置</h2>
        <p className="text-slate-400 mt-1">管理您的记账分类和数据</p>
      </div>

      {/* Data Management */}
      <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-semibold text-white mb-4">数据管理</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-blue-500/10 to-orange-500/10 border border-blue-500/20 rounded-xl p-4">
            <h4 className="text-white font-medium mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-400" />
              账单导入
            </h4>
            <p className="text-slate-400 text-sm mb-4">
              批量导入微信或支付宝的账单记录
            </p>
            <button
              onClick={() => navigate('/import')}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-orange-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              <Upload className="w-5 h-5" />
              导入账单
            </button>
          </div>
          <div className="bg-slate-700/30 rounded-xl p-4">
            <h4 className="text-white font-medium mb-3 flex items-center gap-2">
              <Download className="w-5 h-5 text-green-400" />
              数据管理
            </h4>
            <p className="text-slate-400 text-sm mb-4">
              导出或导入记账数据备份
            </p>
            <div className="flex gap-2">
              <button
                onClick={exportData}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-slate-700 text-white rounded-lg font-medium hover:bg-slate-600 transition-all"
              >
                <Download className="w-4 h-4" />
                导出
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-slate-700 text-white rounded-lg font-medium hover:bg-slate-600 transition-all"
              >
                <Upload className="w-4 h-4" />
                导入
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-white">分类管理</h3>
          <button
            onClick={() => setShowAddCategory(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-orange-500 text-white rounded-lg font-medium hover:shadow-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            添加分类
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Expense Categories */}
          <div>
            <h4 className="text-lg font-medium text-red-400 mb-4">支出分类</h4>
            <div className="space-y-2">
              {expenseCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between p-3 bg-slate-700/50 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-white">{cat.name}</span>
                  </div>
                  <button
                    onClick={() => deleteCategory(cat.id)}
                    className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-600/50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Income Categories */}
          <div>
            <h4 className="text-lg font-medium text-green-400 mb-4">收入分类</h4>
            <div className="space-y-2">
              {incomeCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between p-3 bg-slate-700/50 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-white">{cat.name}</span>
                  </div>
                  <button
                    onClick={() => deleteCategory(cat.id)}
                    className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-600/50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Category Modal */}
      {showAddCategory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-slate-700">
            <h3 className="text-xl font-semibold text-white mb-6">添加分类</h3>
            <form onSubmit={handleAddCategory} className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">分类名称</label>
                <input
                  type="text"
                  required
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="请输入分类名称"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">类型</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setNewCategory({ ...newCategory, type: 'expense' })}
                    className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                      newCategory.type === 'expense'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : 'bg-slate-700/50 text-slate-400'
                    }`}
                  >
                    支出
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewCategory({ ...newCategory, type: 'income' })}
                    className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                      newCategory.type === 'income'
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-slate-700/50 text-slate-400'
                    }`}
                  >
                    收入
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">颜色</label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewCategory({ ...newCategory, color })}
                      className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                        newCategory.color === color ? 'border-white' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddCategory(false)}
                  className="flex-1 py-3 bg-slate-700 text-white rounded-xl font-medium hover:bg-slate-600 transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-orange-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  添加
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

