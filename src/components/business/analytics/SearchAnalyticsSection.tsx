import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { Search, Compass } from 'lucide-react';
import { SearchTermItem, TrafficSourceItem } from '../../../types/analytics';

interface SearchAnalyticsSectionProps {
  searchTerms: SearchTermItem[];
  trafficSources: TrafficSourceItem[];
}

export const SearchAnalyticsSection: React.FC<SearchAnalyticsSectionProps> = ({
  searchTerms,
  trafficSources,
}) => {
  return (
    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-6">
      <div className="pb-3 border-b border-stone-100">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1">
          <Search className="w-3.5 h-3.5" /> Discovery & Keyword Intelligence
        </span>
        <h3 className="text-lg font-black text-stone-900">Search Analytics & Traffic Channels</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Popular Search Terms (Horizontal Bar) */}
        <div className="p-5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-700 flex items-center justify-between">
            <span>Popular Search Terms</span>
            <span className="text-[10px] text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
              Top Query: "{searchTerms[0]?.term || 'Chobe Safari'}"
            </span>
          </h4>

          <div className="space-y-2.5 pt-1">
            {searchTerms.map((term) => (
              <div key={term.term} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-stone-800 flex items-center gap-1.5">
                    🔍 {term.term}
                  </span>
                  <span className="font-extrabold text-stone-900">
                    {term.searchCount} searches ({term.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-stone-900 h-full rounded-full transition-all duration-500"
                    style={{ width: `${term.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Traffic Sources (Donut Chart) */}
        <div className="p-5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3 flex flex-col justify-between">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-teal-600" /> Discovery Traffic Sources
          </h4>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={trafficSources}
                  dataKey="count"
                  nameKey="source"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                >
                  {trafficSources.map((entry) => (
                    <Cell key={entry.source} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1c1917', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
            {trafficSources.slice(0, 6).map((ts) => (
              <div key={ts.source} className="p-1.5 bg-white rounded-lg border border-stone-200 flex justify-between items-center">
                <span className="font-bold text-stone-700 truncate flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ts.color }} />
                  {ts.source}
                </span>
                <span className="font-black text-stone-900">{ts.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
