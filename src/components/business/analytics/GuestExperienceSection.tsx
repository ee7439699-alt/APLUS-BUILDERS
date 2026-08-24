import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { Lock, Star, HeartHandshake, ShieldCheck } from 'lucide-react';
import { GuestExperienceMetric } from '../../../types/analytics';

interface GuestExperienceSectionProps {
  guestExperience: GuestExperienceMetric[];
  overallSatisfaction: number;
  satisfactionTrend: { date: string; score: number }[];
}

export const GuestExperienceSection: React.FC<GuestExperienceSectionProps> = ({
  guestExperience,
  overallSatisfaction,
  satisfactionTrend,
}) => {
  return (
    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-stone-100">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" /> Confidential Operator Feedback
          </span>
          <h3 className="text-lg font-black text-stone-900">Private Guest Experience Analytics</h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-amber-900 bg-amber-100 border border-amber-300 px-3 py-1 rounded-xl flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-amber-700" /> Private to Operator Only
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Overall Score Badge & Trend Line (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-gradient-to-br from-stone-900 to-stone-800 text-white rounded-3xl p-6 shadow-lg border border-stone-700 text-center space-y-2">
            <span className="text-xs font-bold uppercase text-amber-400 tracking-wider">
              Overall Guest Satisfaction
            </span>
            <div className="flex items-center justify-center gap-2 my-2">
              <Star className="w-8 h-8 fill-amber-400 text-amber-400" />
              <span className="text-4xl font-black text-white">
                {overallSatisfaction.toFixed(1)}
              </span>
              <span className="text-stone-400 font-bold text-xl">/ 5.0</span>
            </div>
            <p className="text-xs text-stone-300">
              Based on private guest exit surveys & post-safari assistance forms.
            </p>
          </div>

          {/* Satisfaction Trend Line Chart */}
          <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700">
              Satisfaction Score Trend
            </h4>
            <div className="h-40 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={satisfactionTrend} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[3.5, 5.0]} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1c1917', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                    formatter={(val: any) => [`${val} / 5.0`, 'Score']}
                  />
                  <Line type="monotone" dataKey="score" stroke="#d97706" strokeWidth={3} dot={{ r: 3, fill: '#d97706' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right: 11 Criteria Horizontal Bars (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Category Breakdown Scores (Out of 5.0)
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {guestExperience.map((item) => {
              const scorePercent = (item.score / 5.0) * 100;
              return (
                <div key={item.criterion} className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-stone-900">{item.criterion}</span>
                    <span className="font-black text-stone-900 bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md text-[11px]">
                      {item.score.toFixed(1)} / 5.0
                    </span>
                  </div>

                  <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${scorePercent}%` }}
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
