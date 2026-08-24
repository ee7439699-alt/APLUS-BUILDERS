import React, { useState } from 'react';
import {
  MapPin,
  Navigation,
  Compass,
  Search,
  Layers,
  Phone,
  Calendar,
  Eye,
  Info,
} from 'lucide-react';
import { BusinessListing } from '../../types';

interface InteractiveMapProps {
  businesses: BusinessListing[];
  onSelectBusiness: (biz: BusinessListing) => void;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  businesses,
  onSelectBusiness,
}) => {
  const [selectedPin, setSelectedPin] = useState<BusinessListing | null>(
    businesses[0] || null
  );
  const [searchLocation, setSearchLocation] = useState('Maun / Okavango Delta');
  const [calcDistance, setCalcDistance] = useState<number | null>(42);

  const hotspots = [
    { name: 'Okavango Delta (Maun)', lat: -19.98, lng: 23.41, type: 'Delta Waterways' },
    { name: 'Chobe Riverfront (Kasane)', lat: -17.8, lng: 25.15, type: 'Elephant Hotspot' },
    { name: 'Makgadikgadi Pans (Gweta)', lat: -20.21, lng: 25.26, type: 'Salt Pans & Star-Gazing' },
    { name: 'Central Kalahari Game Reserve', lat: -21.8, lng: 23.8, type: 'Desert Wildlife' },
    { name: 'Gaborone City & Reserve', lat: -24.65, lng: 25.9, type: 'Capital & Reserve' },
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-stone-900 text-white rounded-3xl p-6 shadow-xl border border-stone-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">
              Google Maps & GPS Integration
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">
              Interactive Botswana Tourism Map
            </h2>
            <p className="text-xs text-stone-400 mt-1">
              Locate verified safari camps, lodges, boat stations, and tourist attractions across Botswana.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button className="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs rounded-xl shadow flex items-center gap-1.5">
              <Navigation className="w-4 h-4" /> My GPS Location
            </button>
          </div>
        </div>

        {/* Hotspots Quick Switcher */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
          <span className="text-xs font-bold text-stone-400 uppercase shrink-0">Hotspots:</span>
          {hotspots.map((h, i) => (
            <button
              key={i}
              onClick={() => {
                setSearchLocation(h.name);
                setCalcDistance(Math.floor(Math.random() * 80) + 12);
              }}
              className="py-1.5 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 text-xs font-semibold whitespace-nowrap border border-stone-700"
            >
              📍 {h.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Map Container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Canvas Visualizer */}
        <div className="lg:col-span-2 bg-stone-900 rounded-3xl overflow-hidden border border-stone-800 shadow-xl relative min-h-[460px] flex flex-col justify-between p-6">
          {/* Simulated Satellite/Terrain Tiles Background */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-60 transition-all duration-700 scale-105"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1200&q=80')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/40 to-transparent" />

          {/* Top Floating Bar */}
          <div className="relative z-10 flex items-center justify-between gap-3 bg-stone-950/80 backdrop-blur-md p-3 rounded-2xl border border-stone-800">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-200">
              <Compass className="w-4 h-4 text-amber-400" />
              <span>Center: {searchLocation}</span>
            </div>
            <div className="text-xs text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20 font-mono">
              Distance: ~{calcDistance} km
            </div>
          </div>

          {/* Interactive Map Pins Layer */}
          <div className="relative z-10 my-auto grid grid-cols-2 sm:grid-cols-3 gap-4 py-8">
            {businesses.map((biz) => {
              const isSelected = selectedPin?.id === biz.id;
              return (
                <div
                  key={biz.id}
                  onClick={() => setSelectedPin(biz)}
                  className={`cursor-pointer p-3.5 rounded-2xl backdrop-blur-md border transition-all transform hover:scale-105 ${
                    isSelected
                      ? 'bg-amber-500 text-stone-950 border-white shadow-xl shadow-amber-500/30 ring-2 ring-amber-300'
                      : 'bg-stone-900/90 text-stone-100 border-stone-700 hover:bg-stone-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`p-1.5 rounded-lg shrink-0 ${
                        isSelected ? 'bg-stone-950 text-amber-400' : 'bg-amber-500/20 text-amber-400'
                      }`}
                    >
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold truncate">{biz.businessName}</p>
                      <p
                        className={`text-[10px] truncate ${
                          isSelected ? 'text-stone-900 font-semibold' : 'text-stone-400'
                        }`}
                      >
                        {biz.location.townVillage} • {biz.category}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom GPS Info */}
          <div className="relative z-10 bg-stone-950/90 backdrop-blur-md p-4 rounded-2xl border border-stone-800 text-xs text-stone-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Info className="w-4 h-4 text-amber-400" /> Coordinates tuned for Botswana Trans-Kalahari & Delta corridors.
            </span>
            <button className="px-3 py-1 bg-stone-800 hover:bg-stone-700 text-white font-bold rounded-lg transition-colors">
              Recenter
            </button>
          </div>
        </div>

        {/* Selected Pin Details Sidebar */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-stone-900">Selected Location</h3>
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
              GPS Verified
            </span>
          </div>

          {selectedPin ? (
            <div className="space-y-4">
              <div className="relative h-40 rounded-2xl overflow-hidden">
                <img
                  src={selectedPin.coverImage}
                  alt={selectedPin.businessName}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 bg-stone-900/80 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {selectedPin.category}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-stone-900 text-lg leading-tight">
                  {selectedPin.businessName}
                </h4>
                <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-600" />
                  {selectedPin.location.areaWard}, {selectedPin.location.townVillage},{' '}
                  {selectedPin.location.district}
                </p>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed bg-stone-50 p-3 rounded-xl border border-stone-100">
                {selectedPin.miniBio}
              </p>

              <div className="space-y-2 pt-1">
                <button
                  onClick={() =>
                    alert(
                      `📍 GPS Navigation started to ${selectedPin.businessName} (${selectedPin.location.townVillage}). Turn-by-turn directions loaded.`
                    )
                  }
                  className="w-full py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow"
                >
                  <Navigation className="w-4 h-4 text-amber-400" /> Start GPS Route Directions
                </button>

                <button
                  id="map-btn-view-details-book"
                  onClick={() => onSelectBusiness(selectedPin)}
                  className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow cursor-pointer"
                >
                  <Calendar className="w-4 h-4" /> View Details & Book
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-stone-500">Click a pin on the map to view details.</p>
          )}
        </div>
      </div>
    </div>
  );
};
