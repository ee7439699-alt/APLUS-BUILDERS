import React, { useState } from 'react';
import { Flame, Clock, Eye, MessageSquare, CalendarCheck } from 'lucide-react';
import { HeatmapCell, HeatmapMetricType } from '../../../types/analytics';

interface PeakActivityHeatmapProps {
  heatmap: HeatmapCell[];
  peakPeriodText: string;
  lowestPeriodText: string;
}

export const PeakActivityHeatmap: React.FC<PeakActivityHeatmapProps> = ({
  heatmap,
  peakPeriodText,
  lowestPeriodText,
}) => {
  const [metric, setMetric] = useState<HeatmapMetricType>('views');

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const timeSlots = [
    '06:00 - 09:00',
    '09:00 - 12:00',
    '12:00 - 15:00',
    '15:00 - 18:00',
    '18:00 - 21:00',
    '21:00 - 00:00',
  ];

  // Map color intensity based on value (10 to 100)
  const getCellBg = (val: number) => {
    if (val >= 75) return 'bg-amber-600 text-stone-950 font-black shadow-xs';
    if (val >= 50) return 'bg-amber-500/80 text-stone-950 font-bold';
    if (val >= 30) return 'bg-amber-200 text-amber-950 font-semibold';
    if (val >= 18) return 'bg-amber-100 text-amber-900';
    return 'bg-stone-100 text-stone-500';
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-stone-100">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5" /> High-Traffic Hours Matrix
          </span>
          <h3 className="text-lg font-black text-stone-900">Tourist Activity Heatmap</h3>
        </div>

        {/* Metric Switcher */}
        <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-2xl">
          {[
            { id: 'views' as const, label: 'Profile Views', icon: Eye },
            { id: 'enquiries' as const, label: 'Enquiries', icon: MessageSquare },
            { id: 'bookings' as const, label: 'Bookings', icon: CalendarCheck },
          ].map((m) => {
            const Icon = m.icon;
            const isSelected = metric === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setMetric(m.id)}
                className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  isSelected ? 'bg-amber-600 text-stone-950 shadow-sm' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Heatmap Grid Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-center text-xs border-collapse">
          <thead>
            <tr>
              <th className="p-2 text-left font-bold text-stone-400 text-[10px] uppercase">
                Time / Day
              </th>
              {days.map((day) => (
                <th key={day} className="p-2 font-bold text-stone-800">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timeSlots.map((slotLabel, slotIdx) => (
              <tr key={slotLabel} className="border-t border-stone-100">
                <td className="p-2 text-left font-semibold text-stone-600 text-[11px] whitespace-nowrap">
                  {slotLabel}
                </td>
                {days.map((dayName, dayIdx) => {
                  const cell = heatmap.find(
                    (h) => h.dayIndex === dayIdx && h.timeSlotIndex === slotIdx
                  );
                  const val = cell ? cell.intensityValue : 15;
                  const factor = metric === 'enquiries' ? 0.3 : metric === 'bookings' ? 0.15 : 1;
                  const displayNum = Math.round(val * factor);

                  return (
                    <td key={dayName} className="p-1">
                      <div
                        className={`py-2 px-1 rounded-xl text-[11px] transition-all hover:scale-105 ${getCellBg(
                          val
                        )}`}
                        title={`${dayName} ${slotLabel}: ${displayNum} ${metric}`}
                      >
                        {displayNum}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary Highlights Footer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
        <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 flex items-center gap-2.5">
          <div className="p-2 bg-amber-600 text-stone-950 rounded-xl shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-amber-900 block">🔥 Peak Activity Window:</span>
            <span className="text-amber-800 font-semibold">{peakPeriodText}</span>
          </div>
        </div>

        <div className="p-3 bg-stone-100 rounded-2xl border border-stone-200 flex items-center gap-2.5">
          <div className="p-2 bg-stone-300 text-stone-700 rounded-xl shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-stone-800 block">🌙 Lowest Activity Window:</span>
            <span className="text-stone-600 font-medium">{lowestPeriodText}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
