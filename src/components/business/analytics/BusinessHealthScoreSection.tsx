import React from 'react';
import { ShieldCheck, Sparkles, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BusinessHealthScore } from '../../../types/analytics';

interface BusinessHealthScoreSectionProps {
  healthScore: BusinessHealthScore;
}

export const BusinessHealthScoreSection: React.FC<BusinessHealthScoreSectionProps> = ({
  healthScore,
}) => {
  const { totalScore, ratingTier, components, recommendedActions } = healthScore;

  return (
    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-6">
      <div className="pb-3 border-b border-stone-100">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> Operator Audit & Optimization Engine
        </span>
        <h3 className="text-lg font-black text-stone-900">Business Health Score</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Circular Health Score Ring (4 cols) */}
        <div className="lg:col-span-4 bg-gradient-to-br from-stone-900 to-stone-800 text-white rounded-3xl p-6 text-center space-y-4 shadow-xl border border-stone-700 flex flex-col items-center justify-center">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Overall Health Index
          </span>

          {/* Circular SVG Score Ring */}
          <div className="relative w-36 h-36 flex items-center justify-center my-1">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-stone-700"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-amber-500 transition-all duration-1000 ease-out"
                strokeDasharray={`${totalScore}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-white">{totalScore}</span>
              <span className="text-[10px] font-bold text-amber-400 uppercase">out of 100</span>
            </div>
          </div>

          <div>
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-black text-xs rounded-full">
              Status: {ratingTier}
            </span>
            <p className="text-[11px] text-stone-300 mt-2">
              Your business is fully optimized for top search placement across TourBots Botswana.
            </p>
          </div>
        </div>

        {/* Right: Component Progress Bars & Recommendations (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Health Score Components
          </h4>

          <div className="space-y-3">
            {components.map((c) => (
              <div key={c.label} className="p-3 bg-stone-50 rounded-2xl border border-stone-200 space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-extrabold text-stone-900">{c.label}</span>
                  <span className="font-black text-amber-900 bg-amber-100 px-2 py-0.5 rounded-md text-[11px]">
                    {c.score} / 100
                  </span>
                </div>

                <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-stone-900 h-full rounded-full transition-all duration-500"
                    style={{ width: `${c.score}%` }}
                  />
                </div>

                <p className="text-[10px] text-stone-500 font-medium pt-0.5">{c.suggestion}</p>
              </div>
            ))}
          </div>

          {/* Recommended Actions Section */}
          <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-600" /> Recommended Actions to Increase Bookings
            </h4>

            <div className="space-y-2 text-xs text-amber-900 font-medium">
              {recommendedActions.map((action, idx) => (
                <div key={idx} className="flex items-start gap-2 bg-white/80 p-2.5 rounded-xl border border-amber-200/60 shadow-2xs">
                  <span className="text-amber-600 font-extrabold shrink-0">{idx + 1}.</span>
                  <span>{action}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
