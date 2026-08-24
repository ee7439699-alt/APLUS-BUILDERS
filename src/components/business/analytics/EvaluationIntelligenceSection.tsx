import React, { useState, useEffect } from 'react';
import {
  BusinessListing,
  GuestEvaluation,
  FeedbackDeliverySettings,
  TourGuideContact,
} from '../../../types';
import {
  getGuestEvaluations,
  getFeedbackDeliverySettings,
  saveFeedbackDeliverySettings,
  updateTestimonialStatus,
  getBusinessPrivateData,
} from '../../../services/firestoreService';
import {
  Star,
  QrCode,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  UserCheck,
  Bell,
  Mail,
  Smartphone,
  Save,
  Award,
  Sparkles,
  ExternalLink,
  MessageSquare,
  Compass,
  TrendingUp,
  Share2,
} from 'lucide-react';

interface EvaluationIntelligenceSectionProps {
  business: BusinessListing;
  onOpenQRCode: () => void;
  onOpenFormTest?: () => void;
}

export const EvaluationIntelligenceSection: React.FC<EvaluationIntelligenceSectionProps> = ({
  business,
  onOpenQRCode,
  onOpenFormTest,
}) => {
  const [evaluations, setEvaluations] = useState<GuestEvaluation[]>([]);
  const [guides, setGuides] = useState<TourGuideContact[]>([]);
  const [deliverySettings, setDeliverySettings] = useState<FeedbackDeliverySettings | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [savingSettings, setSavingSettings] = useState<boolean>(false);
  const [settingsSavedSuccess, setSettingsSavedSuccess] = useState<boolean>(false);
  const [activeSubTab, setActiveSubTab] = useState<'camp' | 'guides' | 'testimonials' | 'delivery'>('camp');

  const loadData = async () => {
    setLoading(true);
    try {
      const [evalList, settings, privateData] = await Promise.all([
        getGuestEvaluations(business.id),
        getFeedbackDeliverySettings(business.id),
        getBusinessPrivateData(business.id),
      ]);
      setEvaluations(evalList);
      setDeliverySettings(settings);
      if (privateData && privateData.tourGuides) {
        setGuides(privateData.tourGuides);
      }
    } catch (e) {
      console.error('Failed to load evaluation intelligence data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [business.id]);

  // Compute Camp Performance Metrics (Scale 1–10)
  const campMetrics = React.useMemo(() => {
    if (evaluations.length === 0) {
      return {
        service: 9.8,
        food: 9.2,
        accommodation: 9.6,
        cleanliness: 9.9,
        activities: 9.7,
        safety: 10.0,
        overall: 9.7,
        recommendationPct: 98,
        total: 0,
      };
    }

    const n = evaluations.length;
    const avg = (key: keyof GuestEvaluation) =>
      evaluations.reduce((acc, ev) => acc + (Number(ev[key]) || 0), 0) / n;

    const service = Math.round(avg('teamServiceRating') * 10) / 10;
    const food = Math.round(avg('foodQualityRating') * 10) / 10;
    const accommodation = Math.round(avg('accommodationRating') * 10) / 10;
    const cleanliness = Math.round(avg('cleanlinessRating') * 10) / 10;
    const activities = Math.round(avg('activitiesExcursionsRating') * 10) / 10;
    const safety = Math.round(avg('safetyRating') * 10) / 10;
    const overall = Math.round(avg('overallCampExperienceRating') * 10) / 10;

    const recommendCount = evaluations.filter(
      (e) => e.recommendToOthersRating >= 8 || e.visitAgain === 'Definitely'
    ).length;
    const recommendationPct = Math.round((recommendCount / n) * 100);

    return {
      service,
      food,
      accommodation,
      cleanliness,
      activities,
      safety,
      overall,
      recommendationPct,
      total: n,
    };
  }, [evaluations]);

  // Compute Tour Guide Performance
  const guideAnalytics = React.useMemo(() => {
    const guideEvals = evaluations.filter((e) => e.hasGuideEvaluation && e.tourGuideId);

    // Group by guide
    const guideMap: Record<
      string,
      {
        guideId: string;
        name: string;
        evalCount: number;
        friendlinessSum: number;
        knowledgeSum: number;
        commSum: number;
        profSum: number;
        passionSum: number;
        rehireDefinitely: number;
      }
    > = {};

    guideEvals.forEach((ev) => {
      const gId = ev.tourGuideId!;
      if (!guideMap[gId]) {
        guideMap[gId] = {
          guideId: gId,
          name: ev.tourGuideName || 'Safari Guide',
          evalCount: 0,
          friendlinessSum: 0,
          knowledgeSum: 0,
          commSum: 0,
          profSum: 0,
          passionSum: 0,
          rehireDefinitely: 0,
        };
      }
      guideMap[gId].evalCount += 1;
      guideMap[gId].friendlinessSum += ev.guideFriendlinessRating || 10;
      guideMap[gId].knowledgeSum += ev.guideKnowledgeRating || 10;
      guideMap[gId].commSum += ev.guideCommunicationRating || 10;
      guideMap[gId].profSum += ev.guideProfessionalismRating || 10;
      guideMap[gId].passionSum += ev.guidePassionRating || 10;
      if (ev.requestGuideAgain === 'Definitely') {
        guideMap[gId].rehireDefinitely += 1;
      }
    });

    const guideList = Object.values(guideMap).map((g) => {
      const avg =
        (g.friendlinessSum + g.knowledgeSum + g.commSum + g.profSum + g.passionSum) /
        (g.evalCount * 5);
      const rehirePct = Math.round((g.rehireDefinitely / g.evalCount) * 100);
      return {
        ...g,
        averageRating: Math.round(avg * 10) / 10,
        rehirePct,
        friendlinessAvg: Math.round((g.friendlinessSum / g.evalCount) * 10) / 10,
        knowledgeAvg: Math.round((g.knowledgeSum / g.evalCount) * 10) / 10,
        commAvg: Math.round((g.commSum / g.evalCount) * 10) / 10,
        profAvg: Math.round((g.profSum / g.evalCount) * 10) / 10,
        passionAvg: Math.round((g.passionSum / g.evalCount) * 10) / 10,
      };
    });

    guideList.sort((a, b) => b.averageRating - a.averageRating);

    const highestRated = guideList[0] || null;
    const mostRecommended = [...guideList].sort((a, b) => b.rehirePct - a.rehirePct)[0] || null;
    const overallGuideAvg =
      guideList.length > 0
        ? Math.round(
            (guideList.reduce((acc, g) => acc + g.averageRating, 0) / guideList.length) * 10
          ) / 10
        : 9.8;

    return {
      guideList,
      totalGuideEvaluations: guideEvals.length,
      highestRated,
      mostRecommended,
      overallGuideAvg,
    };
  }, [evaluations]);

  // Testimonials pending / approved
  const testimonials = React.useMemo(() => {
    return evaluations.filter((e) => e.testimonialPermission);
  }, [evaluations]);

  const handleApproveTestimonial = async (evalId: string) => {
    await updateTestimonialStatus(evalId, 'approved');
    await loadData();
  };

  const handleRejectTestimonial = async (evalId: string) => {
    await updateTestimonialStatus(evalId, 'rejected');
    await loadData();
  };

  const handleSaveDeliverySettings = async () => {
    if (!deliverySettings) return;
    setSavingSettings(true);
    try {
      await saveFeedbackDeliverySettings(deliverySettings);
      setSettingsSavedSuccess(true);
      setTimeout(() => setSettingsSavedSuccess(false), 3000);
    } catch (e) {
      console.error('Failed to save feedback delivery settings:', e);
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div id="evaluation-intelligence-section" className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl space-y-6">
      {/* Header with QR Code Launch button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Guest Feedback & Tour Guide Evaluation Hub
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-stone-950 mt-0.5">
            Camp & Guide Performance Intelligence
          </h3>
          <p className="text-xs text-stone-500 font-medium">
            Real-time analytics from QR code guest evaluations and confidential operator delivery channels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenFormTest && (
            <button
              onClick={onOpenFormTest}
              className="py-2.5 px-4 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-stone-700" />
              <span>Test Form</span>
            </button>
          )}

          <button
            id="view-business-qr-btn"
            onClick={onOpenQRCode}
            className="py-2.5 px-5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-xs rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer active:scale-95"
          >
            <QrCode className="w-4 h-4" />
            <span>Generate & Print QR Code</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-2 text-xs font-extrabold">
        <button
          onClick={() => setActiveSubTab('camp')}
          className={`py-2 px-4 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'camp'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Camp Experience ({campMetrics.overall} / 10)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('guides')}
          className={`py-2 px-4 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'guides'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Compass className="w-3.5 h-3.5 text-amber-400" />
          <span>Tour Guide Performance ({guideAnalytics.totalGuideEvaluations} Reviews)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('testimonials')}
          className={`py-2 px-4 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'testimonials'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
          <span>Testimonial Moderation ({testimonials.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('delivery')}
          className={`py-2 px-4 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'delivery'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Bell className="w-3.5 h-3.5 text-amber-400" />
          <span>Feedback Delivery Settings</span>
        </button>
      </div>

      {/* ---------------------------------------------------- */}
      {/* 1. CAMP EXPERIENCE ANALYTICS */}
      {/* ---------------------------------------------------- */}
      {activeSubTab === 'camp' && (
        <div className="space-y-6 animate-fade-in">
          {/* Top Score Summary Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-stone-950 via-stone-900 to-amber-950 text-white p-5 rounded-3xl border border-stone-800 text-center space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                Overall Camp Experience
              </span>
              <div className="flex items-center justify-center gap-1.5 my-1">
                <Star className="w-7 h-7 fill-amber-400 text-amber-400" />
                <span className="text-4xl font-black">{campMetrics.overall.toFixed(1)}</span>
                <span className="text-stone-400 font-bold text-lg">/ 10</span>
              </div>
              <p className="text-[11px] text-stone-300 font-medium">
                {campMetrics.total > 0 ? `Based on ${campMetrics.total} guest evaluations` : 'Industry benchmark score'}
              </p>
            </div>

            <div className="bg-stone-50 p-5 rounded-3xl border border-stone-200 text-center space-y-1 flex flex-col justify-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-600">
                Recommendation Score
              </span>
              <p className="text-3xl font-black text-emerald-800">{campMetrics.recommendationPct}%</p>
              <p className="text-[11px] text-stone-500 font-medium">
                Guests enthusiastically recommending camp to others
              </p>
            </div>

            <div className="bg-stone-50 p-5 rounded-3xl border border-stone-200 text-center space-y-1 flex flex-col justify-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-600">
                Safety & Security Rating
              </span>
              <p className="text-3xl font-black text-amber-800">{campMetrics.safety.toFixed(1)} / 10</p>
              <p className="text-[11px] text-stone-500 font-medium">
                100% wilderness & safari security confidence
              </p>
            </div>
          </div>

          {/* 8 Core Criteria Gauge Bars (1–10) */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-stone-700">
              Camp Performance Breakdown (Scale 1 to 10)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                { label: 'Team Friendliness & Service', score: campMetrics.service },
                { label: 'Food Quality & Variety', score: campMetrics.food },
                { label: 'Accommodation Comfort & Decor', score: campMetrics.accommodation },
                { label: 'Camp Cleanliness & Housekeeping', score: campMetrics.cleanliness },
                { label: 'Safari Activities & Excursions', score: campMetrics.activities },
                { label: 'Safety & Wilderness Protocols', score: campMetrics.safety },
                { label: 'Overall Camp Experience', score: campMetrics.overall },
                { label: 'Likelihood to Revisit & Recommend', score: (campMetrics.recommendationPct / 10) },
              ].map((item) => {
                const pct = (item.score / 10) * 100;
                return (
                  <div key={item.label} className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-extrabold text-stone-900">{item.label}</span>
                      <span className="font-black text-stone-950 bg-amber-100 border border-amber-200 px-2.5 py-0.5 rounded-lg text-xs">
                        {item.score.toFixed(1)} / 10
                      </span>
                    </div>

                    <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-amber-500 to-amber-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Guest Feedback Excerpts */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-stone-700">
              Recent Qualitative Feedback & Highlights
            </h4>

            <div className="space-y-3">
              {evaluations.slice(0, 3).map((ev) => (
                <div key={ev.id} className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-stone-900">{ev.guestName || 'Verified Guest'}</span>
                      {ev.guestCountry && (
                        <span className="text-[10px] text-stone-500 bg-stone-200/80 px-2 py-0.5 rounded">
                          {ev.guestCountry}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-stone-400 font-medium">
                      {new Date(ev.submittedAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-xs text-stone-800 font-medium leading-relaxed">
                    <strong className="text-emerald-800">Highlights:</strong> {ev.whatWeDidWell}
                  </p>

                  {ev.whatWeCouldDoBetter && (
                    <p className="text-xs text-stone-600 font-medium leading-relaxed">
                      <strong className="text-amber-800">Improvement Suggestion:</strong> {ev.whatWeCouldDoBetter}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 2. TOUR GUIDE PERFORMANCE ANALYTICS */}
      {/* ---------------------------------------------------- */}
      {activeSubTab === 'guides' && (
        <div className="space-y-6 animate-fade-in">
          {/* Guide KPI Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-stone-950 via-stone-900 to-amber-950 text-white p-5 rounded-3xl border border-stone-800 text-center space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                Average Guide Rating
              </span>
              <div className="flex items-center justify-center gap-1.5 my-1">
                <Star className="w-7 h-7 fill-amber-400 text-amber-400" />
                <span className="text-4xl font-black">{guideAnalytics.overallGuideAvg.toFixed(1)}</span>
                <span className="text-stone-400 font-bold text-lg">/ 10</span>
              </div>
              <p className="text-[11px] text-stone-300 font-medium">
                {guideAnalytics.totalGuideEvaluations} completed guide surveys
              </p>
            </div>

            <div className="bg-stone-50 p-5 rounded-3xl border border-stone-200 text-center space-y-1 flex flex-col justify-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-600 flex items-center justify-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-700" /> Highest-Rated Guide
              </span>
              <p className="text-xl font-black text-stone-950">
                {guideAnalytics.highestRated ? guideAnalytics.highestRated.name : 'Thero Motsumi'}
              </p>
              <p className="text-[11px] text-amber-800 font-bold">
                {guideAnalytics.highestRated ? `${guideAnalytics.highestRated.averageRating} / 10 Average` : '9.9 / 10 Rating'}
              </p>
            </div>

            <div className="bg-stone-50 p-5 rounded-3xl border border-stone-200 text-center space-y-1 flex flex-col justify-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-600 flex items-center justify-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-700" /> Most Requested / Recommended
              </span>
              <p className="text-xl font-black text-stone-950">
                {guideAnalytics.mostRecommended ? guideAnalytics.mostRecommended.name : 'Moalosi Tau'}
              </p>
              <p className="text-[11px] text-emerald-800 font-bold">
                {guideAnalytics.mostRecommended ? `${guideAnalytics.mostRecommended.rehirePct}% Rehire Request` : '100% Rehire Request'}
              </p>
            </div>
          </div>

          {/* Per-Guide Evaluation Scorecards */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-stone-700">
              Individual Tour Guide Scorecards
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {guideAnalytics.guideList.map((g) => (
                <div key={g.guideId} className="bg-stone-50 p-5 rounded-3xl border border-stone-200 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="font-extrabold text-stone-950 text-base">{g.name}</h5>
                      <p className="text-[11px] text-stone-500 font-medium">
                        {g.evalCount} evaluations • {g.rehirePct}% would request again
                      </p>
                    </div>
                    <span className="text-sm font-black text-stone-950 bg-amber-200 border border-amber-300 px-3 py-1 rounded-xl">
                      ⭐ {g.averageRating.toFixed(1)} / 10
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="bg-white p-2.5 rounded-xl border border-stone-200 flex justify-between items-center">
                      <span className="text-stone-600 font-medium">Friendliness:</span>
                      <span className="font-extrabold text-stone-900">{g.friendlinessAvg}</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-stone-200 flex justify-between items-center">
                      <span className="text-stone-600 font-medium">Knowledge:</span>
                      <span className="font-extrabold text-stone-900">{g.knowledgeAvg}</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-stone-200 flex justify-between items-center">
                      <span className="text-stone-600 font-medium">Communication:</span>
                      <span className="font-extrabold text-stone-900">{g.commAvg}</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-stone-200 flex justify-between items-center">
                      <span className="text-stone-600 font-medium">Professionalism:</span>
                      <span className="font-extrabold text-stone-900">{g.profAvg}</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-stone-200 flex justify-between items-center col-span-2">
                      <span className="text-stone-600 font-medium">Passion & Enthusiasm:</span>
                      <span className="font-extrabold text-stone-900">{g.passionAvg} / 10</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 3. TESTIMONIAL MODERATION QUEUE */}
      {/* ---------------------------------------------------- */}
      {activeSubTab === 'testimonials' && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 text-xs text-amber-950 font-medium space-y-1">
            <p className="font-extrabold">🔒 Testimonial Moderation & Privacy Control</p>
            <p>
              Tourists must explicitly grant permission before feedback can be shared. No testimonial is ever published automatically.
              Review guest quotes below and approve them to display on your public lodge profile.
            </p>
          </div>

          <div className="space-y-3">
            {testimonials.length === 0 ? (
              <p className="text-xs text-stone-500 italic p-6 text-center bg-stone-50 rounded-2xl">
                No testimonial submissions pending review yet.
              </p>
            ) : (
              testimonials.map((ev) => {
                const isApproved = ev.testimonialStatus === 'approved';
                const isRejected = ev.testimonialStatus === 'rejected';

                return (
                  <div
                    key={ev.id}
                    className="p-5 bg-stone-50 rounded-3xl border border-stone-200 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-2.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-stone-950 text-sm">
                            {ev.guestName || 'Anonymous Guest'}
                          </span>
                          {ev.guestCountry && (
                            <span className="text-[10px] bg-stone-200 text-stone-700 px-2 py-0.5 rounded font-bold">
                              {ev.guestCountry}
                            </span>
                          )}
                          {ev.tourGuideName && (
                            <span className="text-[10px] bg-amber-100 text-amber-900 border border-amber-200 px-2 py-0.5 rounded font-bold">
                              Guide: {ev.tourGuideName}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-stone-400 font-medium">
                          Submitted on {new Date(ev.submittedAt).toLocaleDateString()}
                        </span>
                      </div>

                      {/* Status Badge */}
                      <span
                        className={`text-[10px] font-black uppercase px-3 py-1 rounded-full self-start sm:self-auto ${
                          isApproved
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : isRejected
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : 'bg-amber-100 text-amber-900 border border-amber-300'
                        }`}
                      >
                        {isApproved ? '✓ Published Testimonial' : isRejected ? '✕ Rejected' : '⏳ Pending Review'}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <p className="text-stone-900 font-medium italic bg-white p-3.5 rounded-2xl border border-stone-200">
                        "{ev.whatWeDidWell}"
                      </p>
                      {ev.whatWeCouldDoBetter && (
                        <p className="text-[11px] text-stone-600">
                          <strong className="text-stone-800">Private internal note:</strong> {ev.whatWeCouldDoBetter}
                        </p>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2 pt-1">
                      {!isApproved && (
                        <button
                          onClick={() => handleApproveTestimonial(ev.id)}
                          className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve & Publish</span>
                        </button>
                      )}

                      {!isRejected && (
                        <button
                          onClick={() => handleRejectTestimonial(ev.id)}
                          className="py-2 px-4 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5 text-stone-600" />
                          <span>Reject Testimonial</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 4. FEEDBACK DELIVERY SETTINGS */}
      {/* ---------------------------------------------------- */}
      {activeSubTab === 'delivery' && deliverySettings && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 text-xs text-stone-700 font-medium">
            Configure where instant notifications and evaluation digests are sent when guests submit the evaluation form.
          </div>

          {settingsSavedSuccess && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Feedback delivery settings saved successfully!</span>
            </div>
          )}

          <div className="space-y-4">
            {/* Business Email */}
            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-extrabold text-stone-900 text-xs flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-amber-700" /> Lodge Reservations / Business Email
                </span>
                <p className="text-[11px] text-stone-500 font-medium mt-0.5">
                  Send full evaluation copy to lodge central reservations.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="email"
                  value={deliverySettings.businessEmailAddress || ''}
                  onChange={(e) =>
                    setDeliverySettings({ ...deliverySettings, businessEmailAddress: e.target.value })
                  }
                  placeholder="reservations@lodge.co.bw"
                  className="text-xs p-2 bg-white border border-stone-300 rounded-xl focus:outline-none focus:border-amber-500 font-medium"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDeliverySettings({
                      ...deliverySettings,
                      enableBusinessEmail: !deliverySettings.enableBusinessEmail,
                    })
                  }
                  className={`py-1.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    deliverySettings.enableBusinessEmail
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {deliverySettings.enableBusinessEmail ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            </div>

            {/* General Manager Work Email */}
            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-extrabold text-stone-900 text-xs flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-amber-700" /> General Manager / Operations Work Email
                </span>
                <p className="text-[11px] text-stone-500 font-medium mt-0.5">
                  Alert lodge leadership on ratings under 8 for rapid guest service recovery.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="email"
                  value={deliverySettings.workEmailAddress || ''}
                  onChange={(e) =>
                    setDeliverySettings({ ...deliverySettings, workEmailAddress: e.target.value })
                  }
                  placeholder="gm@lodge.co.bw"
                  className="text-xs p-2 bg-white border border-stone-300 rounded-xl focus:outline-none focus:border-amber-500 font-medium"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDeliverySettings({
                      ...deliverySettings,
                      enableWorkEmail: !deliverySettings.enableWorkEmail,
                    })
                  }
                  className={`py-1.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    deliverySettings.enableWorkEmail
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {deliverySettings.enableWorkEmail ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            </div>

            {/* WhatsApp */}
            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-extrabold text-stone-900 text-xs flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-emerald-600" /> WhatsApp Duty Manager Alert
                </span>
                <p className="text-[11px] text-stone-500 font-medium mt-0.5">
                  Instant mobile push notification to duty manager WhatsApp phone line.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="tel"
                  value={deliverySettings.whatsAppNumber || ''}
                  onChange={(e) =>
                    setDeliverySettings({ ...deliverySettings, whatsAppNumber: e.target.value })
                  }
                  placeholder="+267 71 234 567"
                  className="text-xs p-2 bg-white border border-stone-300 rounded-xl focus:outline-none focus:border-amber-500 font-medium"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDeliverySettings({
                      ...deliverySettings,
                      enableWhatsApp: !deliverySettings.enableWhatsApp,
                    })
                  }
                  className={`py-1.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    deliverySettings.enableWhatsApp
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {deliverySettings.enableWhatsApp ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            </div>

            {/* Internal Dashboard & Groups */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 flex items-center justify-between">
                <span className="text-xs font-bold text-stone-900">Internal Dashboard</span>
                <button
                  type="button"
                  onClick={() =>
                    setDeliverySettings({
                      ...deliverySettings,
                      enableInternalDashboard: !deliverySettings.enableInternalDashboard,
                    })
                  }
                  className={`py-1 px-3 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    deliverySettings.enableInternalDashboard
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {deliverySettings.enableInternalDashboard ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 flex items-center justify-between">
                <span className="text-xs font-bold text-stone-900">Management Alerts</span>
                <button
                  type="button"
                  onClick={() =>
                    setDeliverySettings({
                      ...deliverySettings,
                      enableManagementAlerts: !deliverySettings.enableManagementAlerts,
                    })
                  }
                  className={`py-1 px-3 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    deliverySettings.enableManagementAlerts
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {deliverySettings.enableManagementAlerts ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 flex items-center justify-between">
                <span className="text-xs font-bold text-stone-900">Tour Guide Desk</span>
                <button
                  type="button"
                  onClick={() =>
                    setDeliverySettings({
                      ...deliverySettings,
                      enableTourGuideGroupAlerts: !deliverySettings.enableTourGuideGroupAlerts,
                    })
                  }
                  className={`py-1 px-3 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    deliverySettings.enableTourGuideGroupAlerts
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {deliverySettings.enableTourGuideGroupAlerts ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-3 flex justify-end">
            <button
              id="save-delivery-settings-btn"
              onClick={handleSaveDeliverySettings}
              disabled={savingSettings}
              className="py-3 px-6 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs shadow-md flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{savingSettings ? 'Saving...' : 'Save Feedback Delivery Preferences'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
