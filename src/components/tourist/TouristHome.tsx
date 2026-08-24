import React from 'react';
import {
  Search,
  CloudSun,
  MapPin,
  Compass,
  Luggage,
  Map,
  Calendar,
  MessageSquare,
  Bookmark,
  Bot,
  Star,
  Tag,
  Eye,
  CheckCircle2,
  TreePine,
  Sparkles,
} from 'lucide-react';
import { BusinessListing, Promotion } from '../../types';

interface TouristHomeProps {
  businesses: BusinessListing[];
  promotions: Promotion[];
  onNavigateTab: (tabId: string) => void;
  onSelectBusiness: (biz: BusinessListing) => void;
}

export const TouristHome: React.FC<TouristHomeProps> = ({
  businesses,
  promotions,
  onNavigateTab,
  onSelectBusiness,
}) => {
  const featuredDestinations = [
    {
      name: 'Okavango Delta',
      location: 'North-West Ngamiland',
      image: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=600&q=80',
      tag: 'UNESCO Heritage',
    },
    {
      name: 'Chobe National Park',
      location: 'Kasane / Kazungula',
      image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80',
      tag: '50,000 Elephants',
    },
    {
      name: 'Makgadikgadi Salt Pans',
      location: 'Gweta / Nata',
      image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80',
      tag: 'Star-Gazing & Meerkats',
    },
    {
      name: 'Tsodilo Sacred Hills',
      location: 'Near Gumare',
      image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
      tag: '4,500 Rock Paintings',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Hero Greeting & Weather Header */}
      <div className="bg-gradient-to-r from-amber-700 via-stone-900 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-amber-500/20">
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs uppercase tracking-widest font-bold text-amber-300">
                Pula! Welcome to Botswana
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-1">
                Dumela, Teedzani 👋
              </h2>
              <p className="text-amber-100/90 text-sm italic mt-1 max-w-xl">
                “The wild heart of Africa beats in Botswana — where crystal delta waters meet golden savannahs.”
              </p>
            </div>

            {/* Weather Widget */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/20 text-xs space-y-1 shrink-0">
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <CloudSun className="w-5 h-5 text-amber-400" />
                <span>Live Safari Weather</span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center text-stone-200 pt-1">
                <div>
                  <p className="font-bold text-white">31°C</p>
                  <p className="text-[10px] text-amber-200">Maun</p>
                </div>
                <div>
                  <p className="font-bold text-white">29°C</p>
                  <p className="text-[10px] text-amber-200">Kasane</p>
                </div>
                <div>
                  <p className="font-bold text-white">28°C</p>
                  <p className="text-[10px] text-amber-200">Gaborone</p>
                </div>
              </div>
            </div>
          </div>

          {/* Big Search Bar */}
          <div className="pt-2">
            <div className="relative max-w-2xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
              <input
                type="text"
                placeholder="Search lodges, safaris, Mokoro trips, Kasane, Maun..."
                onClick={() => onNavigateTab('t-explore')}
                className="w-full pl-12 pr-28 py-3.5 bg-white text-stone-900 placeholder-stone-400 rounded-2xl shadow-lg focus:outline-none text-sm font-medium cursor-pointer"
                readOnly
              />
              <button
                onClick={() => onNavigateTab('t-explore')}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded-xl text-xs shadow transition-all"
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Chips */}
      <div className="space-y-3">
        <h3 className="text-xs uppercase font-bold text-stone-400 tracking-wider">
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {[
            { label: 'Explore', tab: 't-explore', icon: Compass, color: 'bg-amber-50 text-amber-700' },
            { label: 'Safaris', tab: 't-safari', icon: Luggage, color: 'bg-emerald-50 text-emerald-700' },
            { label: 'Wildlife', tab: 't-wildlife', icon: TreePine, color: 'bg-teal-50 text-teal-700' },
            { label: 'Maps', tab: 't-map', icon: Map, color: 'bg-blue-50 text-blue-700' },
            { label: 'Bookings', tab: 't-bookings', icon: Calendar, color: 'bg-purple-50 text-purple-700' },
            { label: 'Messages', tab: 't-messages', icon: MessageSquare, color: 'bg-rose-50 text-rose-700' },
            { label: 'Saved', tab: 't-saved', icon: Bookmark, color: 'bg-indigo-50 text-indigo-700' },
            { label: 'AI Guide', tab: 't-ai', icon: Bot, color: 'bg-amber-100 text-amber-900 border border-amber-300' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                onClick={() => onNavigateTab(item.tab)}
                className={`p-3 rounded-2xl ${item.color} font-semibold text-xs flex flex-col items-center justify-center gap-1.5 shadow-xs hover:shadow-md transition-all active:scale-95 text-center border border-stone-200/60`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Destinations */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-stone-900">Featured Destinations</h3>
          <button
            onClick={() => onNavigateTab('t-explore')}
            className="text-xs font-bold text-amber-700 hover:text-amber-800"
          >
            View All →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredDestinations.map((dest, i) => (
            <div
              key={i}
              onClick={() => onNavigateTab('t-explore')}
              className="group cursor-pointer bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-sm hover:shadow-lg transition-all"
            >
              <div className="relative h-44 overflow-hidden">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-stone-900/80 text-amber-300 font-bold text-[10px] px-2.5 py-1 rounded-full backdrop-blur-xs">
                  {dest.tag}
                </span>
              </div>
              <div className="p-4">
                <h4 className="font-bold text-stone-900 text-base">{dest.name}</h4>
                <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-600" /> {dest.location}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Businesses & Lodges */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-stone-900">Top Rated Tourism Businesses</h3>
            <p className="text-xs text-stone-500">Verified eco-lodges, safari camps, and tour operators</p>
          </div>
          <button
            onClick={() => onNavigateTab('t-explore')}
            className="text-xs font-bold text-amber-700 hover:text-amber-800"
          >
            Explore Marketplace →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {businesses.map((biz) => (
            <div
              key={biz.id}
              className="bg-white rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={biz.coverImage}
                    alt={biz.businessName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="bg-stone-900/80 text-white font-bold text-[10px] px-2.5 py-1 rounded-full">
                      {biz.category}
                    </span>
                    {biz.verified && (
                      <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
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
                    <h4 className="font-bold text-stone-900 text-base leading-snug">
                      {biz.businessName}
                    </h4>
                    <div className="flex items-center gap-1 text-xs font-bold text-amber-700 shrink-0">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span>{biz.rating}</span>
                      <span className="text-stone-400 font-normal">({biz.reviewCount})</span>
                    </div>
                  </div>

                  <p className="text-xs text-stone-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    {biz.location.townVillage}, {biz.location.district}
                  </p>

                  <p className="text-xs text-stone-600 line-clamp-2 pt-1">{biz.miniBio}</p>
                </div>
              </div>

              <div className="p-4 pt-0">
                <button
                  onClick={() => onSelectBusiness(biz)}
                  className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Eye className="w-4 h-4" /> View Details & Book
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Promotions Banner */}
      {promotions.length > 0 && (
        <div className="bg-gradient-to-r from-amber-50 to-amber-100 border border-amber-200 rounded-3xl p-6 text-stone-900 space-y-3">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
            <Tag className="w-5 h-5 text-amber-600" />
            <span>Exclusive Safari Deals & Resident Offers</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {promotions.map((p) => (
              <div
                key={p.id}
                className="bg-white p-4 rounded-2xl border border-amber-200 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="bg-amber-600 text-stone-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                      Save {p.discountPercent}% OFF
                    </span>
                    <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                      Code: {p.code}
                    </span>
                  </div>
                  <h5 className="font-bold text-sm text-stone-900 pt-1">{p.title}</h5>
                  <p className="text-xs text-stone-600">{p.description}</p>
                </div>
                <p className="text-[10px] text-stone-400 mt-2">
                  Valid until {p.validUntil} • {p.businessName}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
