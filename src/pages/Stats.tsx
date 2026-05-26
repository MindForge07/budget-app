import { useEffect } from 'react';
import { useBudgetStore } from '../store';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Stats() {
  const { stats, categories, fetchStats, fetchCategories } = useBudgetStore();

  useEffect(() => {
    fetchStats();
    fetchCategories();
  }, [fetchStats, fetchCategories]);

  const expenseData = stats?.byCategory.filter(c => c.type === 'expense') || [];
  const incomeData = stats?.byCategory.filter(c => c.type === 'income') || [];

  const getColorForCategory = (categoryName: string) => {
    const cat = categories.find(c => c.name === categoryName);
    return cat?.color || '#6b7280';
  };

  const expenseChartData = {
    labels: expenseData.map(d => d.category),
    datasets: [
      {
        data: expenseData.map(d => d.amount),
        backgroundColor: expenseData.map(d => getColorForCategory(d.category)),
        borderWidth: 0,
        hoverOffset: 10,
      },
    ],
  };

  const incomeChartData = {
    labels: incomeData.map(d => d.category),
    datasets: [
      {
        data: incomeData.map(d => d.amount),
        backgroundColor: incomeData.map(d => getColorForCategory(d.category)),
        borderWidth: 0,
        hoverOffset: 10,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#94a3b8',
          padding: 20,
          font: {
            size: 14,
          },
        },
      },
    },
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white">统计分析</h2>
        <p className="text-slate-400 mt-1">查看您的收支分布情况</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-500/20 to-green-600/10 border border-green-500/30 rounded-2xl p-6 backdrop-blur-sm">
          <p className="text-green-400 text-sm font-medium mb-2">本月收入</p>
          <div className="text-3xl font-bold text-white">
            ¥{stats?.totalIncome.toLocaleString() || '0.00'}
          </div>
        </div>
        <div className="bg-gradient-to-br from-red-500/20 to-red-600/10 border border-red-500/30 rounded-2xl p-6 backdrop-blur-sm">
          <p className="text-red-400 text-sm font-medium mb-2">本月支出</p>
          <div className="text-3xl font-bold text-white">
            ¥{stats?.totalExpense.toLocaleString() || '0.00'}
          </div>
        </div>
        <div className="bg-gradient-to-br from-blue-500/20 to-orange-500/10 border border-blue-500/30 rounded-2xl p-6 backdrop-blur-sm">
          <p className="text-blue-400 text-sm font-medium mb-2">本月余额</p>
          <div className="text-3xl font-bold text-white">
            ¥{stats?.balance.toLocaleString() || '0.00'}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Expense Chart */}
        <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-6">支出分布</h3>
          {expenseData.length > 0 ? (
            <div className="h-80">
              <Doughnut data={expenseChartData} options={chartOptions} />
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <p>暂无支出数据</p>
            </div>
          )}
        </div>

        {/* Income Chart */}
        <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-6">收入分布</h3>
          {incomeData.length > 0 ? (
            <div className="h-80">
              <Doughnut data={incomeChartData} options={chartOptions} />
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <p>暂无收入数据</p>
            </div>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Expense Details */}
        <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4">支出明细</h3>
          {expenseData.length > 0 ? (
            <div className="space-y-3">
              {expenseData.map((item) => (
                <div key={item.category} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: getColorForCategory(item.category) }}
                    />
                    <span className="text-slate-300">{item.category}</span>
                  </div>
                  <span className="text-white font-semibold">
                    ¥{item.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400">暂无数据</p>
          )}
        </div>

        {/* Income Details */}
        <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4">收入明细</h3>
          {incomeData.length > 0 ? (
            <div className="space-y-3">
              {incomeData.map((item) => (
                <div key={item.category} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: getColorForCategory(item.category) }}
                    />
                    <span className="text-slate-300">{item.category}</span>
                  </div>
                  <span className="text-white font-semibold">
                    ¥{item.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400">暂无数据</p>
          )}
        </div>
      </div>
    </div>
  );
}

