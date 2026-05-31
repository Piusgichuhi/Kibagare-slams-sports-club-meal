/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Player, Order } from '../types';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie 
} from 'recharts';
import { 
  TrendingUp, 
  DollarSign, 
  Utensils, 
  Users, 
  Calendar, 
  User, 
  PieChart as PieIcon, 
  Activity, 
  AlertCircle,
  Clock,
  Award,
  ChevronRight
} from 'lucide-react';

interface PerformanceDashboardProps {
  players: Player[];
  orders: Order[];
}

export const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({ players, orders }) => {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('all');
  const [budgetCapPerDay, setBudgetCapPerDay] = useState<number>(150);

  // Active Players count
  const activePlayersCount = useMemo(() => players.filter(p => p.isActive).length, [players]);

  // Normalize order dates to keep chronological data clean
  const sortedOrdersByDate = useMemo(() => {
    return [...orders].sort((a, b) => {
      const dateA = new Date(a.orderDate).getTime();
      const dateB = new Date(b.orderDate).getTime();
      return dateA - dateB;
    });
  }, [orders]);

  // Chronological Budget and Consumption Utility Data
  const budgetData = useMemo(() => {
    const datesMap: { [key: string]: { actual: number; count: number } } = {};
    
    // Default initial dates if empty to avoid blank recharts graphs
    if (orders.length === 0) {
      const today = new Date().toLocaleDateString();
      return [
        { date: today, actual: 0, budgetLimit: budgetCapPerDay, count: 0 },
      ];
    }

    orders.forEach(order => {
      const rawDate = order.orderDate;
      // Format to short date e.g. "May 28" or "2026-05-28"
      let formattedDate = rawDate;
      try {
        const d = new Date(rawDate);
        if (!isNaN(d.getTime())) {
          formattedDate = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        }
      } catch (e) {
        // Fallback to raw orderDate
      }

      if (!datesMap[formattedDate]) {
        datesMap[formattedDate] = { actual: 0, count: 0 };
      }
      datesMap[formattedDate].actual += order.mealPrice;
      datesMap[formattedDate].count += 1;
    });

    // Sort key dates chronologically based on their original timestamp
    return Object.keys(datesMap).map(dateStr => {
      return {
        date: dateStr,
        actual: parseFloat(datesMap[dateStr].actual.toFixed(2)),
        budgetLimit: budgetCapPerDay,
        mealsCount: datesMap[dateStr].count
      };
    });
  }, [orders, budgetCapPerDay]);

  // Performance calculations per athlete (Leaderboard)
  const playerStats = useMemo(() => {
    return players.map(player => {
      const playerOrders = orders.filter(o => o.playerId === player.id);
      const totalSpent = playerOrders.reduce((sum, o) => sum + o.mealPrice, 0);
      const mealsCount = playerOrders.length;
      
      // Calculate split by meal time
      const breakfastCount = playerOrders.filter(o => o.mealTime === 'breakfast').length;
      const lunchCount = playerOrders.filter(o => o.mealTime === 'lunch').length;
      const dinnerCount = playerOrders.filter(o => o.mealTime === 'dinner').length;

      return {
        id: player.id,
        name: player.name,
        jerseyNumber: player.jerseyNumber,
        position: player.position,
        isActive: player.isActive,
        avatarColor: player.avatarColor || '#dc2626',
        totalSpent: parseFloat(totalSpent.toFixed(2)),
        mealsCount,
        categorySplits: [
          { name: 'Breakfast', value: breakfastCount, color: '#f59e0b' },
          { name: 'Lunch', value: lunchCount, color: '#10b981' },
          { name: 'Dinner', value: dinnerCount, color: '#3b82f6' }
        ]
      };
    }).sort((a, b) => b.totalSpent - a.totalSpent); // Rank by expenditure/performance
  }, [players, orders]);

  // Cumulative metrics for quick analysis cards
  const summaryMetrics = useMemo(() => {
    const totalSpent = orders.reduce((sum, o) => sum + o.mealPrice, 0);
    const totalMealsValue = orders.length;
    const avgMealPrice = totalMealsValue > 0 ? totalSpent / totalMealsValue : 0;
    
    // Find highest consuming athlete
    const topAthlete = playerStats.length > 0 && playerStats[0].mealsCount > 0 ? playerStats[0] : null;

    return {
      totalSpent: parseFloat(totalSpent.toFixed(2)),
      totalMeals: totalMealsValue,
      avgMealPrice: parseFloat(avgMealPrice.toFixed(2)),
      topAthleteName: topAthlete ? topAthlete.name : 'N/A',
      topAthleteSpent: topAthlete ? topAthlete.totalSpent : 0
    };
  }, [orders, playerStats]);

  // Selected athlete detailed drill-down data
  const selectedPlayerDetail = useMemo(() => {
    if (selectedPlayerId === 'all') return null;
    return playerStats.find(p => p.id === selectedPlayerId) || null;
  }, [selectedPlayerId, playerStats]);

  const selectedPlayerOrders = useMemo(() => {
    if (selectedPlayerId === 'all') return [];
    return sortedOrdersByDate.filter(o => o.playerId === selectedPlayerId);
  }, [selectedPlayerId, sortedOrdersByDate]);

  // Overall category chart values
  const categoryChartData = useMemo(() => {
    const breakfast = orders.filter(o => o.mealTime === 'breakfast').length;
    const lunch = orders.filter(o => o.mealTime === 'lunch').length;
    const dinner = orders.filter(o => o.mealTime === 'dinner').length;

    return [
      { name: 'Breakfast', value: breakfast, color: '#ef4444' },
      { name: 'Lunch', value: lunch, color: '#dc2626' },
      { name: 'Dinner', value: dinner, color: '#991b1b' }
    ].filter(c => c.value > 0);
  }, [orders]);

  const RED_GRADIENTS_THEME = ['#ef4444', '#dc2626', '#991b1b', '#b91c1c', '#f87171', '#7f1d1d'];

  return (
    <div className="space-y-6 text-left animate-[fadeIn_0.5s_ease-out]" id="performance-dashboard-root">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-sans font-black tracking-tight text-neutral-900 dark:text-white uppercase italic flex items-center gap-2">
            <Activity className="w-5 h-5 text-red-600 animate-pulse" /> ATHLETE PERFORMANCE ANALYTICS
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Realtime metrics showing athlete nutritional compliance, budget limits, and pantry consumption patterns.
          </p>
        </div>

        {/* Dynamic Budget Cap control */}
        <div className="flex items-center gap-2.5 bg-neutral-105 bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 py-1.5 px-3 rounded-xl max-w-fit">
          <span className="text-[10px] font-mono font-bold text-neutral-400 dark:text-neutral-500 uppercase">Daily Budget Target limit:</span>
          <div className="flex items-center gap-1">
            <span className="text-xs text-neutral-500 font-bold">KSh </span>
            <input 
              type="number"
              min="10"
              max="1000"
              step="10"
              value={budgetCapPerDay}
              onChange={(e) => setBudgetCapPerDay(Math.max(10, parseInt(e.target.value) || 0))}
              className="w-16 text-xs text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-950 px-2 py-0.5 rounded border border-neutral-250 dark:border-white/10 text-center font-mono font-bold focus:outline-none focus:ring-1 focus:ring-red-500"
            />
          </div>
        </div>
      </div>

      {/* DASHBOARD METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 p-4.5 rounded-2xl flex items-center gap-4 hover:border-red-600/20 transition-all shadow-xs">
          <div className="p-3 bg-red-100 dark:bg-red-950/20 text-red-600 dark:text-red-500 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[9px] font-mono font-black text-neutral-450 dark:text-neutral-500 uppercase tracking-widest leading-none">CUMULATIVE COST</p>
            <p className="text-2xl font-black font-sans text-neutral-900 dark:text-white mt-1 italic">KSh {summaryMetrics.totalSpent.toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 p-4.5 rounded-2xl flex items-center gap-4 hover:border-red-600/20 transition-all shadow-xs">
          <div className="p-3 bg-red-100 dark:bg-red-950/20 text-red-600 dark:text-red-500 rounded-xl">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[9px] font-mono font-black text-neutral-455 dark:text-neutral-500 uppercase tracking-widest leading-none">MEALS CONSUMED</p>
            <p className="text-2xl font-black font-sans text-neutral-900 dark:text-white mt-1 italic">
              {summaryMetrics.totalMeals < 10 ? `0${summaryMetrics.totalMeals}` : summaryMetrics.totalMeals}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 p-4.5 rounded-2xl flex items-center gap-4 hover:border-red-600/20 transition-all shadow-xs">
          <div className="p-3 bg-red-100 dark:bg-red-950/20 text-red-600 dark:text-red-500 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[9px] font-mono font-black text-neutral-450 dark:text-neutral-500 uppercase tracking-widest leading-none">AVERAGE COST/MEAL</p>
            <p className="text-2xl font-black font-sans text-neutral-900 dark:text-white mt-1 italic">KSh {summaryMetrics.avgMealPrice.toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 p-4.5 rounded-2xl flex items-center gap-4 hover:border-red-600/20 transition-all shadow-xs">
          <div className="p-3 bg-red-100 dark:bg-red-950/20 text-red-600 dark:text-red-500 rounded-xl">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[9px] font-mono font-black text-neutral-455 dark:text-neutral-500 uppercase tracking-widest leading-none">MVP COMPLIANCE</p>
            <p className="text-xs font-black font-sans text-neutral-900 dark:text-white mt-1.5 uppercase truncate tracking-tight">{summaryMetrics.topAthleteName}</p>
            <span className="text-[9px] font-mono text-neutral-400 block">KSh {summaryMetrics.topAthleteSpent.toFixed(2)} total spent</span>
          </div>
        </div>
      </div>

      {/* CHARTS CONTAINER GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* BUDGET UTILIZATION AREA CHART */}
        <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-[24px] p-5 sm:p-6 shadow-sm lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-neutral-100 dark:border-white/5 pb-3">
            <div>
              <p className="text-[9px] font-mono text-red-600 dark:text-red-550 font-bold uppercase tracking-widest leading-none">// DAILY DRILL REPORT</p>
              <h3 className="font-sans font-black text-xs sm:text-sm uppercase text-neutral-900 dark:text-white mt-1 italic">
                Daily Budget Utilization & Expenditure Trend
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-[9px] font-mono font-bold text-neutral-400 uppercase">
                <span className="w-2 h-2 rounded-full bg-red-600 shrink-0" /> Actual Spend
              </span>
              <span className="inline-flex items-center gap-1.5 text-[9px] font-mono font-bold text-neutral-400 uppercase">
                <span className="w-2.5 h-0.5 bg-neutral-400 dark:bg-neutral-600 shrink-0" /> Target Cap
              </span>
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full text-xs">
            {orders.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-neutral-400 dark:text-neutral-500 space-y-2">
                <Calendar className="w-10 h-10 stroke-1 text-neutral-300" />
                <p className="text-xs font-mono">No order records located inside kitchen log.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={budgetData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e1e1" className="dark:hidden opacity-50" />
                  <CartesianGrid strokeDasharray="3 3" stroke="#333333" className="hidden dark:block opacity-20" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fill: 'currentColor' }} 
                    className="text-[9px] font-mono text-neutral-400 dark:text-neutral-500"
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fill: 'currentColor' }} 
                    className="text-[9px] font-mono text-neutral-400 dark:text-neutral-500"
                    domain={[0, 'auto']}
                    tickFormatter={(val) => `KSh ${val}`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: 'rgba(0,0,0,0.85)', 
                      borderRadius: '12px', 
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '11px',
                      fontFamily: 'monospace'
                    }}
                    formatter={(value: any, name: any) => [
                      `KSh ${parseFloat(value).toFixed(2)}`, 
                      name === 'actual' ? 'Actual Cost' : 'Allowed Limit'
                    ]}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="actual" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorActual)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="budgetLimit" 
                    stroke="#525252" 
                    strokeWidth={1}
                    strokeDasharray="4 4"
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* MEAL TIME DISTRIBUTION POP CARD */}
        <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-[24px] p-5 sm:p-6 shadow-sm lg:col-span-4 flex flex-col justify-between space-y-4">
          <div className="border-b border-neutral-100 dark:border-white/5 pb-3">
            <p className="text-[9px] font-mono text-red-600 dark:text-red-550 font-bold uppercase tracking-widest leading-none">// MICRO SECTOR DIST</p>
            <h3 className="font-sans font-black text-xs sm:text-sm uppercase text-neutral-900 dark:text-white mt-1 italic">
              Meal Service Schedule
            </h3>
          </div>

          <div className="relative h-44 sm:h-48 flex items-center justify-center">
            {orders.length === 0 ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-neutral-400 dark:text-neutral-500 space-y-1">
                <PieIcon className="w-8 h-8 stroke-1 text-neutral-300" />
                <p className="text-[10px] font-mono">- Empty Split -</p>
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(val) => [val, 'Count']}
                      contentStyle={{ background: '#111', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '10px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] font-mono uppercase text-neutral-400">Total</span>
                  <span className="text-xl font-black text-neutral-900 dark:text-white">{summaryMetrics.totalMeals}</span>
                </div>
              </>
            )}
          </div>

          {/* Color Key Guide list */}
          <div className="space-y-2.5 pt-2">
            {categoryChartData.map((item) => {
              const pct = summaryMetrics.totalMeals > 0 ? ((item.value / summaryMetrics.totalMeals) * 100).toFixed(0) : '0';
              return (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-bold uppercase text-neutral-700 dark:text-neutral-300">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-[10px] font-mono">{item.name}</span>
                  </div>
                  <span className="font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                    {item.value} order{item.value !== 1 ? 's' : ''} ({pct}%)
                  </span>
                </div>
              );
            })}
            {categoryChartData.length === 0 && (
              <p className="text-[10px] text-center text-neutral-400 font-mono py-2">Provide orders to populate splits</p>
            )}
          </div>
        </div>

      </div>

      {/* ATHLETE ROSTER RANKING LEADERBOARD + INDIVIDUAL DRILL SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* PLAYER BUDGET & MEALS RANKINGS TABLE */}
        <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-[24px] p-5 sm:p-6 shadow-sm lg:col-span-7 space-y-4">
          <div className="border-b border-neutral-100 dark:border-white/5 pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-[9px] font-mono text-red-600 dark:text-red-550 font-bold uppercase tracking-widest leading-none">// ROSTER DISPATCH BOARD</p>
              <h3 className="font-sans font-black text-xs sm:text-sm uppercase text-neutral-900 dark:text-white mt-1 italic">
                Athlete Meal Consumption Leaderboard
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded text-[8.5px] font-mono font-bold bg-neutral-100 dark:bg-neutral-950 text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-white/5">
              COMPLIANCE RANKED
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-100 dark:border-white/5 text-neutral-400 dark:text-neutral-500 font-mono text-[9px] uppercase tracking-widest">
                  <th className="pb-3.5 pl-2 font-bold">Athlete Pool</th>
                  <th className="pb-3.5 font-bold text-center">Meals</th>
                  <th className="pb-3.5 font-bold text-right pr-4">Total Value</th>
                  <th className="pb-3.5 font-bold text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-white/5">
                {playerStats.map((p, index) => (
                  <tr 
                    key={p.id} 
                    className={`group hover:bg-neutral-50 dark:hover:bg-[#151515]/50 transition-colors ${
                      selectedPlayerId === p.id 
                        ? 'bg-red-500/5 dark:bg-red-600/5 text-red-600' 
                        : 'text-neutral-800 dark:text-neutral-200'
                    }`}
                  >
                    <td className="py-3 px-2 flex items-center gap-3">
                      {/* Avatar */}
                      <div 
                        className="w-7 h-7 rounded-lg text-[10px] font-sans font-black text-white italic flex items-center justify-center shrink-0"
                        style={{ backgroundColor: p.avatarColor }}
                      >
                        {p.name.charAt(0)}{p.jerseyNumber}
                      </div>
                      <div>
                        <p className="font-bold font-sans tracking-tight text-neutral-900 dark:text-white group-hover:text-red-600 transition-colors">
                          {p.name}
                        </p>
                        <span className="text-[9px] font-mono text-neutral-450 dark:text-neutral-500">
                          #{p.jerseyNumber} • {p.position}
                        </span>
                      </div>
                      {!p.isActive && (
                        <span className="text-[7.5px] font-mono font-bold bg-neutral-100 text-neutral-400 rounded px-1 lowercase py-0.5 select-none shrink-0" title="Roster Reserve status">
                          reserve
                        </span>
                      )}
                    </td>

                    <td className="py-3 text-center font-mono font-bold text-xs">
                      {p.mealsCount < 10 ? `0${p.mealsCount}` : p.mealsCount}
                    </td>

                    <td className="py-3 text-right pr-4 font-mono font-bold text-neutral-900 dark:text-white text-xs">
                      KSh {p.totalSpent.toFixed(2)}
                    </td>

                    <td className="py-3 text-center">
                      <button 
                        type="button"
                        onClick={() => setSelectedPlayerId(p.id)}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold uppercase transition-all cursor-pointer ${
                          selectedPlayerId === p.id 
                            ? 'bg-red-600 text-white shadow-xs' 
                            : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-200'
                        }`}
                      >
                        View Details
                        <ChevronRight className="w-3 h-3 shrink-0" />
                      </button>
                    </td>
                  </tr>
                ))}
                {playerStats.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-neutral-400 dark:text-neutral-500 font-mono text-[10px]">
                      Roster is completely empty. Please add players under 'Roster Directory' first.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* SELECTED ATHLETIC STATS DRILL-DOWN */}
        <div className="bg-white dark:bg-[#121212] border border-neutral-200 dark:border-white/5 rounded-[24px] p-5 sm:p-6 shadow-sm lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="border-b border-neutral-100 dark:border-white/5 pb-3">
            <p className="text-[9px] font-mono text-red-600 dark:text-red-550 font-bold uppercase tracking-widest leading-none">// PERFORMANCE CARD RADAR</p>
            <h3 className="font-sans font-black text-xs sm:text-sm uppercase text-neutral-900 dark:text-white mt-1 italic">
              Individual Athlete Insights
            </h3>
          </div>

          <div className="flex-1 space-y-4">
            {selectedPlayerDetail ? (
              <div className="space-y-4 animate-[fadeIn_0.3s_ease-out]">
                {/* Header card info */}
                <div className="p-3.5 rounded-2xl bg-neutral-105 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-white/5 flex items-start gap-3.5 relative">
                  <div 
                    className="w-10 h-10 rounded-xl text-md font-sans font-black text-white italic flex items-center justify-center shrink-0 ring-2 ring-white/10"
                    style={{ backgroundColor: selectedPlayerDetail.avatarColor }}
                  >
                    {selectedPlayerDetail.name.charAt(0)}{selectedPlayerDetail.jerseyNumber}
                  </div>
                  <div>
                    <h4 className="font-sans font-black text-xs uppercase text-neutral-900 dark:text-white tracking-tight leading-none">
                      {selectedPlayerDetail.name}
                    </h4>
                    <span className="text-[9.5px] font-mono text-neutral-400 dark:text-neutral-500 uppercase mt-1 block">
                      #{selectedPlayerDetail.jerseyNumber} • {selectedPlayerDetail.position}
                    </span>
                    <span className="text-[9px] font-mono text-red-600 dark:text-red-500 font-bold uppercase mt-1 block">
                      🔒 Secured vault account login active
                    </span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setSelectedPlayerId('all')}
                    className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-900 text-neutral-500 hover:text-red-500 text-[8px] font-mono uppercase font-bold cursor-pointer"
                  >
                    Clear Filter
                  </button>
                </div>

                {/* Sub statistics */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl border border-neutral-100 dark:border-white/5 bg-neutral-50/50 dark:bg-[#151515]/30">
                    <span className="text-[8px] font-mono text-neutral-400 uppercase tracking-widest leading-none block">Total Meals</span>
                    <p className="text-xl font-black font-sans text-neutral-900 dark:text-white mt-1">
                      {selectedPlayerDetail.mealsCount < 10 ? `0${selectedPlayerDetail.mealsCount}` : selectedPlayerDetail.mealsCount}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-neutral-100 dark:border-white/5 bg-neutral-50/50 dark:bg-[#151515]/30">
                    <span className="text-[8px] font-mono text-neutral-400 uppercase tracking-widest leading-none block">Total Spent</span>
                    <p className="text-xl font-black font-sans text-neutral-900 dark:text-white mt-1">KSh {selectedPlayerDetail.totalSpent.toFixed(2)}</p>
                  </div>
                </div>

                {/* Micro Bar Chart for split times */}
                <div className="space-y-2">
                  <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest block font-bold">// Dynamic Meal Schedule Matrix</span>
                  <div className="h-16 w-full text-[9px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={selectedPlayerDetail.categorySplits}
                        layout="vertical"
                        margin={{ top: 0, right: 10, left: -25, bottom: 0 }}
                      >
                        <XAxis type="number" hide />
                        <YAxis type="category" dataKey="name" tick={{ fill: 'currentColor', fontSize: 9 }} width={45} axisLine={false} tickLine={false} />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                          {selectedPlayerDetail.categorySplits.map((entry, idx) => (
                            <Cell key={`cell-${idx}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Order logs breakdown */}
                <div className="space-y-1.5">
                  <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest block font-bold">// Active Pantry Dispatch Queue</span>
                  <div className="max-h-24 overflow-y-auto space-y-1 divide-y divide-neutral-100 dark:divide-white/5 pr-1 text-[10.5px]">
                    {selectedPlayerOrders.map(o => (
                      <div key={o.id} className="pt-1.5 flex justify-between items-center gap-2">
                        <div className="truncate">
                          <p className="font-bold text-neutral-800 dark:text-neutral-200 truncate">{o.mealName}</p>
                          <span className="text-[8px] font-mono text-neutral-400 uppercase">
                            {o.mealTime} • {o.orderDate}
                          </span>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded-[5px] text-[8px] font-mono font-bold uppercase ${
                          o.status === 'served' ? 'bg-green-100 text-green-700' : o.status === 'preparing' ? 'bg-red-500/10 text-red-500' : 'bg-amber-100 text-amber-600'
                        }`}>
                          {o.status}
                        </span>
                      </div>
                    ))}
                    {selectedPlayerOrders.length === 0 && (
                      <p className="text-[9.5px] font-mono text-center text-neutral-400 py-2">No active meal passes found for this profile.</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-neutral-400 py-12 space-y-2.5">
                <User className="w-12 h-12 stroke-1 text-neutral-300 dark:text-neutral-800" />
                <p className="text-xs font-mono max-w-xs leading-relaxed">
                  Select any registered athlete from the chart leaderboard on the left to review custom nutrition logs, active meal tallies, and vault authorizations.
                </p>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-neutral-100 dark:border-white/5 text-[9.5px] font-mono text-neutral-400 text-center leading-relaxed">
            * Dashboard synchronizes with pantry orders directly. Select reserve or active players on compliance lists above.
          </div>
        </div>

      </div>

    </div>
  );
};
