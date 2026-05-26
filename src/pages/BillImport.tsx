import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBudgetStore } from '../store';
import { parseBillAuto, ParsedTransaction } from '../utils/billParser';
import { ArrowLeft, Upload, Check, X, Edit2, Trash2, FileText } from 'lucide-react';

export default function BillImport() {
  const navigate = useNavigate();
  const { addTransaction, categories } = useBudgetStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<'upload' | 'preview' | 'complete'>('upload');
  const [parsedTransactions, setParsedTransactions] = useState<ParsedTransaction[]>([]);
  const [selectedTransactions, setSelectedTransactions] = useState<Set<number>>(new Set());
  const [billType, setBillType] = useState<'wechat' | 'alipay' | 'unknown'>('unknown');
  const [importing, setImporting] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const { type, transactions } = parseBillAuto(content);
      setBillType(type);
      setParsedTransactions(transactions);
      
      // 默认全选
      setSelectedTransactions(new Set(transactions.map((_, i) => i)));
      setStep('preview');
    };
    reader.readAsText(file);
  };

  const toggleTransaction = (index: number) => {
    const newSelected = new Set(selectedTransactions);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedTransactions(newSelected);
  };

  const toggleAll = () => {
    if (selectedTransactions.size === parsedTransactions.length) {
      setSelectedTransactions(new Set());
    } else {
      setSelectedTransactions(new Set(parsedTransactions.map((_, i) => i)));
    }
  };

  const removeTransaction = (index: number) => {
    const newTransactions = [...parsedTransactions];
    newTransactions.splice(index, 1);
    setParsedTransactions(newTransactions);
    
    const newSelected = new Set(selectedTransactions);
    newSelected.delete(index);
    setSelectedTransactions(newSelected);
  };

  const editTransaction = (index: number, field: keyof ParsedTransaction, value: any) => {
    const newTransactions = [...parsedTransactions];
    newTransactions[index] = { ...newTransactions[index], [field]: value };
    setParsedTransactions(newTransactions);
  };

  const handleImport = async () => {
    if (selectedTransactions.size === 0) return;

    setImporting(true);
    try {
      for (const index of selectedTransactions) {
        const tx = parsedTransactions[index];
        await addTransaction({
          id: `tx-import-${Date.now()}-${index}`,
          type: tx.type,
          amount: tx.amount,
          category: tx.category,
          description: tx.description,
          date: tx.date
        });
      }
      setStep('complete');
    } catch (error) {
      console.error('导入失败:', error);
      alert('导入失败，请重试');
    } finally {
      setImporting(false);
    }
  };

  const getBillTypeName = () => {
    switch (billType) {
      case 'wechat': return '微信支付';
      case 'alipay': return '支付宝';
      default: return '未知';
    }
  };

  const getCategoryColor = (categoryName: string) => {
    const cat = categories.find(c => c.name === categoryName);
    return cat?.color || '#6b7280';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-5xl mx-auto">
        {/* 头部 */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/settings')}
            className="p-2 hover:bg-slate-700/50 rounded-lg text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white">导入账单</h1>
            <p className="text-slate-400 mt-1">导入微信或支付宝的账单文件</p>
          </div>
        </div>

        {/* 上传步骤 */}
        {step === 'upload' && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8">
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-500/20 to-orange-500/20 rounded-full flex items-center justify-center">
                <FileText className="w-12 h-12 text-blue-400" />
              </div>
              <h2 className="text-2xl font-semibold text-white mb-4">选择账单文件</h2>
              <p className="text-slate-400 mb-8 max-w-md mx-auto">
                支持微信和支付宝导出的 CSV 格式账单文件
              </p>
              
              {/* 导出说明 */}
              <div className="grid md:grid-cols-2 gap-4 mb-8 max-w-2xl mx-auto">
                <div className="bg-slate-700/50 rounded-xl p-4 text-left">
                  <h3 className="text-green-400 font-semibold mb-2">微信账单导出</h3>
                  <ol className="text-sm text-slate-300 space-y-1">
                    <li>1. 打开微信 → 我 → 服务 → 钱包</li>
                    <li>2. 账单 → 右上角 ••• → 账单下载</li>
                    <li>3. 选择「CSV格式」，下载并解压</li>
                  </ol>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-4 text-left">
                  <h3 className="text-blue-400 font-semibold mb-2">支付宝账单导出</h3>
                  <ol className="text-sm text-slate-300 space-y-1">
                    <li>1. 打开支付宝 → 我的 → 账单</li>
                    <li>2. 右上角 ••• → 开具交易证明</li>
                    <li>3. 选择「Excel格式」下载</li>
                  </ol>
                </div>
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-orange-500 text-white rounded-xl font-semibold hover:shadow-xl transition-all hover:scale-105"
              >
                <Upload className="w-5 h-5" />
                选择文件
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.CSV"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>
        )}

        {/* 预览步骤 */}
        {step === 'preview' && (
          <div className="space-y-6">
            {/* 账单信息 */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white">账单预览</h2>
                  <p className="text-slate-400 mt-1">
                    已识别为 {getBillTypeName()} 账单，共 {parsedTransactions.length} 条记录
                  </p>
                </div>
                <button
                  onClick={() => setStep('upload')}
                  className="px-4 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-colors"
                >
                  重新选择
                </button>
              </div>
            </div>

            {/* 操作栏 */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-slate-300">
                    <input
                      type="checkbox"
                      checked={selectedTransactions.size === parsedTransactions.length && parsedTransactions.length > 0}
                      onChange={toggleAll}
                      className="w-4 h-4 rounded"
                    />
                    全选 ({selectedTransactions.size}/{parsedTransactions.length})
                  </label>
                </div>
                <button
                  onClick={handleImport}
                  disabled={selectedTransactions.size === 0 || importing}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-orange-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Check className="w-5 h-5" />
                  {importing ? '导入中...' : `导入选中 (${selectedTransactions.size})`}
                </button>
              </div>
            </div>

            {/* 记录列表 */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-700/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-400 w-12">
                        <input
                          type="checkbox"
                          checked={selectedTransactions.size === parsedTransactions.length && parsedTransactions.length > 0}
                          onChange={toggleAll}
                          className="w-4 h-4 rounded"
                        />
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">日期</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">类型</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">金额</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">分类</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">备注</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-400 w-20">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700">
                    {parsedTransactions.map((tx, index) => (
                      <tr key={index} className={`hover:bg-slate-700/30 ${selectedTransactions.has(index) ? 'bg-slate-700/20' : ''}`}>
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedTransactions.has(index)}
                            onChange={() => toggleTransaction(index)}
                            className="w-4 h-4 rounded"
                          />
                        </td>
                        <td className="px-4 py-3 text-white text-sm">
                          <input
                            type="date"
                            value={tx.date}
                            onChange={(e) => editTransaction(index, 'date', e.target.value)}
                            className="bg-slate-700 border border-slate-600 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-blue-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={tx.type}
                            onChange={(e) => editTransaction(index, 'type', e.target.value as 'income' | 'expense')}
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              tx.type === 'income' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                            }`}
                          >
                            <option value="expense">支出</option>
                            <option value="income">收入</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            step="0.01"
                            value={tx.amount}
                            onChange={(e) => editTransaction(index, 'amount', parseFloat(e.target.value))}
                            className={`w-28 bg-slate-700 border border-slate-600 rounded px-2 py-1 text-sm font-semibold text-right focus:outline-none focus:border-blue-500 ${
                              tx.type === 'income' ? 'text-green-400' : 'text-red-400'
                            }`}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={tx.category}
                            onChange={(e) => editTransaction(index, 'category', e.target.value)}
                            className="bg-slate-700 border border-slate-600 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-blue-500"
                          >
                            {categories
                              .filter(c => c.type === tx.type)
                              .map(cat => (
                                <option key={cat.id} value={cat.name}>{cat.name}</option>
                              ))
                            }
                            <option value="其他">其他</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={tx.description}
                            onChange={(e) => editTransaction(index, 'description', e.target.value)}
                            className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-blue-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => removeTransaction(index)}
                            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-600/50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 完成步骤 */}
        {step === 'complete' && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-green-500/20 to-green-600/20 rounded-full flex items-center justify-center">
              <Check className="w-10 h-10 text-green-400" />
            </div>
            <h2 className="text-2xl font-semibold text-white mb-4">导入成功！</h2>
            <p className="text-slate-400 mb-8">
              成功导入 {selectedTransactions.size} 条账单记录
            </p>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => navigate('/records')}
                className="px-6 py-3 bg-slate-700 text-white rounded-xl font-medium hover:bg-slate-600 transition-colors"
              >
                查看记录
              </button>
              <button
                onClick={() => navigate('/')}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-orange-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                返回首页
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
