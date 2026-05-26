import { useEffect, useState } from 'react';
import { useBudgetStore } from '../store';
import { Transaction } from '../types';
import { Plus, TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();
  const { transactions, stats, fetchTransactions, fetchStats } = useBudgetStore();
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    fetchTransactions();
    fetchStats();
  }, [fetchTransactions, fetchStats]);

  useEffect(() => {
    setRecentTransactions(transactions.slice(0, 10));
  }, [transactions]);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-white">财务概览</h2>
          <p className="text-slate-400 mt-1">管理您的收支情况</p>
        </div>
        <button
          onClick={() => navigate('/records')}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-orange-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
        >
          <Plus className="w-5 h-5" />
          快速记账
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Income Card */}
        <div className="bg-gradient-to-br from-green-500/20 to-green-600/10 border border-green-500/30 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-500/20 rounded-xl">
              <TrendingUp className="w-8 h-8 text-green-400" />
            </div>
            <span className="text-green-400 text-sm font-medium">本月收入</span>
          </div>
          <div className="text-3xl font-bold text-white">
            ¥{stats?.totalIncome.toLocaleString() || '0.00'}
          </div>
        </div>

        {/* Expense Card */}
        <div className="bg-gradient-to-br from-red-500/20 to-red-600/10 border border-red-500/30 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-red-500/20 rounded-xl">
              <TrendingDown className="w-8 h-8 text-red-400" />
            </div>
            <span className="text-red-400 text-sm font-medium">本月支出</span>
          </div>
          <div className="text-3xl font-bold text-white">
            ¥{stats?.totalExpense.toLocaleString() || '0.00'}
          </div>
        </div>

        {/* Balance Card */}
        <div className="bg-gradient-to-br from-blue-500/20 to-orange-500/10 border border-blue-500/30 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <Wallet className="w-8 h-8 text-blue-400" />
            </div>
            <span className="text-blue-400 text-sm font-medium">本月余额</span>
          </div>
          <div className="text-3xl font-bold text-white">
            ¥{stats?.balance.toLocaleString() || '0.00'}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-semibold text-white mb-4">最近记录</h3>
        {recentTransactions.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <p>暂无记录，开始记账吧！</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentTransactions.map((tx) => (
              <div
                key={tx.id} className="flex items-center justify-between p-4 bg-slate-700/50 rounded-xl hover:bg-slate-700/70 transition-colors">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      tx.type === 'income' ? 'bg-green-500/20' : 'bg-red-500/20'
                    }`}
                  >
                    {tx.type === 'income' ? (
                      <ArrowUpRight className="w-5 h-5 text-green-400" />
                    ) : (
                      <ArrowDownRight className="w-5 h-5 text-red-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-white font-medium">{tx.category}</p>
                    <p className="text-slate-400 text-sm">
                      {tx.description || '无备注'} · {tx.date}
                    </p>
                  </div>
                </div>
                <div
                  className={`text-xl font-bold ${
                    tx.type === 'income' ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  {tx.type === 'income' ? '+' : '-'}¥{tx.amount.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

