import React, { useState, useEffect, useMemo } from 'react';
import AppShell from '../components/layout/AppShell';
import SvgIcon from '../components/common/SvgIcon';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import { CardSkeleton, ChartSkeleton, Skeleton } from '../components/common/Skeleton';
import { settingsService } from '../services/settings.service';
import { formatPHP } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export function Dashboard({ onNavigate }) {
  const { user } = useAuth();
  const { error: showError } = useToast();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('7d'); // 'today' | '7d' | 'month'

  const fetchStats = async (tf = timeframe) => {
    try {
      setLoading(true);
      const res = await settingsService.getDashboardStats(tf);
      if (res?.success) {
        setStats(res.data);
      }
    } catch (err) {
      showError('Failed to Load Dashboard', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats(timeframe);
  }, [timeframe]);

  // Compute Max for bar chart normalization
  const maxDayRevenue = useMemo(() => {
    if (!stats?.sevenDayTrend || stats.sevenDayTrend.length === 0) return 1000;
    const max = Math.max(...stats.sevenDayTrend.map((d) => d.revenue));
    return max > 0 ? max : 1000;
  }, [stats]);

  const kpis = stats?.kpis || {
    todayRevenue: 0,
    todayOrders: 0,
    periodRevenue: 0,
    periodOrders: 0,
    lowStockCount: 0,
    activeProductsCount: 0,
  };

  const currentRevenue = kpis.periodRevenue ?? kpis.todayRevenue ?? 0;
  const currentOrders = kpis.periodOrders ?? kpis.todayOrders ?? 0;
  const avgTicket = currentOrders > 0 ? currentRevenue / currentOrders : 0;

  const timeframeLabels = {
    today: {
      revenueTitle: "Today's Revenue",
      ordersTitle: "Today's Orders",
      chartTitle: "Today's Intraday Sales Trend",
      chartSubtitle: "Intraday pacing comparison across 2-hour register windows.",
    },
    '7d': {
      revenueTitle: "7-Day Sales Revenue",
      ordersTitle: "7-Day Total Orders",
      chartTitle: "7-Day Sales Revenue Trend",
      chartSubtitle: "Daily revenue comparison across completed register orders.",
    },
    month: {
      revenueTitle: "This Month's Revenue",
      ordersTitle: "This Month's Orders",
      chartTitle: "Monthly Sales Revenue Trend",
      chartSubtitle: "Multi-week pacing across current monthly period.",
    },
  }[timeframe] || {
    revenueTitle: "Sales Revenue",
    ordersTitle: "Orders Placed",
    chartTitle: "Sales Revenue Trend",
    chartSubtitle: "Revenue comparison across registered orders.",
  };

  return (
    <AppShell
      currentPath="dashboard"
      pageTitle="Analytics & Executive Overview"
      userName={user?.name || 'Alex Dizon'}
      userRole={user?.role_name || user?.role_code || 'Administrator'}
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        {/* Header Row with Greeting & Timeframe Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              Good day, {user?.name?.split(' ')[0] || 'Alex'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Live store performance, revenue pacing, and inventory alert telemetry.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white border border-[#E7E5E4] rounded-xl p-1 flex items-center gap-1 shadow-xs text-xs font-bold">
              <button
                type="button"
                onClick={() => setTimeframe('today')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  timeframe === 'today'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setTimeframe('7d')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  timeframe === '7d'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Last 7 Days
              </button>
              <button
                type="button"
                onClick={() => setTimeframe('month')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  timeframe === 'month'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                This Month
              </button>
            </div>

            <Button
              variant="copper"
              className="flex items-center gap-1.5 text-xs font-bold"
              onClick={() => onNavigate && onNavigate('pos')}
            >
              <SvgIcon name="terminal" size={16} />
              <span>Launch POS</span>
            </Button>
          </div>
        </div>

        {/* 4 Key KPI Cards */}
        {loading && !stats ? (
          <CardSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* KPI 1: Revenue */}
            <div className="bg-white border border-[#E7E5E4] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                <span>{timeframeLabels.revenueTitle}</span>
                <div className="p-1.5 rounded-lg bg-amber-50 text-[#D97706]">
                  <SvgIcon name="cash" size={18} />
                </div>
              </div>
              <div className="text-3xl font-black font-mono text-slate-900">
                {formatPHP(currentRevenue)}
              </div>
              <div className="text-xs text-slate-400 mt-2 flex items-center justify-between">
                <span>{currentOrders} completed tickets</span>
                <span className="font-mono text-emerald-600 font-semibold">Active</span>
              </div>
            </div>

            {/* KPI 2: Orders & Average Ticket */}
            <div className="bg-white border border-[#E7E5E4] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                <span>{timeframeLabels.ordersTitle}</span>
                <div className="p-1.5 rounded-lg bg-teal-50 text-[#0F766E]">
                  <SvgIcon name="shopping-cart" size={18} />
                </div>
              </div>
              <div className="text-3xl font-black font-mono text-slate-900">
                {currentOrders}
              </div>
              <div className="text-xs text-slate-400 mt-2">
                Avg Ticket: <strong className="font-mono text-slate-700">{formatPHP(avgTicket)}</strong>
              </div>
            </div>

            {/* KPI 3: Low Stock Alerts */}
            <div
              onClick={() => onNavigate && onNavigate('inventory')}
              className={`border rounded-2xl p-5 shadow-xs flex flex-col justify-between cursor-pointer transition-all hover:scale-[1.01] ${
                kpis.lowStockCount > 0
                  ? 'bg-[#FFFBEB] border-amber-300 hover:border-amber-400'
                  : 'bg-white border-[#E7E5E4]'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold text-amber-900 uppercase tracking-wider mb-2">
                <span>Low Stock Alerts</span>
                <div className="p-1.5 rounded-lg bg-amber-200 text-amber-800">
                  <SvgIcon name="alert-triangle" size={18} />
                </div>
              </div>
              <div className="text-3xl font-black font-mono text-amber-800">
                {kpis.lowStockCount}
              </div>
              <div className="text-xs text-amber-700 font-semibold mt-2 flex items-center justify-between">
                <span>Review Inventory Items</span>
                <span>&rarr;</span>
              </div>
            </div>

            {/* KPI 4: Active Catalog Menu Items */}
            <div className="bg-white border border-[#E7E5E4] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                <span>Active Products</span>
                <div className="p-1.5 rounded-lg bg-slate-100 text-slate-700">
                  <SvgIcon name="coffee" size={18} />
                </div>
              </div>
              <div className="text-3xl font-black font-mono text-slate-900">
                {kpis.activeProductsCount}
              </div>
              <div className="text-xs text-slate-400 mt-2">
                Across 5 beverage &amp; retail categories
              </div>
            </div>
          </div>
        )}

        {/* 2-Column Grid: Revenue Bar Chart & Top 5 Sellers Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Chart: Revenue Trend (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-[#E7E5E4] rounded-2xl p-6 shadow-xs space-y-4 overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">
                  {timeframeLabels.chartTitle}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {timeframeLabels.chartSubtitle}
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-[#0D5C75] bg-[#F0FDFA] px-2.5 py-1 rounded-lg border border-[#0F766E]/20">
                Philippine Peso (₱)
              </span>
            </div>

            {/* Tactile Bar Chart */}
            {loading && !stats ? (
              <ChartSkeleton />
            ) : (
              <div className="h-56 flex items-end gap-2 sm:gap-3 pt-8 pb-1 px-1 sm:px-2 border-b border-[#F1F0EF] overflow-hidden">
                {stats?.sevenDayTrend?.length === 0 ? (
                  <div className="w-full flex items-center justify-center text-xs text-slate-400">
                    No sales recorded for this timeframe.
                  </div>
                ) : (
                  stats?.sevenDayTrend?.map((d, idx) => {
                    const barHeightPct = Math.max(6, Math.round((d.revenue / maxDayRevenue) * 100));
                    const isLatest = idx === stats.sevenDayTrend.length - 1;
                    return (
                      <div key={idx} className="flex-1 min-w-0 flex flex-col items-center h-full justify-end relative group">
                        {/* Tooltip on hover */}
                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity text-[10.5px] font-mono font-bold bg-slate-900 text-white px-2 py-0.5 rounded shadow-lg whitespace-nowrap z-20">
                          {formatPHP(d.revenue)} ({d.orders} ord)
                        </div>

                        {/* Constrained bar track container */}
                        <div className="w-full flex-1 flex items-end justify-center min-h-0">
                          <div
                            style={{ height: `${barHeightPct}%` }}
                            className={`w-full max-w-[36px] rounded-t-lg transition-[height] duration-500 ease-out ${
                              isLatest
                                ? 'bg-gradient-to-t from-[#0F766E] to-[#0D5C75] shadow-sm'
                                : 'bg-gradient-to-t from-[#B45309] to-[#F59E0B] opacity-85 hover:opacity-100'
                            }`}
                          />
                        </div>

                        {/* Day label */}
                        <div className="text-[11px] sm:text-xs font-bold text-slate-500 mt-2 font-mono truncate text-center w-full">
                          {d.day}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-gradient-to-t from-[#B45309] to-[#F59E0B]"></span>
                  <span>Previous Days</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-gradient-to-t from-[#0F766E] to-[#0D5C75]"></span>
                  <span>Today's Sales</span>
                </div>
              </div>
              <div className="font-mono text-slate-400">Peak: {formatPHP(maxDayRevenue)}</div>
            </div>
          </div>

          {/* Right Column: Top 5 Best Sellers Leaderboard (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-[#E7E5E4] rounded-2xl p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                Top 5 Best-Selling Items
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Fastest-moving cafe menu items by units sold.
              </p>
            </div>

            <div className="divide-y divide-[#F1F0EF]">
              {loading && !stats ? (
                <div className="space-y-3 py-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between gap-3 py-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <Skeleton className="w-7 h-7 rounded-lg" />
                        <div className="space-y-1">
                          <Skeleton className="h-3.5 w-32" />
                          <Skeleton className="h-2.5 w-20" />
                        </div>
                      </div>
                      <div className="space-y-1 text-right">
                        <Skeleton className="h-3.5 w-16 ml-auto" />
                        <Skeleton className="h-2.5 w-12 ml-auto" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : stats?.topProducts?.length === 0 ? (
                <div className="text-center text-xs text-slate-400 py-12 border border-dashed rounded-xl">
                  No products sold yet. Start checkout sales on the POS!
                </div>
              ) : (
                stats?.topProducts?.map((item) => (
                  <div key={item.rank} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-[#FEF3C7] text-[#92400E] font-black font-mono flex items-center justify-center flex-shrink-0">
                        #{item.rank}
                      </div>
                      <div className="min-w-0 truncate">
                        <div className="font-bold text-slate-800 truncate">{item.name}</div>
                        <div className="text-[10.5px] text-slate-400">{item.category}</div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="font-mono font-bold text-[#0D5C75]">
                        {formatPHP(item.totalSales)}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {item.unitsSold} units sold
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Category Sales Distribution (Module 06 Specification) */}
        <div className="bg-white border border-[#E7E5E4] rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                Category Sales Distribution
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Revenue contribution and menu volume breakdown by category.
              </p>
            </div>
            <div className="text-xs font-mono font-semibold text-slate-500">
              {stats?.categoryShare?.length || 0} active categories
            </div>
          </div>

          {loading && !stats ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-4 rounded-xl border border-stone-200/70 space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-2 w-full rounded-full" />
                </div>
              ))}
            </div>
          ) : !stats?.categoryShare || stats.categoryShare.length === 0 ? (
            <div className="text-center text-xs text-slate-400 py-10 border border-dashed rounded-xl">
              No category sales recorded yet. Completed orders will populate this breakdown.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              {stats.categoryShare.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-[#FAF8F5] border border-[#E7E5E4] rounded-xl p-4 flex flex-col justify-between hover:border-amber-300 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: cat.color || '#D97706' }}
                      />
                      <span className="font-bold text-xs text-slate-800 truncate">
                        {cat.name}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-xs text-[#0D5C75] bg-white px-2 py-0.5 rounded-md border border-[#E7E5E4]">
                      {cat.percentage}%
                    </span>
                  </div>

                  <div className="my-1.5">
                    <div className="text-lg font-black font-mono text-slate-900">
                      {formatPHP(cat.totalSales)}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {cat.unitsSold} units fulfilled
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-stone-200/80 rounded-full h-1.5 mt-2 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        width: `${Math.max(4, Math.min(100, cat.percentage))}%`,
                        backgroundColor: cat.color || '#D97706',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Operations Shortcuts Bar */}
        <div className="bg-[#FAF8F5] border border-[#E7E5E4] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-bold text-sm text-slate-900">Operational Shortcuts</div>
            <div className="text-xs text-slate-500">Fast access to front-of-house register and store operations.</div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="outline" size="sm" onClick={() => onNavigate && onNavigate('sales')}>
              <SvgIcon name="sales" size={14} />
              <span>Sales History</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => onNavigate && onNavigate('catalog')}>
              <SvgIcon name="catalog" size={14} />
              <span>Manage Menu</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => onNavigate && onNavigate('inventory')}>
              <SvgIcon name="inventory" size={14} />
              <span>Inventory Stock</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => onNavigate && onNavigate('suppliers')}>
              <SvgIcon name="suppliers" size={14} />
              <span>Procurement POs</span>
            </Button>
            <Button variant="copper" size="sm" onClick={() => onNavigate && onNavigate('pos')}>
              <SvgIcon name="terminal" size={14} />
              <span>Open POS Terminal</span>
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default Dashboard;
