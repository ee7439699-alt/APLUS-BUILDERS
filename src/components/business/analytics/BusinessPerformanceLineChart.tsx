import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { TrendingUp, Eye, Users, MessageSquare, CalendarCheck, Bookmark, Share2 } from 'lucide-react';
import { TimeSeriesDataPoint, PerformanceMetricType } from '../../../types/analytics';

interface BusinessPerformanceLineChartProps {
  timeSeries: TimeSeriesDataPoint[];
}

export const BusinessPerformanceLineChart: React.FC<BusinessPerformanceLineChartProps> = ({
  timeSeries,
}) => {
  const [selectedMetric, setSelectedMetric] = useState<PerformanceMetricType>('views');

  const metricOptions: {
    id: PerformanceMetricType;
    label: string;
    icon: any;
    color: string;
  }[] = [
    { id: 'views', label: 'Profile Views', icon: Eye, color: '#d97706' },
    { id: 'visitors', label: 'Unique Visitors', icon: Users, color: '#0d9488' },
    { id: 'leads', label: 'Leads / Enquiries', icon: MessageSquare, color: '#2563eb' },
    { id: 'bookings', label: 'Bookings', icon: CalendarCheck, color: '#059669' },
    { id: 'favorites', label: 'Favorites', icon: Bookmark, color: '#7c3aed' },
    { id: 'shares', label: 'Shares', icon: Share2, color: '#e11d48' },
  ];

  const activeOption = metricOptions.find((m) => m.id === selectedMetric) || metricOptions[0];

  const totalSum = timeSeries.reduce((acc, curr) => acc + (curr[selectedMetric] || 0), 0);
  const avgVal = (totalSum / (timeSeries.length || 1)).toFixed(1);

  return (
    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Trend Over Time
          </span>
          <h3 className="text-lg font-black text-stone-900">Business Performance</h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Average per period: <strong className="text-stone-800">{avgVal}</strong> {activeOption.label.toLowerCase()}
          </p>
        </div>

        {/* Metric Selector Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {metricOptions.map((opt) => {
            const Icon = opt.icon;
            const isSelected = selectedMetric === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setSelectedMetric(opt.id)}
                className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-stone-900 text-white shadow-md'
                    : 'bg-stone-50 text-stone-700 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" style={{ color: isSelected ? '#fbbf24' : opt.color }} />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Line Chart */}
      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={timeSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: '#64748b' }}
              axisLine={{ stroke: '#e2e8f0' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#64748b' }}
              axisLine={{ stroke: '#e2e8f0' }}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1c1917',
                borderRadius: '16px',
                border: '1px solid #44403c',
                color: '#fff',
                fontSize: '12px',
                boxShadow: '0 10px 15px -3px rgba(0,0,0,0.3)',
              }}
              formatter={(value: any) => [`${value} ${activeOption.label}`, activeOption.label]}
              labelStyle={{ color: '#fbbf24', fontWeight: 'bold', marginBottom: '4px' }}
            />
            <Line
              type="monotone"
              dataKey={selectedMetric}
              name={activeOption.label}
              stroke={activeOption.color}
              strokeWidth={3}
              dot={{ r: 4, fill: activeOption.color, strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 7, strokeWidth: 2, stroke: '#fff' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
