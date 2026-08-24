import React, { useState } from 'react';
import {
  Star,
  Search,
  Building2,
  Users,
  Award,
  Eye,
  CheckCircle2,
  X,
  MessageSquare,
  Compass,
} from 'lucide-react';
import { GuestEvaluation, BusinessListing } from '../../types';

interface AdminGuestExperienceProps {
  guestEvaluations?: GuestEvaluation[];
  reviews?: any[];
  businesses?: BusinessListing[];
  onRefresh?: (retryAttempt?: number) => Promise<void>;
}

export const AdminGuestExperience: React.FC<AdminGuestExperienceProps> = ({
  guestEvaluations = [],
  reviews = [],
  businesses = [],
  onRefresh,
}) => {
  const [selectedBusiness, setSelectedBusiness] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectEvaluation, setInspectEvaluation] = useState<GuestEvaluation | null>(null);

  const filteredEvaluations = guestEvaluations.filter((ev) => {
    const matchesSearch =
      ev.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ev.guestName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.whatWeDidWell.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ev.tourGuideName || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesBiz = selectedBusiness === 'all' || ev.businessId === selectedBusiness;
    return matchesSearch && matchesBiz;
  });

  // Calculate platform averages
  const totalEvals = guestEvaluations.length || 1;
  const avgCamp = (guestEvaluations.reduce((sum, e) => sum + e.overallCampExperienceRating, 0) / totalEvals).toFixed(1);
  const avgTeam = (guestEvaluations.reduce((sum, e) => sum + e.teamServiceRating, 0) / totalEvals).toFixed(1);
  const avgFood = (guestEvaluations.reduce((sum, e) => sum + e.foodQualityRating, 0) / totalEvals).toFixed(1);
  const avgGuide = (guestEvaluations.reduce((sum, e) => sum + (e.guideKnowledgeRating || e.guideKnowledgePassionRating || 8), 0) / totalEvals).toFixed(1);

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 fill-amber-600 text-amber-600" />
              Module 08
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Governance & Hospitality</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-2">
            Guest Experience & Feedback
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Cross-concession guest reviews, guide ratings, hospitality scores, and verified guest feedback.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">Avg Camp Rating</span>
          <p className="text-2xl font-black text-amber-600 mt-1">{avgCamp} / 10</p>
          <span className="text-[11px] text-stone-500 mt-1 block">Across all Botswana safari camps</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">Avg Team Service</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">{avgTeam} / 10</p>
          <span className="text-[11px] text-stone-500 mt-1 block">Hospitality & staff warmth</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">Dining & Cuisine</span>
          <p className="text-2xl font-black text-blue-700 mt-1">{avgFood} / 10</p>
          <span className="text-[11px] text-stone-500 mt-1 block">Bush cuisine & culinary reviews</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">Safari Guide Rating</span>
          <p className="text-2xl font-black text-purple-700 mt-1">{avgGuide} / 10</p>
          <span className="text-[11px] text-stone-500 mt-1 block">Bushcraft & wildlife knowledge</span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search reviews by guest, guide name, comments or lodge..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedBusiness}
            onChange={(e) => setSelectedBusiness(e.target.value)}
            className="p-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-xs font-semibold text-stone-700 focus:ring-2 focus:ring-amber-500"
          >
            <option value="all">All Concessions & Lodges</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.businessName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredEvaluations.map((ev) => (
          <div
            key={ev.id}
            className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs hover:border-amber-400 transition-all flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-stone-900 text-base">{ev.guestName || 'Anonymous Guest'}</h3>
                  <p className="text-xs text-stone-500">{ev.businessName} {ev.guestCountry ? `• ${ev.guestCountry}` : ''}</p>
                </div>
                <div className="flex items-center gap-1 bg-amber-50 text-amber-800 font-black text-xs px-2.5 py-1 rounded-full border border-amber-200">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  {ev.overallCampExperienceRating}/10
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 my-3 p-3 bg-stone-50 rounded-2xl border border-stone-100 text-[10px] text-center">
                <div>
                  <span className="text-stone-400 block">Team</span>
                  <span className="font-bold text-stone-800">{ev.teamServiceRating}/10</span>
                </div>
                <div>
                  <span className="text-stone-400 block">Dining</span>
                  <span className="font-bold text-stone-800">{ev.foodQualityRating}/10</span>
                </div>
                <div>
                  <span className="text-stone-400 block">Guide</span>
                  <span className="font-bold text-stone-800">{ev.guideKnowledgeRating || ev.guideKnowledgePassionRating || 9}/10</span>
                </div>
              </div>

              {ev.whatWeDidWell && (
                <p className="text-xs text-stone-600 italic bg-amber-50/40 p-3 rounded-xl border border-amber-100 line-clamp-3">
                  "{ev.whatWeDidWell}"
                </p>
              )}

              {ev.tourGuideName && (
                <p className="text-[11px] text-stone-500 mt-2">
                  <strong>Assigned Safari Guide:</strong> {ev.tourGuideName}
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
              <span className="text-[10px] text-stone-400">{new Date(ev.submittedAt).toLocaleDateString()}</span>
              <button
                onClick={() => setInspectEvaluation(ev)}
                className="py-1.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" /> Full Audit
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Inspect Evaluation Modal */}
      {inspectEvaluation && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-stone-900 text-lg">Guest Audit Dossier</h3>
              </div>
              <button
                onClick={() => setInspectEvaluation(null)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-stone-700">
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                <p className="text-base font-bold text-stone-900">{inspectEvaluation.guestName || 'Anonymous Guest'}</p>
                <p className="text-stone-500">Concession: {inspectEvaluation.businessName} {inspectEvaluation.guestCountry ? `• Country: ${inspectEvaluation.guestCountry}` : ''}</p>
                <p className="text-stone-500">Guide: {inspectEvaluation.tourGuideName || 'Private Safari Guide'}</p>
                {inspectEvaluation.marketingSource && (
                  <p className="text-stone-500">Referral Source: {inspectEvaluation.marketingSource}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 bg-amber-50/50 rounded-2xl border border-amber-200 text-xs">
                <div>
                  <span className="text-stone-500">Camp Experience:</span>
                  <span className="font-bold text-stone-900 ml-2">{inspectEvaluation.overallCampExperienceRating}/10</span>
                </div>
                <div>
                  <span className="text-stone-500">Team & Staff:</span>
                  <span className="font-bold text-stone-900 ml-2">{inspectEvaluation.teamServiceRating}/10</span>
                </div>
                <div>
                  <span className="text-stone-500">Dining & Cuisine:</span>
                  <span className="font-bold text-stone-900 ml-2">{inspectEvaluation.foodQualityRating}/10</span>
                </div>
                <div>
                  <span className="text-stone-500">Guide Knowledge:</span>
                  <span className="font-bold text-stone-900 ml-2">{inspectEvaluation.guideKnowledgeRating || inspectEvaluation.guideKnowledgePassionRating || 9}/10</span>
                </div>
              </div>

              {inspectEvaluation.whatWeDidWell && (
                <div>
                  <p className="font-bold text-stone-800">What We Did Well:</p>
                  <p className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-stone-600 mt-1">
                    {inspectEvaluation.whatWeDidWell}
                  </p>
                </div>
              )}

              {inspectEvaluation.whatWeCouldDoBetter && (
                <div>
                  <p className="font-bold text-stone-800">Areas for Improvement:</p>
                  <p className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-stone-600 mt-1">
                    {inspectEvaluation.whatWeCouldDoBetter}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                onClick={() => setInspectEvaluation(null)}
                className="py-2 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
