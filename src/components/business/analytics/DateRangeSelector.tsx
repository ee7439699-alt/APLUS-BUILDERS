import React, { useState } from 'react';
import { Calendar, ChevronDown, Filter } from 'lucide-react';
import { DateFilter, DateRangePreset } from '../../../types/analytics';

interface DateRangeSelectorProps {
  filter: DateFilter;
  onChangeFilter: (newFilter: DateFilter) => void;
}

export const DateRangeSelector: React.FC<DateRangeSelectorProps> = ({
  filter,
  onChangeFilter,
}) => {
  const [showCustomInputs, setShowCustomInputs] = useState(filter.preset === 'custom');

  const presets: { id: DateRangePreset; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: '7d', label: '7 Days' },
    { id: '30d', label: '30 Days' },
    { id: '3m', label: '3 Months' },
    { id: '6m', label: '6 Months' },
    { id: '1y', label: '1 Year' },
    { id: 'custom', label: 'Custom Range' },
  ];

  const handleSelectPreset = (preset: DateRangePreset) => {
    if (preset === 'custom') {
      setShowCustomInputs(true);
      onChangeFilter({ preset: 'custom', startDate: filter.startDate, endDate: filter.endDate });
    } else {
      setShowCustomInputs(false);
      onChangeFilter({ preset });
    }
  };

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200 shadow-md space-y-3">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-amber-100 text-amber-900 rounded-xl">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Global Time Filter
            </h3>
            <p className="text-sm font-extrabold text-stone-900">
              {filter.preset === 'today'
                ? 'Today’s Real-time Performance'
                : filter.preset === '7d'
                ? 'Last 7 Days'
                : filter.preset === '30d'
                ? 'Last 30 Days'
                : filter.preset === '3m'
                ? 'Last 3 Months'
                : filter.preset === '6m'
                ? 'Last 6 Months'
                : filter.preset === '1y'
                ? 'Last 1 Year'
                : `Custom: ${filter.startDate || 'Start'} to ${filter.endDate || 'End'}`}
            </p>
          </div>
        </div>

        {/* Preset Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {presets.map((p) => {
            const isSelected = filter.preset === p.id;
            return (
              <button
                key={p.id}
                onClick={() => handleSelectPreset(p.id)}
                className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-amber-600 text-stone-950 shadow-sm'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Date Inputs if 'custom' selected */}
      {showCustomInputs && (
        <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center gap-3 animate-fade-in text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-stone-600">From:</span>
            <input
              type="date"
              value={filter.startDate || ''}
              onChange={(e) =>
                onChangeFilter({ ...filter, preset: 'custom', startDate: e.target.value })
              }
              className="px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs font-medium focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-bold text-stone-600">To:</span>
            <input
              type="date"
              value={filter.endDate || ''}
              onChange={(e) =>
                onChangeFilter({ ...filter, preset: 'custom', endDate: e.target.value })
              }
              className="px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs font-medium focus:outline-none focus:border-amber-500"
            />
          </div>

          <span className="text-[10px] text-stone-400 font-medium">
            (Analytics automatically update for selected range)
          </span>
        </div>
      )}
    </div>
  );
};
