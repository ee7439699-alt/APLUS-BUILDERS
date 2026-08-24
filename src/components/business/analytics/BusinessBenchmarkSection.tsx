import React from 'react';
import { Award, TrendingUp, CheckCircle2 } from 'lucide-react';
import { BenchmarkComparisonItem } from '../../../types/analytics';

interface BusinessBenchmarkSectionProps {
  benchmark: BenchmarkComparisonItem[];
}

export const BusinessBenchmarkSection: React.FC<BusinessBenchmarkSectionProps> = ({ benchmark }) => {
  if (!benchmark || benchmark.length === 0) return null;

  return (
    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-stone-100">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1">
            <Award className="w-3.5 h-3.5" /> Anonymized Industry Benchmarking
          </span>
          <h3 className="text-lg font-black text-stone-900">Your Business vs Category Average</h3>
        </div>

        <span className="text-xs font-bold text-teal-800 bg-teal-50 px-3 py-1 rounded-xl border border-teal-200 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-teal-600" /> Outperforming Category Peers
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
        {benchmark.map((item) => {
          const yourVal = item.yourBusinessValue;
          const catVal = item.categoryAverageValue;
          const maxVal = Math.max(yourVal, catVal, 1);

          const yourPct = Math.min((yourVal / maxVal) * 100, 100);
          const catPct = Math.min((catVal / maxVal) * 100, 100);

          return (
            <div
              key={item.metricLabel}
              className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-extrabold text-stone-900">{item.metricLabel}</span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  Top Tier
                </span>
              </div>

              {/* Your Business Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-bold text-amber-900 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-600" /> Your Business
                  </span>
                  <span className="font-black text-stone-900">
                    {yourVal} {item.unit}
                  </span>
                </div>
                <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${yourPct}%` }}
                  />
                </div>
              </div>

              {/* Category Avg Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-bold text-stone-500 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-stone-400" /> Category Avg
                  </span>
                  <span className="font-bold text-stone-600">
                    {catVal} {item.unit}
                  </span>
                </div>
                <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-stone-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${catPct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
