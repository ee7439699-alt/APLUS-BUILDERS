import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  Eye,
  Ban,
  RotateCcw,
  Calendar,
  DollarSign,
  Star,
  Phone,
  Mail,
  Globe,
  Shield,
  Clock,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { TouristUser, Booking, Review } from '../../types';
import { getAdminTourists, updateTouristStatus, logAuditEvent } from '../../services/adminService';

interface AdminTouristManagementProps {
  bookings?: Booking[];
  reviews?: Review[];
  onNavigateTab?: (tab: any) => void;
}

export const AdminTouristManagement: React.FC<AdminTouristManagementProps> = ({
  bookings = [],
  reviews = [],
  onNavigateTab,
}) => {
  const [tourists, setTourists] = useState<TouristUser[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [inspectTourist, setInspectTourist] = useState<TouristUser | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    getAdminTourists().then(setTourists);
  }, []);

  const handleStatusChange = async (touristId: string, status: 'Active' | 'Suspended' | 'Banned') => {
    const updated = await updateTouristStatus(touristId, status);
    setTourists(updated);
    if (inspectTourist && (inspectTourist.id === touristId || inspectTourist.uid === touristId)) {
      setInspectTourist({ ...inspectTourist, status });
    }
    setToastMessage(`Tourist account status updated to ${status}.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const countries = Array.from(new Set(tourists.map((t) => t.country)));

  const filteredTourists = tourists.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.country.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCountry = selectedCountry === 'all' || t.country === selectedCountry;
    const matchesTier = selectedTier === 'all' || t.loyaltyTier === selectedTier;
    const matchesStatus = selectedStatus === 'all' || t.status === selectedStatus;

    return matchesSearch && matchesCountry && matchesTier && matchesStatus;
  });

  const getTouristBookings = (tourist: TouristUser) => {
    return bookings.filter(
      (b) => b.touristEmail === tourist.email || b.touristUid === tourist.uid || b.touristName.toLowerCase().includes(tourist.name.toLowerCase())
    );
  };

  const getTouristReviews = (tourist: TouristUser) => {
    return reviews.filter(
      (r) => r.touristUid === tourist.uid || r.touristName.toLowerCase().includes(tourist.name.toLowerCase())
    );
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              Module 03
            </span>
            <span className="text-xs text-stone-500 font-semibold">• Guest Directory & Security</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Tourist User Management
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Registered international and domestic tourists, loyalty profiles, safari histories, and emergency contacts.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-stone-600 bg-stone-50 py-2 px-3 rounded-2xl border border-stone-200">
          <div>
            <span className="font-bold text-stone-900">{tourists.length}</span> Total Tourists
          </div>
          <div className="w-px h-4 bg-stone-300" />
          <div>
            <span className="font-bold text-emerald-700">{tourists.filter((t) => t.status === 'Active').length}</span> Active
          </div>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by tourist name, email, or country..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
          >
            <option value="all">All Countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={selectedTier}
            onChange={(e) => setSelectedTier(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
          >
            <option value="all">All Loyalty Tiers</option>
            <option value="Diamond">Diamond VIP</option>
            <option value="Gold">Gold</option>
            <option value="Silver">Silver</option>
            <option value="Bronze">Bronze</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
            <option value="Banned">Banned</option>
          </select>
        </div>
      </div>

      {/* Tourists Table */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-stone-700">
            <thead className="bg-stone-50 text-stone-500 font-bold border-b border-stone-200 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Tourist Profile</th>
                <th className="py-3 px-4">Country & Currency</th>
                <th className="py-3 px-4">Loyalty Tier</th>
                <th className="py-3 px-4">Safari Bookings</th>
                <th className="py-3 px-4">Total Spent</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredTourists.map((t) => (
                <tr key={t.id} className="hover:bg-stone-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 font-black flex items-center justify-center text-xs shrink-0">
                        {t.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <p className="font-bold text-stone-900 text-sm">{t.name}</p>
                        <p className="text-[11px] text-stone-400">{t.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-stone-800 flex items-center gap-1">
                      <Globe className="w-3 h-3 text-stone-400" />
                      {t.country}
                    </span>
                    <p className="text-[10px] text-stone-400">Pref: {t.preferredCurrency}</p>
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        t.loyaltyTier === 'Diamond'
                          ? 'bg-purple-100 text-purple-800 border border-purple-300'
                          : t.loyaltyTier === 'Gold'
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : t.loyaltyTier === 'Silver'
                          ? 'bg-stone-200 text-stone-800'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {t.loyaltyTier || 'Standard'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="font-bold text-stone-900">{t.totalBookings}</span> bookings
                  </td>

                  <td className="py-3.5 px-4 font-bold text-emerald-700">
                    P{t.totalSpentBWP.toLocaleString()}
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        t.status === 'Active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : t.status === 'Suspended'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {t.status}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setInspectTourist(t)}
                        className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                        title="View Full Tourist Dossier"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {t.status === 'Active' ? (
                        <button
                          onClick={() => handleStatusChange(t.id, 'Suspended')}
                          className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700"
                          title="Suspend Account"
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleStatusChange(t.id, 'Active')}
                          className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                          title="Reactivate Account"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tourist Dossier Inspection Modal */}
      {inspectTourist && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-stone-900 text-lg">Tourist Profile & Safari History</h3>
              </div>
              <button
                onClick={() => setInspectTourist(null)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-stone-700">
              {/* Profile Card Header */}
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-600 text-white font-black text-sm flex items-center justify-center">
                    {inspectTourist.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-stone-900">{inspectTourist.name}</h2>
                    <p className="text-stone-500">{inspectTourist.email} • {inspectTourist.phone || 'Phone on file'}</p>
                    <span className="text-[10px] font-bold text-purple-700">{inspectTourist.loyaltyTier} Tier Member</span>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-[10px] text-stone-400 uppercase font-bold">Total Platform Spend</p>
                  <p className="text-lg font-black text-emerald-700">P{inspectTourist.totalSpentBWP.toLocaleString()}</p>
                </div>
              </div>

              {inspectTourist.emergencyContact && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-950">
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                    Emergency Contact On File
                  </p>
                  <p className="mt-0.5">{inspectTourist.emergencyContact}</p>
                </div>
              )}

              {/* Bookings Section */}
              <div>
                <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider mb-2">
                  Safari Bookings ({getTouristBookings(inspectTourist).length})
                </h4>
                <div className="space-y-2">
                  {getTouristBookings(inspectTourist).map((b) => (
                    <div
                      key={b.id}
                      className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-stone-900">{b.serviceName || b.businessName}</p>
                        <p className="text-[11px] text-stone-500">
                          {b.bookingDate} • {b.guestsCount} Guests • Ref: {b.id}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-stone-900">P{b.totalAmountBWP.toLocaleString()}</span>
                        <span className="block text-[10px] font-extrabold text-emerald-700">{b.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Account Controls */}
              <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleStatusChange(inspectTourist.id, 'Active')}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold ${
                      inspectTourist.status === 'Active' ? 'bg-emerald-600 text-white' : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    Active
                  </button>
                  <button
                    onClick={() => handleStatusChange(inspectTourist.id, 'Suspended')}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold ${
                      inspectTourist.status === 'Suspended' ? 'bg-amber-600 text-white' : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    Suspended
                  </button>
                  <button
                    onClick={() => handleStatusChange(inspectTourist.id, 'Banned')}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold ${
                      inspectTourist.status === 'Banned' ? 'bg-rose-600 text-white' : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    Banned
                  </button>
                </div>

                <button
                  onClick={() => setInspectTourist(null)}
                  className="py-2 px-4 bg-stone-900 text-white font-bold text-xs rounded-xl"
                >
                  Close Dossier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
