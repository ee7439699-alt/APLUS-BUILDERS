import React from 'react';
import { TrendingUp, Users, Map, Globe } from 'lucide-react';

export const PlatformMetrics: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Analytics & Growth
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Platform Wide Metrics</h2>
        <p className="text-xs text-stone-400 mt-1">Tourist growth by country, popular safari destinations, and booking volume.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
          <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
            <Globe className="w-5 h-5 text-amber-600" /> Tourists Origin Demographics
          </h3>
          <div className="space-y-2 text-xs">
            {[
              { country: 'Botswana Residents (Local Tourism)', count: '45%' },
              { country: 'South Africa & SADC Region', count: '28%' },
              { country: 'United States & Canada', count: '15%' },
              { country: 'European Union (Germany, UK, France)', count: '12%' },
            ].map((d, i) => (
              <div key={i} className="flex justify-between p-3 bg-stone-50 rounded-xl border border-stone-100">
                <span className="font-semibold text-stone-800">{d.country}</span>
                <span className="font-bold text-amber-800">{d.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
          <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
            <Map className="w-5 h-5 text-teal-600" /> Most Searched Regions
          </h3>
          <div className="space-y-2 text-xs">
            {[
              { region: 'Kasane / Chobe Riverfront', share: '38%' },
              { region: 'Maun / Okavango Delta', share: '35%' },
              { region: 'Makgadikgadi Salt Pans', share: '15%' },
              { region: 'Gaborone & South-East', share: '12%' },
            ].map((r, i) => (
              <div key={i} className="flex justify-between p-3 bg-stone-50 rounded-xl border border-stone-100">
                <span className="font-semibold text-stone-800">{r.region}</span>
                <span className="font-bold text-teal-800">{r.share}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
