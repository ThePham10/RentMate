import React from 'react';

/**
 * Bar Chart for Monthly Income (placeholder with mock data)
 */
const MonthlyIncomeChart = ({ /* incomeData */ }) => {
  // TODO: Replace with actual income data from API
  // const incomeData = await incomeService.getMonthlyIncome();
  const mockIncomeData = [
    { month: 'Jul', amount: 4200 },
    { month: 'Aug', amount: 3800 },
    { month: 'Sep', amount: 4500 },
    { month: 'Oct', amount: 4100 },
    { month: 'Nov', amount: 4800 },
    { month: 'Dec', amount: 5200 },
  ];

  const maxAmount = Math.max(...mockIncomeData.map(d => d.amount));
  const totalIncome = mockIncomeData.reduce((sum, d) => sum + d.amount, 0);

  return (
    <div>
      <div className="flex items-baseline justify-between mb-4">
        <div>
          <p className="text-2xl font-bold text-white">${totalIncome.toLocaleString()}</p>
          <p className="text-xs text-gray-400">Last 6 months total</p>
        </div>
        <span className="text-emerald-400 text-sm font-medium">+12.5%</span>
      </div>
      <div className="flex items-end justify-between gap-2 h-32">
        {mockIncomeData.map((data, index) => (
          <div key={data.month} className="flex-1 flex flex-col items-center gap-1">
            <div 
              className="w-full bg-gradient-to-t from-purple-600 to-purple-400 rounded-t-md transition-all duration-500 hover:from-purple-500 hover:to-purple-300"
              style={{ 
                height: `${(data.amount / maxAmount) * 100}%`,
                minHeight: '8px'
              }}
            ></div>
            <span className="text-xs text-gray-500">{data.month}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MonthlyIncomeChart;
