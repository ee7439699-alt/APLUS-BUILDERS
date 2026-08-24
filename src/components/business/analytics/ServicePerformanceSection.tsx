import React, { useState } from 'react';
import { Layers, Eye, Bookmark, Share2, MessageSquare, CalendarCheck, TrendingUp, DollarSign } from 'lucide-react';
import { ServicePerformanceItem, ServiceMetricType } from '../../../types/analytics';

interface ServicePerformanceSectionProps {
  services: ServicePerformanceItem[];
}

export const ServicePerformanceSection: React.FC<ServicePerformanceSectionProps> = ({
  services,
}) => {
  const [metric, setMetric] = useState<ServiceMetricType>('views');

  const metricTabs: { id: ServiceMetricType; label: string; icon: any }[] = [
    { id: 'views', label: 'Views', icon: Eye },
    { id: 'favorites', label: 'Favorites', icon: Bookmark },
    { id: 'shares', label: 'Shares', icon: Share2 },
    { id: 'enquiries', label: 'Enquiries', icon: MessageSquare },
    { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
    { id: 'conversionRate', label: 'Conversion %', icon: TrendingUp },
    { id: 'revenue', label: 'Revenue (BWP)', icon: DollarSign },
  ];

  // Find max value to calibrate horizontal bars
  const maxValue = Math.max(
    ...services.map((s) => (metric === 'revenue' ? s.revenueBWP : s[metric] || 1)),
    1
  );

  return (
    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-stone-100">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" /> Service Breakdown
          </span>
          <h3 className="text-lg font-black text-stone-900">Popular Services & Experiences</h3>
        </div>

        {/* Metric Dropdown / Switcher Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {metricTabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = metric === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setMetric(tab.id)}
                className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-amber-600 text-stone-950 shadow-md'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 pt-2">
        {services.map((srv) => {
          const rawVal = metric === 'revenue' ? srv.revenueBWP : srv[metric];
          const displayVal =
            metric === 'revenue'
              ? `BWP ${srv.revenueBWP.toLocaleString()}`
              : metric === 'conversionRate'
              ? `${srv.conversionRate}%`
              : rawVal.toLocaleString();

          const barWidthPercent = Math.max(
            parseFloat(((rawVal / maxValue) * 100).toFixed(1)),
            6
          );

          return (
            <div
              key={srv.id}
              className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-2 hover:border-amber-300 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <h4 className="font-extrabold text-stone-900 text-sm leading-tight">
                    {srv.name}
                  </h4>
                  <p className="text-[11px] font-semibold text-stone-500">{srv.category}</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-stone-900 bg-amber-100 px-3 py-1 rounded-xl text-amber-900">
                    {displayVal}
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-stone-900 h-full rounded-full transition-all duration-500"
                  style={{ width: `${barWidthPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
