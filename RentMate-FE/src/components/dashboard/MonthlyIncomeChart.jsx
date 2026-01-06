import React, { useMemo } from 'react';

/**
 * Bar Chart for Monthly Income
 * @param {Array} incomeData - Array of payment objects with createdAt/paidAt and amount
 * @param {boolean} loading - Whether data is still loading
 * @param {string} variant - 'dark' or 'light' theme
 */
const MonthlyIncomeChart = ({ incomeData = [], loading = false, variant = 'dark' }) => {
  const isDark = variant === 'dark';
  // Process payment data into monthly totals for the last 6 months
  const { chartData, totalIncome, growthPercent } = useMemo(() => {
    const now = new Date();
    const months = [];
    
    // Generate last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        month: date.toLocaleString('default', { month: 'short' }),
        year: date.getFullYear(),
        monthIndex: date.getMonth(),
        amount: 0,
      });
    }

    // Aggregate payments by month
    if (Array.isArray(incomeData) && incomeData.length > 0) {
      incomeData.forEach((payment) => {
        // Use paidAt, createdAt, or paymentDate
        const paymentDate = new Date(payment.paidAt || payment.createdAt || payment.paymentDate);
        const paymentMonth = paymentDate.getMonth();
        const paymentYear = paymentDate.getFullYear();
        const amount = parseFloat(payment.amount) || 0;

        // Find matching month in our chart data
        const monthData = months.find(
          (m) => m.monthIndex === paymentMonth && m.year === paymentYear
        );
        if (monthData) {
          monthData.amount += amount;
        }
      });
    }

    // Calculate totals and growth
    const total = months.reduce((sum, m) => sum + m.amount, 0);
    
    // Calculate growth (compare last 3 months to previous 3 months)
    const recent3 = months.slice(3).reduce((sum, m) => sum + m.amount, 0);
    const previous3 = months.slice(0, 3).reduce((sum, m) => sum + m.amount, 0);
    const growth = previous3 > 0 ? ((recent3 - previous3) / previous3) * 100 : 0;

    return {
      chartData: months,
      totalIncome: total,
      growthPercent: growth,
    };
  }, [incomeData]);

  const maxAmount = Math.max(...chartData.map((d) => d.amount), 1);
  const hasData = totalIncome > 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-baseline justify-between mb-4">
        <div>
          <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            ${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </p>
          <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Last 6 months total</p>
        </div>
        {hasData && (
          <span
            className={`text-sm font-medium ${
              growthPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {growthPercent >= 0 ? '+' : ''}
            {growthPercent.toFixed(1)}%
          </span>
        )}
      </div>
      <div className="flex items-end justify-between gap-2 h-32">
        {chartData.map((data) => (
          <div key={`${data.month}-${data.year}`} className="flex-1 flex flex-col items-center gap-1">
            <div
              className={`w-full rounded-t-md transition-all duration-500 ${
                data.amount > 0
                  ? 'bg-gradient-to-t from-purple-600 to-purple-400 hover:from-purple-500 hover:to-purple-300'
                  : isDark ? 'bg-gray-700' : 'bg-gray-200'
              }`}
              style={{
                height: hasData ? `${(data.amount / maxAmount) * 100}%` : '8px',
                minHeight: '8px',
              }}
              title={`$${data.amount.toLocaleString()}`}
            ></div>
            <span className={`text-xs whitespace-nowrap ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>{data.month}</span>
          </div>
        ))}
      </div>
      {!hasData && (
        <p className={`text-xs mt-3 text-center italic ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>No payment data yet</p>
      )}
    </div>
  );
};

export default MonthlyIncomeChart;
