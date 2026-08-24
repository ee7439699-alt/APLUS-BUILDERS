import React from 'react';
import { Filter, ArrowDown, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { FunnelStage } from '../../../types/analytics';

interface BookingConversionFunnelProps {
  funnel: FunnelStage[];
}

export const BookingConversionFunnel: React.FC<BookingConversionFunnelProps> = ({ funnel }) => {
  return (
    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-stone-100">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Customer Journey Analysis
          </span>
          <h3 className="text-lg font-black text-stone-900">Booking Conversion Funnel</h3>
        </div>
        <span className="text-xs font-bold text-stone-500 bg-stone-100 px-3 py-1 rounded-xl">
          Overall Conversion: <strong className="text-emerald-700">{funnel[funnel.length - 1]?.percentageOfTotal}%</strong>
        </span>
      </div>

      <div className="space-y-3 py-2">
        {funnel.map((stage, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === funnel.length - 1;

          return (
            <div key={stage.stage} className="space-y-1">
              {/* Funnel Bar */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 relative overflow-hidden transition-all hover:border-amber-300">
                <div
                  className="absolute inset-y-0 left-0 opacity-15 rounded-2xl transition-all duration-500"
                  style={{
                    width: `${Math.max(stage.percentageOfTotal, 12)}%`,
                    backgroundColor: stage.color,
                  }}
                />

                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-xl font-black text-white text-xs flex items-center justify-center shrink-0 shadow-xs"
                      style={{ backgroundColor: stage.color }}
                    >
                      {idx + 1}
                    </div>
                    <div>
                      <p className="font-extrabold text-stone-900 text-sm flex items-center gap-1.5">
                        {stage.stage}
                        {isLast && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      </p>
                      <p className="text-[11px] text-stone-500 font-medium">
                        {isFirst
                          ? 'Total top-of-funnel tourist discovery'
                          : `${stage.percentageOfPrevious}% of previous stage (${funnel[idx - 1].stage})`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <p className="text-lg font-black text-stone-900">
                        {stage.count.toLocaleString()}
                      </p>
                      <p className="text-[10px] font-bold text-stone-500">
                        {stage.percentageOfTotal}% total reach
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dropoff Indicator between stages */}
              {!isLast && (
                <div className="flex items-center justify-center gap-2 text-[10px] text-stone-500 font-bold py-0.5">
                  <ArrowDown className="w-3 h-3 text-stone-400" />
                  <span className="bg-rose-50 text-rose-700 px-2 py-0.5 rounded-full border border-rose-200">
                    -{stage.dropoffRate}% drop-off stage
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
