import React from 'react';
import { Tag, Check, Copy } from 'lucide-react';
import { Promotion } from '../../types';

interface PromotionsDealsProps {
  promotions: Promotion[];
}

export const PromotionsDeals: React.FC<PromotionsDealsProps> = ({ promotions }) => {
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Discount Hub
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Promotions & Resident Deals</h2>
        <p className="text-xs text-stone-400 mt-1">
          Special safari discount vouchers, seasonal flight deals, and resident specials.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {promotions.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="bg-amber-600 text-stone-950 font-black text-xs px-2.5 py-0.5 rounded-full uppercase">
                  {p.discountPercent}% OFF
                </span>
                <span className="text-[10px] font-semibold text-stone-400">
                  Expires {p.validUntil}
                </span>
              </div>

              <h3 className="font-bold text-stone-900 text-base">{p.title}</h3>
              <p className="text-xs text-stone-600 leading-relaxed">{p.description}</p>
              <p className="text-xs font-semibold text-amber-800">Operator: {p.businessName}</p>
            </div>

            <div className="flex items-center justify-between bg-stone-50 p-3 rounded-xl border border-stone-200">
              <span className="text-xs font-mono font-bold text-stone-900">Code: {p.code}</span>
              <button
                onClick={() => copyCode(p.code)}
                className="py-1.5 px-3 bg-stone-900 hover:bg-stone-800 text-amber-400 font-bold text-xs rounded-lg flex items-center gap-1 transition-colors"
              >
                {copiedCode === p.code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedCode === p.code ? 'Copied' : 'Copy Code'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
