import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Globe,
  DollarSign,
  Calendar,
  Users,
  Building2,
  Compass,
  ArrowUpRight,
  PieChart,
} from 'lucide-react';
import { BusinessListing, Booking, PaymentRecord } from '../../types';

interface AdminAnalyticsInsightsProps {
  businesses?: BusinessListing[];
  bookings?: Booking[];
  payments?: PaymentRecord[];
}

export const AdminAnalyticsInsights: React.FC<AdminAnalyticsInsightsProps> = ({
  businesses = [],
  bookings = [],
  payments = [],
}) => {
  const [selectedSeason, setSelectedSeason] = useState<'all' | 'high' | 'green'>('all');

  // Visitor Countries Data
  const visitorCountries = [
    { country: 'United States', share: 34, tourists: 482, flag: '🇺🇸' },
    { country: 'Germany', share: 21, tourists: 298, flag: '🇩🇪' },
    { country: 'United Kingdom', share: 18, tourists: 255, flag: '🇬🇧' },
    { country: 'South Africa (SADC)', share: 12, tourists: 170, flag: '🇿🇦' },
    { country: 'Botswana (Domestic)', share: 8, tourists: 114, flag: '🇧🇼' },
    { country: 'Australia', share: 7, tourists: 99, flag: '🇦🇺' },
  ];

  // Category Revenue Share
  const categories = [
    { name: 'Luxury Safari Camps', share: 52, bwp: 'P77,090', color: 'bg-amber-500' },
    { name: 'Chobe Boat Cruises', share: 22, bwp: 'P32,615', color: 'bg-blue-500' },
    { name: 'Mokoro Delta Expeditions', share: 16, bwp: 'P23,720', color: 'bg-emerald-500' },
    { name: 'Walking Safari & Cultural', share: 10, bwp: 'P14,825', color: 'bg-purple-500' },
  ];

  // Monthly arrival trends
  const monthlyArrivals = [
    { month: 'Jan', arrivals: 140, revenueBWP: 45000 },
    { month: 'Feb', arrivals: 165, revenueBWP: 52000 },
    { month: 'Mar', arrivals: 210, revenueBWP: 68000 },
    { month: 'Apr', arrivals: 280, revenueBWP: 92000 },
    { month: 'May', arrivals: 340, revenueBWP: 115000 },
    { month: 'Jun', arrivals: 420, revenueBWP: 148000 },
    { month: 'Jul (Peak)', arrivals: 560, revenueBWP: 210000 },
    { month: 'Aug (Peak)', arrivals: 620, revenueBWP: 245000 },
    { month: 'Sep (Peak)', arrivals: 590, revenueBWP: 225000 },
    { month: 'Oct (Peak)', arrivals: 510, revenueBWP: 190000 },
    { month: 'Nov', arrivals: 310, revenueBWP: 105000 },
    { month: 'Dec', arrivals: 250, revenueBWP: 85000 },
  ];

  const maxArrivals = Math.max(...monthlyArrivals.map((m) => m.arrivals));

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" />
              Module 13
            </span>
            <span className="text-xs text-stone-500 font-semibold">• Macro Tourism Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Analytics, Insights & Tourism Demographics
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Macro trends, inbound country shares, high vs green season arrivals, and concession yields.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-stone-100 p-1.5 rounded-2xl">
          <button
            onClick={() => setSelectedSeason('all')}
            className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
              selectedSeason === 'all' ? 'bg-stone-900 text-white shadow-xs' : 'text-stone-600'
            }`}
          >
            All Seasons
          </button>
          <button
            onClick={() => setSelectedSeason('high')}
            className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
              selectedSeason === 'high' ? 'bg-amber-600 text-stone-950 shadow-xs' : 'text-stone-600'
            }`}
          >
            High Season (Jul-Oct)
          </button>
          <button
            onClick={() => setSelectedSeason('green')}
            className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
              selectedSeason === 'green' ? 'bg-emerald-600 text-white shadow-xs' : 'text-stone-600'
            }`}
          >
            Green Season (Nov-Apr)
          </button>
        </div>
      </div>

      {/* Monthly Seasonal Arrivals Bar Graph */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              Botswana Seasonal Arrivals & Booking Curve
            </h3>
            <p className="text-xs text-stone-500">Monthly guest volume across Okavango, Chobe & Kalahari</p>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            Peak Peak: July – October
          </span>
        </div>

        <div className="pt-6 grid grid-cols-12 gap-2 h-52 items-end">
          {monthlyArrivals.map((m) => {
            const heightPercent = (m.arrivals / maxArrivals) * 100;
            const isPeak = m.month.includes('Peak');
            return (
              <div key={m.month} className="flex flex-col items-center gap-2 h-full justify-end group">
                <span className="text-[10px] text-stone-400 group-hover:text-stone-900 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                  {m.arrivals}
                </span>
                <div
                  className={`w-full rounded-xl transition-all ${
                    isPeak
                      ? 'bg-amber-500 group-hover:bg-amber-600 shadow-sm'
                      : 'bg-stone-200 group-hover:bg-stone-300'
                  }`}
                  style={{ height: `${heightPercent}%` }}
                />
                <span className="text-[10px] font-bold text-stone-600">{m.month.split(' ')[0]}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Column Breakdown: Country Inbound Share vs Category Yield */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Origin Country Breakdown */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div>
              <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-600" />
                Inbound Visitor Demographics
              </h3>
              <p className="text-xs text-stone-500">Origin countries of international safari tourists</p>
            </div>
            <span className="text-xs font-bold text-stone-500">1,420 Total</span>
          </div>

          <div className="space-y-3">
            {visitorCountries.map((c) => (
              <div key={c.country} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-stone-800 flex items-center gap-1.5">
                    <span>{c.flag}</span> {c.country}
                  </span>
                  <span className="text-stone-500 font-semibold">{c.tourists} tourists ({c.share}%)</span>
                </div>
                <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
                  <div className="bg-blue-600 h-full rounded-full" style={{ width: `${c.share}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Revenue by Concession Activity */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div>
              <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
                <PieChart className="w-4 h-4 text-purple-600" />
                Revenue Yield by Safari Category
              </h3>
              <p className="text-xs text-stone-500">Yield breakdown across Botswana tourism products</p>
            </div>
          </div>

          <div className="space-y-3">
            {categories.map((cat) => (
              <div
                key={cat.name}
                className="p-3.5 rounded-2xl bg-stone-50 border border-stone-100 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${cat.color} shrink-0`} />
                  <div>
                    <p className="text-xs font-bold text-stone-900">{cat.name}</p>
                    <p className="text-[11px] text-stone-400">{cat.share}% of platform volume</p>
                  </div>
                </div>
                <span className="text-xs font-black text-stone-900">{cat.bwp}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
