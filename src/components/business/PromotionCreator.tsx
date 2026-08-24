import React, { useState } from 'react';
import { Tag, Sparkles, Send } from 'lucide-react';

export const PromotionCreator: React.FC = () => {
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState(20);
  const [desc, setDesc] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !code) return;
    alert(`🎉 Promotion "${title}" with code ${code} published platform-wide!`);
    setTitle('');
    setCode('');
    setDesc('');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-2xl mx-auto">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Marketing Hub
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Promotion Creator</h2>
        <p className="text-xs text-stone-400 mt-1">
          Publish discount codes and special resident offers to attract more safari tourists.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Promotion Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. SADC Independence Safari Special"
              className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Discount Code *
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. CHOBE20"
                className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Discount %
              </label>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Description
            </label>
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              rows={3}
              placeholder="Explain eligibility, inclusions, or valid dates..."
              className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            className="py-3 px-6 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" /> Publish Deal Platform-Wide
          </button>
        </form>
      </div>
    </div>
  );
};
