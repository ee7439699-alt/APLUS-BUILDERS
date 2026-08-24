import React from 'react';
import { Star } from 'lucide-react';

interface RatingScale10Props {
  idPrefix: string;
  value: number;
  onChange: (val: number) => void;
  label?: string;
  required?: boolean;
}

export const RatingScale10: React.FC<RatingScale10Props> = ({
  idPrefix,
  value,
  onChange,
  label,
  required = false,
}) => {
  return (
    <div className="space-y-2 py-1">
      {label && (
        <div className="flex justify-between items-baseline">
          <label className="text-xs sm:text-sm font-bold text-stone-900">
            {label} {required && <span className="text-rose-500">*</span>}
          </label>
          <span className="text-xs font-extrabold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg">
            {value > 0 ? `${value} / 10` : 'Not rated'}
          </span>
        </div>
      )}

      {/* 1-10 Star & Numerical Grid */}
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 sm:gap-2">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => {
          const isSelected = value === num;
          const isFilled = value >= num;

          return (
            <button
              key={num}
              type="button"
              id={`${idPrefix}-star-${num}`}
              onClick={() => onChange(num)}
              className={`flex flex-col items-center justify-center p-2 sm:p-2.5 rounded-xl border transition-all cursor-pointer select-none active:scale-95 touch-manipulation ${
                isSelected
                  ? 'bg-amber-500 border-amber-600 text-stone-950 shadow-md ring-2 ring-amber-400 font-black'
                  : isFilled
                  ? 'bg-amber-100/90 border-amber-300 text-amber-950 font-bold hover:bg-amber-200'
                  : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100 font-semibold'
              }`}
              aria-label={`Rate ${num} out of 10`}
            >
              <Star
                className={`w-4 h-4 sm:w-5 sm:h-5 ${
                  isFilled ? 'fill-amber-600 text-amber-600' : 'text-stone-300'
                } ${isSelected ? 'fill-stone-950 text-stone-950' : ''}`}
              />
              <span className="text-xs mt-1 leading-none font-bold">{num}</span>
            </button>
          );
        })}
      </div>

      {/* Rating Scale Instructions / Legend */}
      <div className="flex justify-between items-center text-[10px] sm:text-xs text-stone-500 pt-0.5 px-1 font-medium">
        <span className="flex items-center gap-1">
          <strong className="text-stone-700">1</strong> = Not at all
        </span>
        <span className="flex items-center gap-1">
          <strong className="text-stone-700">5</strong> = Moderate
        </span>
        <span className="flex items-center gap-1">
          <strong className="text-stone-700">10</strong> = Very much
        </span>
      </div>
    </div>
  );
};
