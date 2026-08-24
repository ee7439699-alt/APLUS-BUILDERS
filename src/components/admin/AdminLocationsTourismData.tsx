import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Search,
  Plus,
  Compass,
  Plane,
  Eye,
  Edit2,
  CheckCircle2,
  X,
  Building2,
  TreePine,
  Shield,
  Layers,
} from 'lucide-react';
import { BotswanaLocationData } from '../../types';
import { getBotswanaLocations, saveBotswanaLocation } from '../../services/adminService';

interface AdminLocationsTourismDataProps {
  locations?: BotswanaLocationData[];
  onRefresh?: (retryAttempt?: number) => Promise<void>;
}

export const AdminLocationsTourismData: React.FC<AdminLocationsTourismDataProps> = ({
  locations: initialLocations = [],
  onRefresh,
}) => {
  const [locations, setLocations] = useState<BotswanaLocationData[]>(initialLocations);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentLoc, setCurrentLoc] = useState<Partial<BotswanaLocationData> | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    getBotswanaLocations().then(setLocations);
  }, []);

  const filteredLocations = locations.filter((loc) => {
    const matchesSearch =
      loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDist = selectedDistrict === 'all' || loc.district === selectedDistrict;
    return matchesSearch && matchesDist;
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLoc?.name) return;

    const locToSave: BotswanaLocationData = {
      id: currentLoc.id || 'loc-' + Date.now(),
      name: currentLoc.name || 'Botswana Concession',
      type: currentLoc.type || 'Game Reserve',
      region: currentLoc.region || 'Northern Botswana',
      district: currentLoc.district || 'North-West District',
      description: currentLoc.description || '',
      lat: currentLoc.lat ?? -19.2,
      lng: currentLoc.lng ?? 23.3,
      coordinates: {
        lat: currentLoc.lat ?? -19.2,
        lng: currentLoc.lng ?? 23.3,
      },
      wildlifeHighlights: Array.isArray(currentLoc.wildlifeHighlights)
        ? currentLoc.wildlifeHighlights
        : typeof currentLoc.wildlifeHighlights === 'string'
        ? (currentLoc.wildlifeHighlights as string).split(',').map((s) => s.trim())
        : ['Big Five'],
      bestVisitingSeason: currentLoc.bestVisitingSeason || 'July - October',
      nearestAirstrip: currentLoc.nearestAirstrip || 'Maun Airport (MUB)',
      activeConcessionsCount: currentLoc.activeConcessionsCount || 1,
      isFeatured: currentLoc.isFeatured ?? true,
      status: currentLoc.status || 'Active',
      imageUrl: currentLoc.imageUrl || 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80',
    };

    const updated = await saveBotswanaLocation(locToSave);
    setLocations(updated);
    setEditModalOpen(false);
    setCurrentLoc(null);
    setToastMessage('Botswana location updated successfully.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Module 14
            </span>
            <span className="text-xs text-stone-500 font-semibold">• Protected Reserves & Concession Geography</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Locations, National Parks & Tourism Data
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Geographic coordinates, emergency airstrips, seasonal wildlife migrations, and district boundaries.
          </p>
        </div>

        <button
          onClick={() => {
            setCurrentLoc({
              name: '',
              district: 'North-West District',
              region: 'Northern Botswana',
              type: 'Game Reserve',
              description: '',
              lat: -19.0,
              lng: 23.0,
              wildlifeHighlights: [],
              bestVisitingSeason: 'May - October',
              nearestAirstrip: '',
              activeConcessionsCount: 1,
              imageUrl: '',
            });
            setEditModalOpen(true);
          }}
          className="py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Add New Location
        </button>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search parks, reserves, airstrips, delta regions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="p-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-xs font-semibold text-stone-700 focus:ring-2 focus:ring-amber-500"
          >
            <option value="all">All Districts</option>
            <option value="North-West District">North-West District</option>
            <option value="Chobe District">Chobe District</option>
            <option value="Central District">Central District</option>
            <option value="Kgalagadi District">Kgalagadi District</option>
            <option value="Ghanzi District">Ghanzi District</option>
          </select>
        </div>
      </div>

      {/* Locations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredLocations.map((loc) => (
          <div
            key={loc.id}
            className="bg-white rounded-3xl overflow-hidden border border-stone-200 shadow-xs hover:border-teal-400 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="relative h-44 bg-stone-100">
                <img
                  src={loc.imageUrl || 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80'}
                  alt={loc.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-3 left-3 bg-stone-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                  {loc.district}
                </div>
                {loc.activeConcessionsCount !== undefined && (
                  <div className="absolute bottom-3 right-3 bg-teal-600 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-lg shadow-sm">
                    {loc.activeConcessionsCount} Active Concessions
                  </div>
                )}
              </div>

              <div className="p-5 space-y-3">
                <h3 className="font-bold text-stone-900 text-lg">{loc.name}</h3>
                <p className="text-xs text-stone-500 line-clamp-2">{loc.description}</p>

                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-100 text-xs space-y-1.5 text-stone-600">
                  {loc.bestVisitingSeason && (
                    <p className="flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-stone-400" />
                      <strong>Season:</strong> {loc.bestVisitingSeason}
                    </p>
                  )}
                  {loc.nearestAirstrip && (
                    <p className="flex items-center gap-1.5">
                      <Plane className="w-3.5 h-3.5 text-blue-600" />
                      <strong>Airstrip:</strong> {loc.nearestAirstrip}
                    </p>
                  )}
                  <p className="text-[11px] text-stone-400 font-mono">
                    GPS: {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                  </p>
                </div>

                {loc.wildlifeHighlights && loc.wildlifeHighlights.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {loc.wildlifeHighlights.map((w, idx) => (
                      <span key={idx} className="text-[10px] bg-amber-50 text-amber-800 font-semibold px-2 py-0.5 rounded-md border border-amber-200">
                        {w}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 pt-0 border-t border-stone-100 flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  setCurrentLoc(loc);
                  setEditModalOpen(true);
                }}
                className="py-1.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl flex items-center gap-1"
              >
                <Edit2 className="w-3.5 h-3.5" /> Edit Location
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Location Modal */}
      {editModalOpen && currentLoc && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-teal-600" />
                <h3 className="font-bold text-stone-900 text-lg">
                  {currentLoc.id ? 'Edit Location' : 'Register New Botswana Location'}
                </h3>
              </div>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-stone-800 block mb-1">Location Name:</label>
                <input
                  type="text"
                  required
                  value={currentLoc.name || ''}
                  onChange={(e) => setCurrentLoc({ ...currentLoc, name: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-stone-800 block mb-1">District:</label>
                <input
                  type="text"
                  required
                  value={currentLoc.district || ''}
                  onChange={(e) => setCurrentLoc({ ...currentLoc, district: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-stone-800 block mb-1">Description:</label>
                <textarea
                  rows={3}
                  value={currentLoc.description || ''}
                  onChange={(e) => setCurrentLoc({ ...currentLoc, description: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-stone-800 block mb-1">Nearest Airstrip:</label>
                  <input
                    type="text"
                    value={currentLoc.nearestAirstrip || ''}
                    onChange={(e) => setCurrentLoc({ ...currentLoc, nearestAirstrip: e.target.value })}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-800 block mb-1">Best Season:</label>
                  <input
                    type="text"
                    value={currentLoc.bestVisitingSeason || ''}
                    onChange={(e) => setCurrentLoc({ ...currentLoc, bestVisitingSeason: e.target.value })}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-800 block mb-1">Wildlife Highlights (comma separated):</label>
                <input
                  type="text"
                  value={
                    Array.isArray(currentLoc.wildlifeHighlights)
                      ? currentLoc.wildlifeHighlights.join(', ')
                      : currentLoc.wildlifeHighlights || ''
                  }
                  onChange={(e) => setCurrentLoc({ ...currentLoc, wildlifeHighlights: e.target.value as any })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-stone-800 block mb-1">Photo Image URL:</label>
                <input
                  type="text"
                  value={currentLoc.imageUrl || ''}
                  onChange={(e) => setCurrentLoc({ ...currentLoc, imageUrl: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="py-2 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 bg-stone-900 hover:bg-stone-800 text-white font-bold rounded-xl shadow-xs"
                >
                  Save Location
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
