import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Filter,
  CheckCircle2,
  Star,
  MessageSquare,
  Bookmark,
  Calendar,
  Compass,
  X,
  Phone,
  Mail,
  Globe,
  Share2,
  ExternalLink,
} from 'lucide-react';
import { BusinessListing, BusinessCategory, Booking } from '../../types';
import { BOTSWANA_DISTRICTS } from '../../data/mockData';
import { trackAnalyticsEvent } from '../../services/analyticsService';
import { TouristEmergencyAssistanceSection } from '../emergency/TouristEmergencyAssistanceSection';
import { BusinessExperienceModal } from '../business/BusinessExperienceModal';

interface ExploreBusinessesProps {
  businesses: BusinessListing[];
  onBookBusiness: (biz: BusinessListing) => void;
  onMessageBusiness: (biz: BusinessListing) => void;
  onRateExperience?: (biz: BusinessListing) => void;
}


export const CATEGORIES: BusinessCategory[] = [
  'Safari Camps',
  'Lodges',
  'Restaurants',
  'Travel Tours',
  'Aviation Tours',
  'Health & Wellness',
  'Car Rentals',
  'Boat Cruises',
  'Camping Sites',
  'Cultural Experiences',
  'Tour Guides',
  'Hotels',
];

export const ExploreBusinesses: React.FC<ExploreBusinessesProps> = ({
  businesses,
  onBookBusiness,
  onMessageBusiness,
  onRateExperience,
}) => {

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBizForModal, setSelectedBizForModal] = useState<BusinessListing | null>(null);
  const [savedBizIds, setSavedBizIds] = useState<string[]>([]);

  // Filter logic
  const filtered = businesses.filter((b) => {
    const matchesCategory =
      selectedCategory === 'All' || b.category === selectedCategory;
    const matchesDistrict =
      selectedDistrict === 'All' || b.location.district === selectedDistrict;
    const matchesSearch =
      b.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.location.townVillage.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.bio.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesDistrict && matchesSearch;
  });

  const toggleSave = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (savedBizIds.includes(id)) {
      setSavedBizIds(savedBizIds.filter((x) => x !== id));
    } else {
      setSavedBizIds([...savedBizIds, id]);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">
              Tourism Marketplace
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Explore Tourism Businesses</h2>
            <p className="text-xs text-stone-400 mt-1">
              Browse approved Botswana safari camps, lodges, boat cruises, and aviation tours.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-stone-800 p-1.5 rounded-2xl border border-stone-700">
            <span className="text-xs text-stone-300 font-medium px-2">Verified Only</span>
            <span className="bg-emerald-500 text-stone-950 font-bold text-xs px-2 py-0.5 rounded-xl">
              100% Guaranteed
            </span>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              type="text"
              placeholder="Search business name, town e.g. Kasane, Maun, Chobe..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-stone-950 border border-stone-800 rounded-2xl text-stone-100 placeholder-stone-500 text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full py-3 px-3.5 bg-stone-950 border border-stone-800 rounded-2xl text-stone-200 text-sm focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="All">All Categories ({businesses.length})</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full py-3 px-3.5 bg-stone-950 border border-stone-800 rounded-2xl text-stone-200 text-sm focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="All">All Districts in Botswana</option>
              {BOTSWANA_DISTRICTS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 15 Category Filter Chips */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
          Categories ({CATEGORIES.length})
        </h3>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`py-2 px-4 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
              selectedCategory === 'All'
                ? 'bg-amber-600 text-stone-950 shadow'
                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
            }`}
          >
            All Categories ({businesses.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`py-2 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
                selectedCategory === cat
                  ? 'bg-amber-600 text-stone-950 font-bold shadow'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Business Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((biz) => {
          const isSaved = savedBizIds.includes(biz.id);
          return (
            <div
              key={biz.id}
              className="bg-white rounded-2xl border border-stone-200 shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 overflow-hidden bg-stone-100">
                  <img
                    src={biz.coverImage}
                    alt={biz.businessName}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={(e) => toggleSave(biz.id, e)}
                    className="absolute top-3 right-3 p-2 bg-stone-900/60 hover:bg-stone-900/80 rounded-full text-white backdrop-blur-xs transition-colors"
                  >
                    <Bookmark
                      className={`w-4 h-4 ${
                        isSaved ? 'fill-amber-400 text-amber-400' : 'text-white'
                      }`}
                    />
                  </button>

                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="bg-stone-900/80 text-amber-300 font-bold text-[10px] px-2.5 py-1 rounded-full backdrop-blur-xs">
                      {biz.category}
                    </span>
                    {biz.verified && (
                      <span className="bg-emerald-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                        <CheckCircle2 className="w-3 h-3" /> Verified
                      </span>
                    )}
                  </div>

                  <span className="absolute bottom-3 right-3 bg-amber-500 text-stone-950 font-bold text-xs px-2.5 py-1 rounded-lg shadow">
                    {biz.priceRange}
                  </span>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-stone-900 text-base leading-tight">
                      {biz.businessName}
                    </h4>
                    <div className="flex items-center gap-1 text-xs font-bold text-amber-700 shrink-0">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span>{biz.rating}</span>
                    </div>
                  </div>

                  <p className="text-xs text-stone-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    {biz.location.townVillage}, {biz.location.district}
                  </p>

                  <p className="text-xs text-stone-600 line-clamp-2 pt-1">{biz.miniBio}</p>
                </div>
              </div>

              <div className="p-4 pt-0 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id={`btn-msg-${biz.id}`}
                    onClick={() => {
                      trackAnalyticsEvent({ businessId: biz.id, type: 'enquiry', source: 'TourBots Enquiry' });
                      setSelectedBizForModal(biz);
                    }}
                    className="py-2 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Message
                  </button>

                  <button
                    id={`btn-details-${biz.id}`}
                    onClick={() => {
                      trackAnalyticsEvent({ businessId: biz.id, type: 'view', source: 'Explore' });
                      setSelectedBizForModal(biz);
                    }}
                    className="py-2 px-3 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    View Details
                  </button>
                </div>

                <button
                  id={`btn-book-${biz.id}`}
                  onClick={() => {
                    trackAnalyticsEvent({ businessId: biz.id, type: 'booking', source: 'Explore' });
                    setSelectedBizForModal(biz);
                  }}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Calendar className="w-4 h-4" /> View Details & Book
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 bg-white rounded-3xl border border-stone-200 p-8 space-y-2">
          <Compass className="w-10 h-10 text-stone-400 mx-auto" />
          <h4 className="font-bold text-stone-800">No Businesses Found</h4>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Try adjusting your search query or category filter to view other operators.
          </p>
        </div>
      )}

      {/* Standardized Customer-Facing Business Experience Page */}
      {selectedBizForModal && (
        <BusinessExperienceModal
          business={selectedBizForModal}
          onClose={() => setSelectedBizForModal(null)}
        />
      )}
    </div>
  );
};
