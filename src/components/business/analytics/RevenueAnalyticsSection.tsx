import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { DollarSign, TrendingUp, AlertCircle, Calendar } from 'lucide-react';

interface RevenueAnalyticsSectionProps {
  revenue: {
    hasRevenueData: boolean;
    totalRevenueBWP: number;
    avgBookingValueBWP: number;
    timeSeriesRevenue: { date: string; revenueBWP: number }[];
    revenueByService: { name: string; revenueBWP: number }[];
    revenueBySource: { source: string; revenueBWP: number }[];
    revenueByOrigin: { origin: string; revenueBWP: number }[];
  };
}

export const RevenueAnalyticsSection: React.FC<RevenueAnalyticsSectionProps> = ({ revenue }) => {
  if (!revenue.hasRevenueData || revenue.totalRevenueBWP <= 0) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-stone-200 shadow-xl space-y-4 text-center">
        <div className="p-3 bg-amber-50 text-amber-700 rounded-full w-12 h-12 mx-auto flex items-center justify-center">
          <DollarSign className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-black text-stone-900">Financial Revenue Analytics</h3>
        <p className="text-xs text-stone-500 max-w-md mx-auto">
          Revenue analytics will appear when booking/payment data becomes available.
        </p>
      </div>
    );
  }

  const maxSrvRev = Math.max(...revenue.revenueByService.map((s) => s.revenueBWP), 1);

  return (
    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-stone-100">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5" /> Financial Intelligence
          </span>
          <h3 className="text-lg font-black text-stone-900">Revenue Performance</h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
            Total Revenue: BWP {(Number(revenue.totalRevenueBWP) || 0).toLocaleString()}
          </span>
          <span className="text-xs font-bold text-stone-700 bg-stone-100 px-3 py-1.5 rounded-xl">
            Avg Booking: BWP {(Number(revenue.avgBookingValueBWP) || 0).toLocaleString()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Revenue Over Time (Line Chart) */}
        <div className="p-5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-600" /> Revenue Over Time
          </h4>

          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenue.timeSeriesRevenue} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1c1917', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  formatter={(val: any) => [`BWP ${(Number(val) || 0).toLocaleString()}`, 'Revenue']}
                />
                <Line type="monotone" dataKey="revenueBWP" stroke="#059669" strokeWidth={3} dot={{ r: 3, fill: '#059669' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Revenue by Service (Horizontal Bar Chart) */}
        <div className="p-5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-700">
            Revenue by Service & Package
          </h4>

          <div className="space-y-3 pt-1">
            {revenue.revenueByService.map((srv) => {
              const pct = (srv.revenueBWP / maxSrvRev) * 100;
              return (
                <div key={srv.name} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-stone-800 truncate">{srv.name}</span>
                    <span className="font-black text-stone-900">
                      BWP {(Number(srv.revenueBWP) || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(pct, 5)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
