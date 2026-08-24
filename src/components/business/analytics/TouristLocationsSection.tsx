import React, { useState } from 'react';
import { MapPin, Navigation, Compass, Layers, Info } from 'lucide-react';
import { TouristLocationItem } from '../../../types/analytics';

interface TouristLocationsSectionProps {
  locations: TouristLocationItem[];
}

export const TouristLocationsSection: React.FC<TouristLocationsSectionProps> = ({ locations }) => {
  const [selectedLocation, setSelectedLocation] = useState<TouristLocationItem>(locations[0] || locations[0]);

  return (
    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-stone-100">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" /> Geographic Visitor Activity
          </span>
          <h3 className="text-lg font-black text-stone-900">Tourist Locations</h3>
        </div>
        <div className="text-xs font-bold text-stone-500 bg-stone-100 px-3 py-1 rounded-xl">
          Hierarchy: District → Town/Village → Area Ward
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Simulated Map Canvas (7 cols) */}
        <div className="lg:col-span-7 bg-stone-900 rounded-2xl overflow-hidden border border-stone-800 relative min-h-[360px] p-5 flex flex-col justify-between shadow-lg">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-50 transition-all scale-105"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1200&q=80')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/60 to-stone-950/40" />

          {/* Map Top Header */}
          <div className="relative z-10 flex items-center justify-between bg-stone-950/80 backdrop-blur-md p-3 rounded-xl border border-stone-800 text-xs text-stone-200">
            <span className="font-bold flex items-center gap-1.5 text-amber-400">
              <Compass className="w-4 h-4" /> Botswana Tourist Density Map
            </span>
            <span className="text-[10px] text-stone-400 font-mono">GPS Verified Nodes</span>
          </div>

          {/* Pins Grid on Canvas */}
          <div className="relative z-10 my-auto grid grid-cols-1 sm:grid-cols-2 gap-3 py-6">
            {locations.map((loc) => {
              const isSelected = selectedLocation?.id === loc.id;
              return (
                <div
                  key={loc.id}
                  onClick={() => setSelectedLocation(loc)}
                  className={`cursor-pointer p-3 rounded-xl backdrop-blur-md border transition-all transform hover:scale-102 ${
                    isSelected
                      ? 'bg-amber-500 text-stone-950 border-white shadow-xl shadow-amber-500/20 ring-2 ring-amber-300'
                      : 'bg-stone-900/90 text-stone-100 border-stone-700 hover:bg-stone-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <div
                        className={`p-1.5 rounded-lg shrink-0 ${
                          isSelected ? 'bg-stone-950 text-amber-400' : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-bold truncate">{loc.name}</p>
                        <p
                          className={`text-[10px] truncate ${
                            isSelected ? 'text-stone-900 font-semibold' : 'text-stone-400'
                          }`}
                        >
                          {loc.district}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-black shrink-0 px-2 py-0.5 rounded-md ${
                        isSelected ? 'bg-stone-950 text-amber-300' : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {loc.visitorCount}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Map Footer Info */}
          <div className="relative z-10 bg-stone-950/90 backdrop-blur-md p-3 rounded-xl border border-stone-800 text-[11px] text-stone-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Selected: <strong>{selectedLocation.name}</strong> ({selectedLocation.percentage}% of traffic)
            </span>
          </div>
        </div>

        {/* Top Locations Horizontal Bar Chart (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
            Top Visitor Locations Ranking
          </h4>

          <div className="space-y-3">
            {locations.map((loc, idx) => (
              <div
                key={loc.id}
                onClick={() => setSelectedLocation(loc)}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  selectedLocation.id === loc.id
                    ? 'bg-amber-50 border-amber-300 shadow-xs'
                    : 'bg-stone-50 border-stone-200 hover:bg-stone-100'
                }`}
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-stone-900 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-md bg-stone-900 text-amber-400 text-[10px] font-black flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>
                    {loc.name}
                  </span>
                  <span className="font-extrabold text-stone-900">
                    {loc.visitorCount} ({loc.percentage}%)
                  </span>
                </div>

                <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden mt-2">
                  <div
                    className="bg-amber-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${loc.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
