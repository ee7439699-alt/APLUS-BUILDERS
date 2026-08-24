import React, { useState } from 'react';
import {
  TrendingUp,
  Calendar,
  DollarSign,
  Star,
  Eye,
  PlusCircle,
  Building2,
  Sparkles,
  MessageSquare,
  BarChart3,
  CheckCircle2,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { Booking, Review, BusinessListing } from '../../types';
import { BusinessQRCodeModal } from '../evaluation/BusinessQRCodeModal';
import { GuestEvaluationForm } from '../evaluation/GuestEvaluationForm';

interface BusinessDashboardProps {
  bookings: Booking[];
  reviews: Review[];
  currentBusiness?: BusinessListing;
  onOpenOnboarding: () => void;
  onNavigateTab: (tabId: string) => void;
}

export const BusinessDashboard: React.FC<BusinessDashboardProps> = ({
  bookings,
  reviews,
  currentBusiness,
  onOpenOnboarding,
  onNavigateTab,
}) => {
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isEvaluationFormOpen, setIsEvaluationFormOpen] = useState(false);

  const safeBookings = bookings || [];
  const safeReviews = reviews || [];
  const totalRevenueBWP = safeBookings.reduce((sum, b) => sum + (Number(b?.totalAmountBWP) || 0), 0);

  const defaultBusiness: BusinessListing = currentBusiness || {
    id: 'biz-001',
    ownerUid: 'owner-chobe-001',
    businessName: 'Chobe Riverfront Game Lodge',
    category: 'Lodges',
    bio: 'Luxury riverfront safari retreat located at the threshold of Chobe National Park.',
    miniBio: 'Luxury riverfront safari retreat at Chobe National Park.',
    email: 'reservations@choberiverfront.co.bw',
    officeLine: '+267 625 0100',
    whatsapp: '+267 71 234 567',
    emergencyContact: '+267 72 888 999',
    pricingAmount: 4200,
    pricingCurrency: 'BWP',
    packageTier: 'Enterprise',
    verified: true,
    featured: true,
    rating: 4.9,
    reviewCount: 48,
    priceRange: 'BWP $$$$',
    coverImage: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
    status: 'Approved',
    galleryImages: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    ],
    licensesUrls: [],
    createdAt: '2026-08-01T00:00:00Z',
    location: {
      district: 'Chobe District',
      townVillage: 'Kasane',
      areaWard: 'Riverfront Enclave',
      lat: -17.818,
      lng: 25.152,
    },
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-stone-900 to-amber-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-teal-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase font-bold text-teal-300 tracking-wider">
            Operator Control Center
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Chobe Riverfront Game Lodge</h2>
          <p className="text-xs text-stone-300 mt-1">
            Enterprise Package • Kasane, Chobe District • Status:{' '}
            <span className="text-emerald-400 font-bold">Approved & Active</span>
          </p>
        </div>

        <button
          onClick={onOpenOnboarding}
          className="py-3 px-5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-xs rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all shrink-0"
        >
          <PlusCircle className="w-4 h-4" /> Register New Business
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">Total Bookings</span>
            <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-stone-900">{safeBookings.length}</p>
          <p className="text-[10px] text-emerald-600 font-bold">↑ +14% vs last month</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">Revenue (BWP)</span>
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-stone-900">
            BWP {(totalRevenueBWP || 0).toLocaleString()}
          </p>
          <p className="text-[10px] text-emerald-600 font-bold">Confirmed Payments</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">Exposure Score</span>
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
              <Eye className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-stone-900">98 / 100</p>
          <p className="text-[10px] text-blue-600 font-bold">Featured in Search</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">Tourist Rating</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <Star className="w-5 h-5 fill-amber-400" />
            </div>
          </div>
          <p className="text-2xl font-black text-stone-900">4.9 / 5.0</p>
          <p className="text-[10px] text-stone-500">Based on {safeReviews.length} reviews</p>
        </div>
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Manage Bookings', tab: 'b-bookings', icon: Calendar, color: 'bg-amber-600 text-stone-950' },
          { label: 'Core Analytics', tab: 'b-analytics', icon: BarChart3, color: 'bg-stone-900 text-white' },
          { label: 'Guest QR & Ratings', action: () => setIsQRModalOpen(true), icon: QrCode, color: 'bg-amber-500 text-stone-950 ring-2 ring-amber-400' },
          { label: 'Create Promotion', tab: 'b-promos', icon: Sparkles, color: 'bg-teal-700 text-white' },
          { label: 'Upgrade Package', tab: 'b-upgrade', icon: Building2, color: 'bg-emerald-700 text-white' },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={item.tab || idx}
              onClick={() => {
                if (item.action) item.action();
                else if (item.tab) onNavigateTab(item.tab);
              }}
              className={`p-4 rounded-2xl ${item.color} font-bold text-xs flex flex-col items-center justify-center gap-2 shadow hover:shadow-lg transition-all active:scale-95 cursor-pointer`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Guest Evaluation QR Code Callout Banner */}
      <div className="bg-gradient-to-r from-amber-50 via-stone-50 to-amber-100 p-5 rounded-3xl border border-amber-300 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500 text-stone-950 rounded-2xl shadow-xs shrink-0">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-extrabold text-stone-950 text-sm">
              Instant Guest & Tour Guide Feedback System
            </h4>
            <p className="text-xs text-stone-600 font-medium">
              Every guest scan opens a unified 1–10 evaluation form with your camp's tour guides preloaded. No login required.
            </p>
          </div>
        </div>

        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setIsEvaluationFormOpen(true)}
            className="py-2.5 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs transition-all cursor-pointer"
          >
            Test Form
          </button>
          <button
            onClick={() => setIsQRModalOpen(true)}
            className="py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs shadow transition-all cursor-pointer"
          >
            Display QR Code
          </button>
        </div>
      </div>

      {/* Recent Incoming Bookings Table */}

      <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-stone-900 text-base">Incoming Tourist Reservations</h3>
          <button
            onClick={() => onNavigateTab('b-bookings')}
            className="text-xs font-bold text-amber-700 hover:text-amber-800"
          >
            View All →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-stone-700">
            <thead className="bg-stone-50 text-stone-500 uppercase font-semibold text-[10px]">
              <tr>
                <th className="p-3 rounded-l-xl">Booking ID</th>
                <th className="p-3">Tourist</th>
                <th className="p-3">Service</th>
                <th className="p-3">Date</th>
                <th className="p-3">Guests</th>
                <th className="p-3">Amount</th>
                <th className="p-3 rounded-r-xl">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {safeBookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-stone-400 text-xs">
                    No reservations received yet. Incoming tourist bookings will appear here in real time.
                  </td>
                </tr>
              ) : (
                safeBookings.slice(0, 5).map((b) => (
                  <tr key={b.id} className="hover:bg-stone-50/80">
                    <td className="p-3 font-mono font-bold">{b.id}</td>
                    <td className="p-3 font-bold text-stone-900">{b.touristName || 'Guest'}</td>
                    <td className="p-3">{b.serviceName || 'Safari Experience'}</td>
                    <td className="p-3">{b.bookingDate || '2026-08-20'}</td>
                    <td className="p-3">{b.guestsCount || 1} guests</td>
                    <td className="p-3 font-bold">
                      BWP {(Number(b.totalAmountBWP) || 0).toLocaleString()}
                    </td>
                    <td className="p-3">
                      <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                        {b.status || 'Confirmed'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Code Modal */}
      {isQRModalOpen && (
        <BusinessQRCodeModal
          business={defaultBusiness}
          onClose={() => setIsQRModalOpen(false)}
          onOpenEvaluationForm={() => setIsEvaluationFormOpen(true)}
        />
      )}

      {/* Unified Evaluation Form (Interactive Modal Test) */}
      {isEvaluationFormOpen && (
        <GuestEvaluationForm
          business={defaultBusiness}
          onClose={() => setIsEvaluationFormOpen(false)}
        />
      )}
    </div>
  );
};

