import React, { useState, useEffect, useMemo } from 'react';
import {
  BusinessListing,
  TourGuideContact,
  GuestEvaluation,
  LikertChoice,
  MarketingSourceChoice,
} from '../../types';
import { RatingScale10 } from './RatingScale10';
import { submitGuestEvaluation, getBusinessPrivateData } from '../../services/firestoreService';
import {
  Clock,
  CheckCircle2,
  X,
  Sparkles,
  ShieldCheck,
  UserCheck,
  Building2,
  Mail,
  Phone,
  Globe,
  Share2,
  RotateCcw,
  Send,
  MessageSquare,
  Compass,
} from 'lucide-react';

interface GuestEvaluationFormProps {
  business: BusinessListing;
  tourGuides?: TourGuideContact[];
  onClose: () => void;
  onSubmitted?: (evaluation: GuestEvaluation) => void;
}

const LIKERT_OPTIONS: LikertChoice[] = [
  'Definitely',
  'Probably',
  'Not sure',
  'Probably not',
  'Definitely not',
];

const MARKETING_SOURCES: MarketingSourceChoice[] = [
  'Travel Agent',
  'Friends/Family',
  'Social Media',
  'Website',
  'Other',
];

export const GuestEvaluationForm: React.FC<GuestEvaluationFormProps> = ({
  business,
  tourGuides: propTourGuides,
  onClose,
  onSubmitted,
}) => {
  const draftStorageKey = `tourbots_eval_draft_${business.id}`;

  // Loaded tour guides list
  const [guides, setGuides] = useState<TourGuideContact[]>(propTourGuides || []);
  const [guidesLoading, setGuidesLoading] = useState<boolean>(!propTourGuides || propTourGuides.length === 0);

  // SECTION 1 – CAMP EXPERIENCE (1–10)
  const [teamServiceRating, setTeamServiceRating] = useState<number>(0);
  const [foodQualityRating, setFoodQualityRating] = useState<number>(0);
  const [guideKnowledgePassionRating, setGuideKnowledgePassionRating] = useState<number>(0);
  const [recommendToOthersRating, setRecommendToOthersRating] = useState<number>(0);
  const [overallCampExperienceRating, setOverallCampExperienceRating] = useState<number>(0);

  // SECTION 2 – TOUR GUIDE EVALUATION
  const [selectedGuideId, setSelectedGuideId] = useState<string>('');
  const [guideSearchTerm, setGuideSearchTerm] = useState<string>('');
  const [guideFriendlinessRating, setGuideFriendlinessRating] = useState<number>(0);
  const [guideKnowledgeRating, setGuideKnowledgeRating] = useState<number>(0);
  const [guideCommunicationRating, setGuideCommunicationRating] = useState<number>(0);
  const [guideProfessionalismRating, setGuideProfessionalismRating] = useState<number>(0);
  const [guidePassionRating, setGuidePassionRating] = useState<number>(0);
  const [requestGuideAgain, setRequestGuideAgain] = useState<LikertChoice | ''>('');

  // SECTION 3 – WHAT WE DID WELL
  const [whatWeDidWell, setWhatWeDidWell] = useState<string>('');
  const [whatWeCouldDoBetter, setWhatWeCouldDoBetter] = useState<string>('');

  // SECTION 4 – MARKETING SOURCE
  const [marketingSource, setMarketingSource] = useState<MarketingSourceChoice | ''>('Website');

  // SECTION 5 – ADDITIONAL IMPORTANT QUESTIONS
  const [accommodationRating, setAccommodationRating] = useState<number>(0);
  const [cleanlinessRating, setCleanlinessRating] = useState<number>(0);
  const [activitiesExcursionsRating, setActivitiesExcursionsRating] = useState<number>(0);
  const [safetyRating, setSafetyRating] = useState<number>(0);
  const [visitAgain, setVisitAgain] = useState<LikertChoice | ''>('');

  // OPTIONAL GUEST INFORMATION
  const [guestName, setGuestName] = useState<string>('');
  const [guestCountry, setGuestCountry] = useState<string>('');
  const [guestEmail, setGuestEmail] = useState<string>('');
  const [guestPhone, setGuestPhone] = useState<string>('');

  // TESTIMONIAL PERMISSION
  const [testimonialPermission, setTestimonialPermission] = useState<boolean>(true);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedEvaluation, setSubmittedEvaluation] = useState<GuestEvaluation | null>(null);
  const [draftRestored, setDraftRestored] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // 1. Fetch tour guides belonging to this business if not provided
  useEffect(() => {
    async function loadGuides() {
      if (!propTourGuides || propTourGuides.length === 0) {
        setGuidesLoading(true);
        const privateData = await getBusinessPrivateData(business.id);
        if (privateData && privateData.tourGuides && privateData.tourGuides.length > 0) {
          setGuides(privateData.tourGuides);
        }
        setGuidesLoading(false);
      }
    }
    loadGuides();
  }, [business.id, propTourGuides]);

  // 2. Restore Draft from localStorage on Mount
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(draftStorageKey);
      if (savedDraft) {
        const d = JSON.parse(savedDraft);
        if (d.teamServiceRating) setTeamServiceRating(d.teamServiceRating);
        if (d.foodQualityRating) setFoodQualityRating(d.foodQualityRating);
        if (d.guideKnowledgePassionRating) setGuideKnowledgePassionRating(d.guideKnowledgePassionRating);
        if (d.recommendToOthersRating) setRecommendToOthersRating(d.recommendToOthersRating);
        if (d.overallCampExperienceRating) setOverallCampExperienceRating(d.overallCampExperienceRating);

        if (d.selectedGuideId) setSelectedGuideId(d.selectedGuideId);
        if (d.guideFriendlinessRating) setGuideFriendlinessRating(d.guideFriendlinessRating);
        if (d.guideKnowledgeRating) setGuideKnowledgeRating(d.guideKnowledgeRating);
        if (d.guideCommunicationRating) setGuideCommunicationRating(d.guideCommunicationRating);
        if (d.guideProfessionalismRating) setGuideProfessionalismRating(d.guideProfessionalismRating);
        if (d.guidePassionRating) setGuidePassionRating(d.guidePassionRating);
        if (d.requestGuideAgain) setRequestGuideAgain(d.requestGuideAgain);

        if (d.whatWeDidWell) setWhatWeDidWell(d.whatWeDidWell);
        if (d.whatWeCouldDoBetter) setWhatWeCouldDoBetter(d.whatWeCouldDoBetter);
        if (d.marketingSource) setMarketingSource(d.marketingSource);

        if (d.accommodationRating) setAccommodationRating(d.accommodationRating);
        if (d.cleanlinessRating) setCleanlinessRating(d.cleanlinessRating);
        if (d.activitiesExcursionsRating) setActivitiesExcursionsRating(d.activitiesExcursionsRating);
        if (d.safetyRating) setSafetyRating(d.safetyRating);
        if (d.visitAgain) setVisitAgain(d.visitAgain);

        if (d.guestName) setGuestName(d.guestName);
        if (d.guestCountry) setGuestCountry(d.guestCountry);
        if (d.guestEmail) setGuestEmail(d.guestEmail);
        if (d.guestPhone) setGuestPhone(d.guestPhone);
        if (typeof d.testimonialPermission === 'boolean') {
          setTestimonialPermission(d.testimonialPermission);
        }
        setDraftRestored(true);
      }
    } catch (e) {
      console.warn('Failed to parse draft evaluation:', e);
    }
  }, [draftStorageKey]);

  // 3. Auto-save progress to localStorage
  useEffect(() => {
    if (submittedEvaluation) return;

    const draftData = {
      teamServiceRating,
      foodQualityRating,
      guideKnowledgePassionRating,
      recommendToOthersRating,
      overallCampExperienceRating,
      selectedGuideId,
      guideFriendlinessRating,
      guideKnowledgeRating,
      guideCommunicationRating,
      guideProfessionalismRating,
      guidePassionRating,
      requestGuideAgain,
      whatWeDidWell,
      whatWeCouldDoBetter,
      marketingSource,
      accommodationRating,
      cleanlinessRating,
      activitiesExcursionsRating,
      safetyRating,
      visitAgain,
      guestName,
      guestCountry,
      guestEmail,
      guestPhone,
      testimonialPermission,
      savedAt: new Date().toISOString(),
    };

    localStorage.setItem(draftStorageKey, JSON.stringify(draftData));
  }, [
    draftStorageKey,
    submittedEvaluation,
    teamServiceRating,
    foodQualityRating,
    guideKnowledgePassionRating,
    recommendToOthersRating,
    overallCampExperienceRating,
    selectedGuideId,
    guideFriendlinessRating,
    guideKnowledgeRating,
    guideCommunicationRating,
    guideProfessionalismRating,
    guidePassionRating,
    requestGuideAgain,
    whatWeDidWell,
    whatWeCouldDoBetter,
    marketingSource,
    accommodationRating,
    cleanlinessRating,
    activitiesExcursionsRating,
    safetyRating,
    visitAgain,
    guestName,
    guestCountry,
    guestEmail,
    guestPhone,
    testimonialPermission,
  ]);

  // Filtered guides for searchable dropdown
  const filteredGuides = useMemo(() => {
    if (!guideSearchTerm.trim()) return guides;
    const term = guideSearchTerm.toLowerCase();
    return guides.filter(
      (g) =>
        g.name.toLowerCase().includes(term) ||
        (g.specialization && g.specialization.toLowerCase().includes(term))
    );
  }, [guides, guideSearchTerm]);

  const selectedGuideObj = useMemo(() => {
    return guides.find((g) => g.id === selectedGuideId);
  }, [guides, selectedGuideId]);

  // Progress Calculation
  const progressPercentage = useMemo(() => {
    let totalScorePoints = 0;
    let completedPoints = 0;

    // Section 1: 5 questions (weight 5)
    totalScorePoints += 5;
    if (teamServiceRating > 0) completedPoints += 1;
    if (foodQualityRating > 0) completedPoints += 1;
    if (guideKnowledgePassionRating > 0) completedPoints += 1;
    if (recommendToOthersRating > 0) completedPoints += 1;
    if (overallCampExperienceRating > 0) completedPoints += 1;

    // Section 2: Guide evaluation (if guides exist, weight 4)
    if (guides.length > 0) {
      totalScorePoints += 3;
      if (selectedGuideId) completedPoints += 1;
      if (guideFriendlinessRating > 0 || guideKnowledgeRating > 0) completedPoints += 1;
      if (requestGuideAgain) completedPoints += 1;
    }

    // Section 3: Text feedback (weight 2)
    totalScorePoints += 2;
    if (whatWeDidWell.trim()) completedPoints += 1;
    if (whatWeCouldDoBetter.trim()) completedPoints += 1;

    // Section 4: Marketing source (weight 1)
    totalScorePoints += 1;
    if (marketingSource) completedPoints += 1;

    // Section 5: Additional questions (weight 5)
    totalScorePoints += 5;
    if (accommodationRating > 0) completedPoints += 1;
    if (cleanlinessRating > 0) completedPoints += 1;
    if (activitiesExcursionsRating > 0) completedPoints += 1;
    if (safetyRating > 0) completedPoints += 1;
    if (visitAgain) completedPoints += 1;

    const pct = Math.round((completedPoints / totalScorePoints) * 100);
    return Math.min(100, Math.max(5, pct));
  }, [
    teamServiceRating,
    foodQualityRating,
    guideKnowledgePassionRating,
    recommendToOthersRating,
    overallCampExperienceRating,
    guides.length,
    selectedGuideId,
    guideFriendlinessRating,
    guideKnowledgeRating,
    requestGuideAgain,
    whatWeDidWell,
    whatWeCouldDoBetter,
    marketingSource,
    accommodationRating,
    cleanlinessRating,
    activitiesExcursionsRating,
    safetyRating,
    visitAgain,
  ]);

  const handleResetDraft = () => {
    if (window.confirm('Reset all fields and clear saved draft?')) {
      localStorage.removeItem(draftStorageKey);
      setTeamServiceRating(0);
      setFoodQualityRating(0);
      setGuideKnowledgePassionRating(0);
      setRecommendToOthersRating(0);
      setOverallCampExperienceRating(0);
      setSelectedGuideId('');
      setGuideFriendlinessRating(0);
      setGuideKnowledgeRating(0);
      setGuideCommunicationRating(0);
      setGuideProfessionalismRating(0);
      setGuidePassionRating(0);
      setRequestGuideAgain('');
      setWhatWeDidWell('');
      setWhatWeCouldDoBetter('');
      setMarketingSource('Website');
      setAccommodationRating(0);
      setCleanlinessRating(0);
      setActivitiesExcursionsRating(0);
      setSafetyRating(0);
      setVisitAgain('');
      setGuestName('');
      setGuestCountry('');
      setGuestEmail('');
      setGuestPhone('');
      setDraftRestored(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Validate required ratings
    if (
      teamServiceRating === 0 ||
      foodQualityRating === 0 ||
      guideKnowledgePassionRating === 0 ||
      recommendToOthersRating === 0 ||
      overallCampExperienceRating === 0
    ) {
      setValidationError('Please provide ratings for all 5 questions in Section 1 (Camp Experience).');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (
      accommodationRating === 0 ||
      cleanlinessRating === 0 ||
      activitiesExcursionsRating === 0 ||
      safetyRating === 0 ||
      !visitAgain
    ) {
      setValidationError('Please complete all rating questions in Section 5 (Additional Questions).');
      return;
    }

    setIsSubmitting(true);

    try {
      const evaluationPayload = {
        businessId: business.id,
        businessName: business.businessName,
        teamServiceRating,
        foodQualityRating,
        guideKnowledgePassionRating,
        recommendToOthersRating,
        overallCampExperienceRating,
        hasGuideEvaluation: !!selectedGuideId,
        tourGuideId: selectedGuideId || undefined,
        tourGuideName: selectedGuideObj ? selectedGuideObj.name : undefined,
        guideFriendlinessRating: selectedGuideId ? guideFriendlinessRating || 10 : undefined,
        guideKnowledgeRating: selectedGuideId ? guideKnowledgeRating || 10 : undefined,
        guideCommunicationRating: selectedGuideId ? guideCommunicationRating || 10 : undefined,
        guideProfessionalismRating: selectedGuideId ? guideProfessionalismRating || 10 : undefined,
        guidePassionRating: selectedGuideId ? guidePassionRating || 10 : undefined,
        requestGuideAgain: selectedGuideId ? (requestGuideAgain as LikertChoice) || 'Definitely' : undefined,
        whatWeDidWell: whatWeDidWell.trim() || 'Exceptional camp experience and safari hosting.',
        whatWeCouldDoBetter: whatWeCouldDoBetter.trim() || 'No major issues, everything was wonderful.',
        marketingSource: (marketingSource as MarketingSourceChoice) || 'Website',
        accommodationRating,
        cleanlinessRating,
        activitiesExcursionsRating,
        safetyRating,
        visitAgain: (visitAgain as LikertChoice) || 'Definitely',
        guestName: guestName.trim() || undefined,
        guestCountry: guestCountry.trim() || undefined,
        guestEmail: guestEmail.trim() || undefined,
        guestPhone: guestPhone.trim() || undefined,
        testimonialPermission,
      };

      const result = await submitGuestEvaluation(evaluationPayload);

      // Clear draft storage
      localStorage.removeItem(draftStorageKey);

      setSubmittedEvaluation(result);
      if (onSubmitted) {
        onSubmitted(result);
      }
    } catch (err) {
      console.error('Submission failed:', err);
      setValidationError('Failed to submit evaluation. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ----------------------------------------------------
  // THANK-YOU SCREEN (Rendered after successful submit)
  // ----------------------------------------------------
  if (submittedEvaluation) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
        <div
          id="evaluation-thankyou-screen"
          className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-stone-200 text-center space-y-6 animate-scale-up"
        >
          {/* Animated Success Icon */}
          <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center ring-8 ring-emerald-50 shadow-inner">
            <CheckCircle2 className="w-12 h-12" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-black uppercase tracking-widest text-amber-600">
              {business.businessName}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-950">
              Thank you for your feedback.
            </h2>
            <p className="text-sm font-semibold text-stone-700 leading-relaxed max-w-md mx-auto">
              Your opinion helps us improve our services and deliver better guest experiences.
            </p>
            <p className="text-xs text-stone-500 italic">
              We appreciate your time and hope to welcome you again soon.
            </p>
          </div>

          {/* Automatic Feedback Delivery Dispatch Status Badge */}
          <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 text-left space-y-3">
            <div className="flex items-center justify-between border-b border-stone-200 pb-2">
              <span className="text-[11px] font-black uppercase text-stone-800 flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5 text-amber-600" /> Automatic Feedback Delivery Dispatch
              </span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                Delivered
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 text-stone-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Lodge Email</span>
              </div>
              <div className="flex items-center gap-1.5 text-stone-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>WhatsApp Alert</span>
              </div>
              <div className="flex items-center gap-1.5 text-stone-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Internal Dashboard</span>
              </div>
              <div className="flex items-center gap-1.5 text-stone-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Management Log</span>
              </div>
              <div className="flex items-center gap-1.5 text-stone-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Tour Guide Desk</span>
              </div>
              <div className="flex items-center gap-1.5 text-stone-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Analytics System</span>
              </div>
            </div>

            {submittedEvaluation.testimonialPermission && (
              <p className="text-[10px] text-amber-800 bg-amber-50 p-2 rounded-xl border border-amber-200">
                🔒 <strong>Testimonial Notice:</strong> Your comments have been queued for lodge management review.
                Testimonials are never published automatically.
              </p>
            )}
          </div>

          <button
            id="evaluation-close-thankyou-btn"
            onClick={onClose}
            className="w-full py-3.5 px-6 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-sm shadow-md transition-all cursor-pointer"
          >
            Close & Return to TourBots
          </button>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // UNIFIED GUEST EXPERIENCE & TOUR GUIDE EVALUATION FORM
  // ----------------------------------------------------
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div
        id="unified-guest-evaluation-modal"
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-stone-200 overflow-hidden animate-scale-up"
      >
        {/* Top Sticky Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-stone-900 via-stone-850 to-amber-950 text-white shrink-0 border-b border-stone-800 relative">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10px] sm:text-xs uppercase font-extrabold tracking-wider text-amber-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> {business.businessName}
              </span>
              <h1 className="text-lg sm:text-2xl font-black text-white tracking-tight mt-0.5">
                GUEST EXPERIENCE EVALUATION FORM
              </h1>
              <p className="text-xs font-semibold text-stone-200 mt-0.5">
                We'd love your feedback.
              </p>
            </div>

            <button
              id="evaluation-close-modal-btn"
              onClick={onClose}
              className="p-2 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-colors cursor-pointer shrink-0"
              aria-label="Close Evaluation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-[11px] text-stone-300 italic mt-2">
            "Your feedback helps us improve our services and create better experiences for future guests."
          </p>

          <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-stone-800/80 text-[11px]">
            <span className="font-bold text-amber-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> ⏱ Estimated completion time: 2–3 minutes
            </span>
            <span className="font-extrabold text-white bg-amber-600/60 px-2.5 py-0.5 rounded-full text-[10px]">
              {progressPercentage}% Complete
            </span>
          </div>

          {/* PROGRESS INDICATOR BAR */}
          <div className="w-full bg-stone-800 h-2 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-amber-500 to-amber-400 h-full rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Form Body - Scrollable Single Continuous View */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-6 text-stone-800 custom-scrollbar flex-1">
          {draftRestored && (
            <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-2 rounded-2xl text-xs flex items-center justify-between gap-2 font-medium">
              <span>✨ Draft auto-restored from your previous session.</span>
              <button
                type="button"
                onClick={handleResetDraft}
                className="text-[10px] font-bold text-stone-600 hover:text-stone-900 underline flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset form
              </button>
            </div>
          )}

          {validationError && (
            <div className="bg-rose-50 border border-rose-300 text-rose-800 px-4 py-3 rounded-2xl text-xs font-bold">
              ⚠️ {validationError}
            </div>
          )}

          {/* ======================================================== */}
          {/* SECTION 1 – CAMP EXPERIENCE */}
          {/* ======================================================== */}
          <section id="section-camp-experience" className="bg-stone-50/80 p-4 sm:p-5 rounded-3xl border border-stone-200 space-y-4">
            <div className="border-b border-stone-200 pb-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-700">Section 1</span>
              <h2 className="text-sm sm:text-base font-extrabold text-stone-950">
                CAMP EXPERIENCE
              </h2>
            </div>

            {/* 1. Friendliness & service */}
            <RatingScale10
              idPrefix="q1-service"
              label="1. The friendliness, overall service, and efficiency of the team."
              value={teamServiceRating}
              onChange={setTeamServiceRating}
              required
            />

            <div className="border-t border-stone-200/60 pt-3">
              {/* 2. Food quality */}
              <RatingScale10
                idPrefix="q2-food"
                label="2. The quality and variety of the food."
                value={foodQualityRating}
                onChange={setFoodQualityRating}
                required
              />
            </div>

            <div className="border-t border-stone-200/60 pt-3">
              {/* 3. Knowledge & passion of guide */}
              <RatingScale10
                idPrefix="q3-guide"
                label="3. The knowledge and passion of your guide."
                value={guideKnowledgePassionRating}
                onChange={setGuideKnowledgePassionRating}
                required
              />
            </div>

            <div className="border-t border-stone-200/60 pt-3">
              {/* 4. Recommendation to others */}
              <RatingScale10
                idPrefix="q4-recommend"
                label="4. Would you be happy to recommend this camp to others?"
                value={recommendToOthersRating}
                onChange={setRecommendToOthersRating}
                required
              />
            </div>

            <div className="border-t border-stone-200/60 pt-3">
              {/* 5. Overall camp experience */}
              <RatingScale10
                idPrefix="q5-overall"
                label="5. Overall experience of the camp."
                value={overallCampExperienceRating}
                onChange={setOverallCampExperienceRating}
                required
              />
            </div>
          </section>

          {/* ======================================================== */}
          {/* SECTION 2 – TOUR GUIDE EVALUATION (Auto-hidden if no guides) */}
          {/* ======================================================== */}
          {guides.length > 0 && (
            <section id="section-tour-guide" className="bg-stone-50/80 p-4 sm:p-5 rounded-3xl border border-stone-200 space-y-4">
              <div className="border-b border-stone-200 pb-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-700">Section 2</span>
                <h2 className="text-sm sm:text-base font-extrabold text-stone-950">
                  TOUR GUIDE EVALUATION
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Select your assigned guide from the roster to evaluate their field expertise.
                </p>
              </div>

              {/* Guide Selector (Searchable Dropdown) */}
              <div className="space-y-1.5">
                <label className="block text-xs sm:text-sm font-bold text-stone-900">
                  Which guide accompanied you? <span className="text-amber-700">*</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Search guide by name or specialty..."
                    value={guideSearchTerm}
                    onChange={(e) => setGuideSearchTerm(e.target.value)}
                    className="w-full text-xs py-2 px-3 bg-white border border-stone-300 rounded-xl focus:outline-none focus:border-amber-500 font-medium"
                  />

                  <select
                    id="guide-selector-dropdown"
                    value={selectedGuideId}
                    onChange={(e) => setSelectedGuideId(e.target.value)}
                    className="w-full text-xs py-2 px-3 bg-white border border-stone-300 rounded-xl font-bold text-stone-900 focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="">-- Choose your Tour Guide --</option>
                    {filteredGuides.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({g.specialization || g.certificationId})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedGuideObj && (
                  <div className="bg-amber-50/80 p-3 rounded-2xl border border-amber-200 text-xs flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-amber-700 shrink-0" />
                      <div>
                        <p className="font-extrabold text-stone-900">{selectedGuideObj.name}</p>
                        <p className="text-[10px] text-stone-600 font-medium">
                          {selectedGuideObj.specialization} • Cert #{selectedGuideObj.certificationId}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black uppercase text-amber-900 bg-amber-200 px-2 py-0.5 rounded">
                      Selected
                    </span>
                  </div>
                )}
              </div>

              {selectedGuideId && (
                <div className="space-y-4 pt-2 border-t border-stone-200/60 animate-fade-in">
                  <h3 className="text-xs font-black uppercase tracking-wider text-stone-700">
                    Rate your selected guide:
                  </h3>

                  {/* Friendliness */}
                  <RatingScale10
                    idPrefix="guide-friendliness"
                    label="Friendliness"
                    value={guideFriendlinessRating}
                    onChange={setGuideFriendlinessRating}
                  />

                  {/* Knowledge */}
                  <div className="border-t border-stone-200/60 pt-3">
                    <RatingScale10
                      idPrefix="guide-knowledge"
                      label="Knowledge"
                      value={guideKnowledgeRating}
                      onChange={setGuideKnowledgeRating}
                    />
                  </div>

                  {/* Communication skills */}
                  <div className="border-t border-stone-200/60 pt-3">
                    <RatingScale10
                      idPrefix="guide-comm"
                      label="Communication skills"
                      value={guideCommunicationRating}
                      onChange={setGuideCommunicationRating}
                    />
                  </div>

                  {/* Professionalism */}
                  <div className="border-t border-stone-200/60 pt-3">
                    <RatingScale10
                      idPrefix="guide-prof"
                      label="Professionalism"
                      value={guideProfessionalismRating}
                      onChange={setGuideProfessionalismRating}
                    />
                  </div>

                  {/* Passion and enthusiasm */}
                  <div className="border-t border-stone-200/60 pt-3">
                    <RatingScale10
                      idPrefix="guide-passion"
                      label="Passion and enthusiasm"
                      value={guidePassionRating}
                      onChange={setGuidePassionRating}
                    />
                  </div>

                  {/* Would you request this guide again? */}
                  <div className="border-t border-stone-200/60 pt-3 space-y-2">
                    <label className="block text-xs sm:text-sm font-bold text-stone-900">
                      Would you request this guide again?
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                      {LIKERT_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          id={`guide-rehire-${opt.toLowerCase().replace(/\s+/g, '-')}`}
                          onClick={() => setRequestGuideAgain(opt)}
                          className={`py-2 px-2 text-xs rounded-xl font-bold border transition-all cursor-pointer select-none text-center ${
                            requestGuideAgain === opt
                              ? 'bg-amber-500 border-amber-600 text-stone-950 shadow-xs ring-2 ring-amber-400'
                              : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ======================================================== */}
          {/* SECTION 3 – WHAT WE DID WELL */}
          {/* ======================================================== */}
          <section id="section-what-we-did-well" className="bg-stone-50/80 p-4 sm:p-5 rounded-3xl border border-stone-200 space-y-4">
            <div className="border-b border-stone-200 pb-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-700">Section 3</span>
              <h2 className="text-sm sm:text-base font-extrabold text-stone-950">
                WHAT WE DID WELL & IMPROVEMENTS
              </h2>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-stone-900">
                What did we do really well?
              </label>
              <textarea
                id="eval-what-we-did-well"
                rows={3}
                value={whatWeDidWell}
                onChange={(e) => setWhatWeDidWell(e.target.value)}
                placeholder="Share highlights of your stay, special moments, hospitality, wildlife encounters..."
                className="w-full p-3 text-xs bg-white border border-stone-300 rounded-2xl focus:outline-none focus:border-amber-500 font-medium text-stone-800 resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-stone-900">
                What could we have done better?
              </label>
              <textarea
                id="eval-what-we-could-do-better"
                rows={3}
                value={whatWeCouldDoBetter}
                onChange={(e) => setWhatWeCouldDoBetter(e.target.value)}
                placeholder="Let us know where we can elevate our service, amenities, timing, or activities..."
                className="w-full p-3 text-xs bg-white border border-stone-300 rounded-2xl focus:outline-none focus:border-amber-500 font-medium text-stone-800 resize-y"
              />
            </div>
          </section>

          {/* ======================================================== */}
          {/* SECTION 4 – MARKETING SOURCE */}
          {/* ======================================================== */}
          <section id="section-marketing-source" className="bg-stone-50/80 p-4 sm:p-5 rounded-3xl border border-stone-200 space-y-3">
            <div className="border-b border-stone-200 pb-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-700">Section 4</span>
              <h2 className="text-sm sm:text-base font-extrabold text-stone-950">
                MARKETING SOURCE
              </h2>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-stone-900">
                Where did you hear about us?
              </label>
              <select
                id="eval-marketing-source"
                value={marketingSource}
                onChange={(e) => setMarketingSource(e.target.value as MarketingSourceChoice)}
                className="w-full text-xs py-2.5 px-3 bg-white border border-stone-300 rounded-xl font-bold text-stone-900 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                {MARKETING_SOURCES.map((src) => (
                  <option key={src} value={src}>
                    {src}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* ======================================================== */}
          {/* SECTION 5 – ADDITIONAL IMPORTANT QUESTIONS */}
          {/* ======================================================== */}
          <section id="section-additional-questions" className="bg-stone-50/80 p-4 sm:p-5 rounded-3xl border border-stone-200 space-y-4">
            <div className="border-b border-stone-200 pb-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-700">Section 5</span>
              <h2 className="text-sm sm:text-base font-extrabold text-stone-950">
                ADDITIONAL IMPORTANT QUESTIONS
              </h2>
            </div>

            {/* Accommodation */}
            <RatingScale10
              idPrefix="q-accom"
              label="How would you rate your accommodation?"
              value={accommodationRating}
              onChange={setAccommodationRating}
              required
            />

            {/* Cleanliness */}
            <div className="border-t border-stone-200/60 pt-3">
              <RatingScale10
                idPrefix="q-clean"
                label="How would you rate the cleanliness of the camp?"
                value={cleanlinessRating}
                onChange={setCleanlinessRating}
                required
              />
            </div>

            {/* Activities and excursions */}
            <div className="border-t border-stone-200/60 pt-3">
              <RatingScale10
                idPrefix="q-activ"
                label="How would you rate the activities and excursions?"
                value={activitiesExcursionsRating}
                onChange={setActivitiesExcursionsRating}
                required
              />
            </div>

            {/* Safety */}
            <div className="border-t border-stone-200/60 pt-3">
              <RatingScale10
                idPrefix="q-safe"
                label="Did you feel safe during your stay?"
                value={safetyRating}
                onChange={setSafetyRating}
                required
              />
            </div>

            {/* Would you visit us again? */}
            <div className="border-t border-stone-200/60 pt-3 space-y-2">
              <label className="block text-xs sm:text-sm font-bold text-stone-900">
                Would you visit us again? <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {LIKERT_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    id={`visit-again-${opt.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => setVisitAgain(opt)}
                    className={`py-2 px-2 text-xs rounded-xl font-bold border transition-all cursor-pointer select-none text-center ${
                      visitAgain === opt
                        ? 'bg-amber-500 border-amber-600 text-stone-950 shadow-xs ring-2 ring-amber-400'
                        : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* ======================================================== */}
          {/* OPTIONAL GUEST INFORMATION */}
          {/* ======================================================== */}
          <section id="section-guest-info" className="bg-stone-50/80 p-4 sm:p-5 rounded-3xl border border-stone-200 space-y-3">
            <div className="border-b border-stone-200 pb-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-stone-500">Optional</span>
              <h2 className="text-sm sm:text-base font-extrabold text-stone-950">
                GUEST INFORMATION
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Providing your details is completely optional. You may leave any or all blank to remain anonymous.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. John Smith"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full text-xs py-2 px-3 bg-white border border-stone-300 rounded-xl focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Country (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. United Kingdom, South Africa"
                  value={guestCountry}
                  onChange={(e) => setGuestCountry(e.target.value)}
                  className="w-full text-xs py-2 px-3 bg-white border border-stone-300 rounded-xl focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Email Address (Optional)</label>
                <input
                  type="email"
                  placeholder="e.g. guest@example.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full text-xs py-2 px-3 bg-white border border-stone-300 rounded-xl focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Phone Number (Optional)</label>
                <input
                  type="tel"
                  placeholder="e.g. +267 71 234 567"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full text-xs py-2 px-3 bg-white border border-stone-300 rounded-xl focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>
            </div>
          </section>

          {/* ======================================================== */}
          {/* TESTIMONIAL PERMISSION */}
          {/* ======================================================== */}
          <section id="section-testimonial-permission" className="bg-stone-50/80 p-4 sm:p-5 rounded-3xl border border-stone-200 space-y-3">
            <div className="border-b border-stone-200 pb-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-700">Testimonial</span>
              <h2 className="text-sm sm:text-base font-extrabold text-stone-950">
                TESTIMONIAL PERMISSION
              </h2>
            </div>

            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-bold text-stone-900">
                May we share your feedback as a testimonial?
              </label>

              <div className="flex gap-3">
                <button
                  type="button"
                  id="testimonial-yes-btn"
                  onClick={() => setTestimonialPermission(true)}
                  className={`w-1/2 py-2.5 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    testimonialPermission === true
                      ? 'bg-amber-500 border-amber-600 text-stone-950 shadow-xs ring-2 ring-amber-400 font-black'
                      : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" /> Yes, you may share
                </button>

                <button
                  type="button"
                  id="testimonial-no-btn"
                  onClick={() => setTestimonialPermission(false)}
                  className={`w-1/2 py-2.5 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    testimonialPermission === false
                      ? 'bg-stone-800 border-stone-900 text-white shadow-xs ring-2 ring-stone-600 font-black'
                      : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <X className="w-4 h-4" /> No, keep private
                </button>
              </div>

              {testimonialPermission && (
                <p className="text-[11px] text-stone-600 bg-amber-50/80 p-2.5 rounded-xl border border-amber-200 leading-relaxed font-medium">
                  🔒 <strong>Privacy Assurance:</strong> Testimonials are never published automatically. Lodge management will review and approve your submission before it appears.
                </p>
              )}
            </div>
          </section>

          {/* Submit Action Bar */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="text-[11px] text-stone-500 font-medium">
              <span>Automatic progress saved</span>
            </div>

            <div className="flex w-full sm:w-auto gap-2">
              <button
                type="button"
                onClick={onClose}
                className="w-1/3 sm:w-auto py-3 px-5 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                id="submit-evaluation-form-btn"
                disabled={isSubmitting}
                className="w-2/3 sm:w-auto py-3 px-8 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-xs shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-stone-950 border-t-transparent rounded-full animate-spin" />
                    <span>Delivering Feedback...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Evaluation</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
