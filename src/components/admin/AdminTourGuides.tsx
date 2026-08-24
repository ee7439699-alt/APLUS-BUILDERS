import React, { useState } from 'react';
import {
  Compass,
  Search,
  Filter,
  Star,
  CheckCircle2,
  XCircle,
  Building2,
  Award,
  Eye,
  BadgeCheck,
  Phone,
  Mail,
  X,
} from 'lucide-react';
import { TourGuide, BusinessListing } from '../../types';
import { logAuditEvent } from '../../services/adminService';

interface AdminTourGuidesProps {
  guides?: any[];
  businesses?: BusinessListing[];
  onRefresh?: (retryAttempt?: number) => Promise<void>;
}

export const AdminTourGuides: React.FC<AdminTourGuidesProps> = ({ businesses = [] }) => {
  // Aggregate all tour guides from all businesses
  const initialGuides: (TourGuide & { businessName: string; businessId: string; verifiedBadge?: boolean })[] = [
    {
      id: 'guide-01',
      name: 'Kefentse "KG" Tau',
      businessName: 'Chobe Bush Camp & Lodges',
      businessId: 'biz-002',
      roleTitle: 'Head Safari Guide & Master Mokoro Poler',
      btoLicenseNumber: 'BTO-GD-2024-8841',
      yearsExperience: 14,
      specialties: ['Big Cats Tracking', 'Chobe River Navigation', 'Birding Photography'],
      languages: ['English', 'Setswana', 'German'],
      rating: 4.9,
      reviewCount: 48,
      verifiedBadge: true,
      bio: 'Lifelong resident of the Chobe enclave with over a decade of walking safaris and wildlife behavioral tracking experience.',
    },
    {
      id: 'guide-02',
      name: 'Onalenna Motswasele',
      businessName: 'Okavango Wilderness Eco-Camp',
      businessId: 'biz-001',
      roleTitle: 'Senior Field Naturalist',
      btoLicenseNumber: 'BTO-GD-2023-5512',
      yearsExperience: 9,
      specialties: ['Delta Eco-systems', 'Nocturnal Safari Walks', 'Botanical Medicine'],
      languages: ['English', 'Setswana', 'French'],
      rating: 4.8,
      reviewCount: 34,
      verifiedBadge: true,
      bio: 'University of Botswana environmental science graduate with deep indigenous botanical and predator tracking mastery.',
    },
    {
      id: 'guide-03',
      name: 'Mompati Sithole',
      businessName: 'Moremi Bush Villa',
      businessId: 'biz-003',
      roleTitle: 'Certified Walking Safari Master',
      btoLicenseNumber: 'BTO-GD-2025-1029',
      yearsExperience: 11,
      specialties: ['Walking Safaris', 'Elephant Dynamics', 'Star Navigation'],
      languages: ['English', 'Setswana', 'Afrikaans'],
      rating: 4.9,
      reviewCount: 29,
      verifiedBadge: true,
      bio: 'Specialist in low-impact walking safaris across the Moremi Game Reserve predator corridors.',
    },
  ];

  const [guides, setGuides] = useState(initialGuides);
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectGuide, setInspectGuide] = useState<any | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const filteredGuides = guides.filter((g) => {
    const matchesSearch =
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.btoLicenseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.specialties.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSearch;
  });

  const handleToggleVerified = (guideId: string) => {
    setGuides((prev) =>
      prev.map((g) => {
        if (g.id === guideId) {
          const nextVal = !g.verifiedBadge;
          logAuditEvent({
            actorName: 'Tourism Administrator',
            actorEmail: 'tourism@tourbots.co.bw',
            actorRole: 'Tourism Administrator',
            actionType: 'UPDATE_GUIDE',
            targetEntity: 'TourGuide',
            targetId: guideId,
            details: `Toggled BTO Master Guide Certification badge to ${nextVal ? 'VERIFIED' : 'UNVERIFIED'} for ${g.name}.`,
            status: 'Success',
          });
          return { ...g, verifiedBadge: nextVal };
        }
        return g;
      })
    );
    setToastMessage('Guide BTO credential status updated.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              Module 11
            </span>
            <span className="text-xs text-stone-500 font-semibold">• Certified Naturalist Registry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Botswana Certified Tour Guides Master Registry
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            BTO license validation, guest safari evaluations, safety records, and field naturalist credentials.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-stone-900 text-white py-2.5 px-4 rounded-2xl">
          <Award className="w-5 h-5 text-amber-400" />
          <div>
            <p className="text-[10px] uppercase font-bold text-amber-400">Total Certified Guides</p>
            <p className="text-lg font-black">{guides.length} Registered</p>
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
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search guides by name, BTO license number, lodge, or specialty (e.g. Big Cats, Birding)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Guides Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredGuides.map((g) => (
          <div
            key={g.id}
            className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs hover:border-amber-400 transition-all flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-stone-900 text-base flex items-center gap-1.5">
                    {g.name}
                    {g.verifiedBadge && <BadgeCheck className="w-4 h-4 text-emerald-600" />}
                  </h3>
                  <p className="text-xs text-stone-500">{g.roleTitle}</p>
                  <p className="text-[11px] text-amber-700 font-semibold mt-0.5">{g.businessName}</p>
                </div>
                <div className="flex items-center gap-1 bg-amber-50 text-amber-800 font-black text-xs px-2 py-0.5 rounded-full border border-amber-200">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  {g.rating}
                </div>
              </div>

              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-100 my-3 text-xs space-y-1 text-stone-600">
                <p><strong>BTO License:</strong> <span className="font-mono text-stone-800 font-bold">{g.btoLicenseNumber}</span></p>
                <p><strong>Field Experience:</strong> {g.yearsExperience} Years</p>
                <p><strong>Languages:</strong> {g.languages.join(', ')}</p>
              </div>

              <div className="flex flex-wrap gap-1">
                {g.specialties.map((s, idx) => (
                  <span key={idx} className="text-[10px] bg-stone-100 text-stone-700 font-semibold px-2 py-0.5 rounded-md">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
              <button
                onClick={() => handleToggleVerified(g.id)}
                className={`text-xs font-bold py-1.5 px-3 rounded-xl border transition-colors ${
                  g.verifiedBadge
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-stone-50 text-stone-500 border-stone-200 hover:bg-stone-100'
                }`}
              >
                {g.verifiedBadge ? 'Verified BTO Master' : 'Unverified'}
              </button>

              <button
                onClick={() => setInspectGuide(g)}
                className="py-1.5 px-3 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" /> Dossier
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Guide Details Modal */}
      {inspectGuide && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-stone-900 text-lg">Guide Accreditation Dossier</h3>
              </div>
              <button
                onClick={() => setInspectGuide(null)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-stone-700">
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-1">
                <h2 className="text-base font-bold text-stone-900 flex items-center gap-1.5">
                  {inspectGuide.name}
                  {inspectGuide.verifiedBadge && <BadgeCheck className="w-4 h-4 text-emerald-600" />}
                </h2>
                <p className="text-stone-500">{inspectGuide.roleTitle} • {inspectGuide.businessName}</p>
                <p className="text-emerald-700 font-mono font-bold">BTO License: {inspectGuide.btoLicenseNumber}</p>
              </div>

              <div>
                <p className="font-bold text-stone-800">Professional Bio & Field Background:</p>
                <p className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 text-stone-600 mt-1 leading-relaxed">
                  {inspectGuide.bio}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-stone-50 rounded-xl border border-stone-200">
                <div>
                  <p className="text-[10px] text-stone-400 uppercase font-bold">Guest Rating</p>
                  <p className="font-bold text-stone-900 text-sm">{inspectGuide.rating} / 5.0 ({inspectGuide.reviewCount} reviews)</p>
                </div>
                <div>
                  <p className="text-[10px] text-stone-400 uppercase font-bold">Field Service</p>
                  <p className="font-bold text-stone-900 text-sm">{inspectGuide.yearsExperience} Years</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                onClick={() => setInspectGuide(null)}
                className="py-2 px-4 bg-stone-900 text-white font-bold text-xs rounded-xl"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
