import React, { useState } from 'react';
import {
  Star,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  QrCode,
  UserCheck,
  Compass,
} from 'lucide-react';
import {
  BusinessListing,
  TourGuideContact,
  GuestEvaluation,
  MarketingSourceChoice,
} from '../../types';
import { submitGuestEvaluation } from '../../services/firestoreService';
import { RatingScale10 } from '../evaluation/RatingScale10';
import { BusinessQRCodeModal } from '../evaluation/BusinessQRCodeModal';

interface RateStayGuideAccordionProps {
  business: BusinessListing;
  tourGuides: TourGuideContact[];
  isOpen: boolean;
  onToggle: () => void;
}

const MARKETING_SOURCES: MarketingSourceChoice[] = [
  'Travel Agent',
  'Friends/Family',
  'Social Media',
  'Website',
  'Other',
];

export const RateStayGuideAccordion: React.FC<RateStayGuideAccordionProps> = ({
  business,
  tourGuides,
  isOpen,
  onToggle,
}) => {
  // Rating Questions (1-10)
  const [evalTeamService, setEvalTeamService] = useState<number>(10);
  const [evalFoodQuality, setEvalFoodQuality] = useState<number>(9);
  const [evalGuideRating, setEvalGuideRating] = useState<number>(10);
  const [evalRecommend, setEvalRecommend] = useState<number>(10);
  const [evalOverall, setEvalOverall] = useState<number>(10);

  // Tour Guide Evaluation Dropdown & Sub-metrics
  const [evalGuideId, setEvalGuideId] = useState<string>('');
  const [guideProfessionalism, setGuideProfessionalism] = useState<number>(10);
  const [guideFriendliness, setGuideFriendliness] = useState<number>(10);
  const [guideCommunication, setGuideCommunication] = useState<number>(10);
  const [guideKnowledge, setGuideKnowledge] = useState<number>(10);
  const [guidePunctuality, setGuidePunctuality] = useState<number>(10);

  // Written Feedback
  const [evalWhatDidWell, setEvalWhatDidWell] = useState<string>('');
  const [evalWhatCouldDoBetter, setEvalWhatCouldDoBetter] = useState<string>('');

  // How Did You Hear About Us?
  const [evalMarketingSource, setEvalMarketingSource] =
    useState<MarketingSourceChoice>('Social Media');

  // Optional info
  const [evalGuestName, setEvalGuestName] = useState<string>('');
  const [evalSubmitting, setEvalSubmitting] = useState<boolean>(false);
  const [evalSubmitted, setEvalSubmitted] = useState<boolean>(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState<boolean>(false);

  const handleEvaluationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEvalSubmitting(true);
    try {
      const selectedGuide = tourGuides.find((g) => g.id === evalGuideId);
      const evalData: Omit<GuestEvaluation, 'id' | 'submittedAt'> = {
        businessId: business.id,
        businessName: business.businessName,
        teamServiceRating: evalTeamService,
        foodQualityRating: evalFoodQuality,
        guideKnowledgePassionRating: evalGuideRating,
        recommendToOthersRating: evalRecommend,
        overallCampExperienceRating: evalOverall,
        hasGuideEvaluation: true,
        tourGuideId: selectedGuide?.id,
        tourGuideName: selectedGuide?.name || (evalGuideId ? 'Assigned Guide' : 'General Camp Guide'),
        guideProfessionalismRating: guideProfessionalism,
        guideFriendlinessRating: guideFriendliness,
        guideCommunicationRating: guideCommunication,
        guideKnowledgeRating: guideKnowledge,
        whatWeDidWell:
          evalWhatDidWell.trim() ||
          'Exceptional safari drives, knowledgeable guides, and warm Botswana hospitality!',
        whatWeCouldDoBetter: evalWhatCouldDoBetter.trim() || '',
        marketingSource: evalMarketingSource,
        accommodationRating: evalOverall,
        cleanlinessRating: 10,
        activitiesExcursionsRating: evalGuideRating,
        safetyRating: 10,
        visitAgain: 'Definitely',
        guestName: evalGuestName.trim() || undefined,
        testimonialPermission: true,
        testimonialStatus: 'approved',
      };

      await submitGuestEvaluation(evalData);
      setEvalSubmitted(true);
    } catch (err) {
      console.error('Failed to submit evaluation:', err);
      alert('Unable to submit rating at this time. Please try again.');
    } finally {
      setEvalSubmitting(false);
    }
  };

  return (
    <>
      <section
        id="section-rate-stay-guide"
        className="rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-xs transition-all"
      >
        {/* Accordion Header */}
        <div className="w-full px-5 py-4 flex items-center justify-between text-left bg-stone-50 hover:bg-stone-100/80 transition-colors select-none group">
          <button
            id="accordion-toggle-rate-stay"
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer focus:outline-none"
          >
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 font-black text-xs flex items-center justify-center border border-amber-300 shrink-0">
              8
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-stone-900 group-hover:text-amber-700 transition-colors flex items-center gap-2">
                <span>Rate Stay & Guide</span>
              </h3>
              <p className="text-[11px] text-stone-500 hidden sm:block">
                Evaluate hospitality, dining, safari guides, and overall experience
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0 ml-3">
            <button
              id="open-qr-code-btn"
              type="button"
              onClick={() => setIsQRModalOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl shadow-2xs transition-colors cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" /> View QR Code
            </button>
            <button
              id="accordion-chevron-btn-rate-stay"
              type="button"
              onClick={onToggle}
              aria-label={isOpen ? 'Collapse section' : 'Expand section'}
              className="p-1.5 rounded-lg bg-white border border-stone-200 text-stone-600 group-hover:text-stone-900 group-hover:border-stone-300 transition-all shadow-2xs cursor-pointer focus:outline-none"
            >
              {isOpen ? (
                <ChevronDown className="w-4 h-4 text-amber-600" />
              ) : (
                <ChevronRight className="w-4 h-4 text-stone-500" />
              )}
            </button>
          </div>
        </div>

        {/* Accordion Body - Lazy loaded only when expanded */}
        {isOpen && (
          <div className="p-5 sm:p-7 border-t border-stone-200 bg-stone-50/50 space-y-6 animate-fade-in">
            {evalSubmitted ? (
              <div className="bg-amber-50 rounded-2xl p-6 sm:p-8 border border-amber-200 text-center space-y-3 shadow-xs">
                <div className="w-12 h-12 bg-amber-100 text-amber-800 rounded-full flex items-center justify-center mx-auto">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-extrabold text-stone-900">
                  Ke a Leboga! Thank You for Your Feedback
                </h4>
                <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                  Your evaluation has been delivered directly to <strong>{business.businessName}</strong>'s
                  quality management and performance intelligence dashboard.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    id="submit-another-eval-btn"
                    onClick={() => setEvalSubmitted(false)}
                    className="text-xs font-bold text-amber-800 hover:text-amber-900 underline cursor-pointer"
                  >
                    Submit another evaluation
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEvaluationSubmit} className="space-y-6">
                {/* Scale Reference Guide */}
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-950">
                  <div className="flex items-center gap-1.5 font-extrabold text-amber-900">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-600" />
                    <span>Evaluation Rating Scale:</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <span className="flex items-center gap-1">
                      <span className="w-5 h-5 rounded-md bg-stone-200 text-stone-800 font-black inline-flex items-center justify-center text-[10px]">
                        1
                      </span>
                      = Not at all
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-5 h-5 rounded-md bg-amber-200 text-amber-900 font-black inline-flex items-center justify-center text-[10px]">
                        5
                      </span>
                      = Moderate
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-5 h-5 rounded-md bg-amber-500 text-stone-950 font-black inline-flex items-center justify-center text-[10px]">
                        10
                      </span>
                      = Very much
                    </span>
                  </div>
                </div>

                {/* Rating Questions 1-5 */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-2xs space-y-5">
                  <h5 className="text-xs font-extrabold uppercase text-stone-900 tracking-wider flex items-center gap-1.5 pb-1 border-b border-stone-100">
                    <Star className="w-4 h-4 text-amber-600" /> 1. Camp Experience Rating Questions
                  </h5>

                  <RatingScale10
                    idPrefix="eval-team-service"
                    value={evalTeamService}
                    onChange={setEvalTeamService}
                    label="Friendliness, overall service, and team efficiency"
                    required
                  />

                  <RatingScale10
                    idPrefix="eval-food-quality"
                    value={evalFoodQuality}
                    onChange={setEvalFoodQuality}
                    label="Food quality and variety"
                    required
                  />

                  <RatingScale10
                    idPrefix="eval-guide-passion"
                    value={evalGuideRating}
                    onChange={setEvalGuideRating}
                    label="Tour guide knowledge and passion"
                    required
                  />

                  <RatingScale10
                    idPrefix="eval-recommend"
                    value={evalRecommend}
                    onChange={setEvalRecommend}
                    label="Would you recommend this camp?"
                    required
                  />

                  <RatingScale10
                    idPrefix="eval-overall"
                    value={evalOverall}
                    onChange={setEvalOverall}
                    label="Overall camp experience"
                    required
                  />
                </div>

                {/* Tour Guide Evaluation */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-2xs space-y-4">
                  <h5 className="text-xs font-extrabold uppercase text-stone-900 tracking-wider flex items-center gap-1.5 pb-1 border-b border-stone-100">
                    <Compass className="w-4 h-4 text-amber-600" /> 2. Tour Guide Evaluation
                  </h5>

                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Select Tour Guide from Profile:
                    </label>
                    <select
                      id="eval-guide-select"
                      value={evalGuideId}
                      onChange={(e) => setEvalGuideId(e.target.value)}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    >
                      <option value="">General Camp Guide Roster</option>
                      {tourGuides.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} - {g.specialization} ({g.certificationId || 'BTO Certified'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <RatingScale10
                      idPrefix="guide-prof"
                      value={guideProfessionalism}
                      onChange={setGuideProfessionalism}
                      label="Professionalism"
                    />
                    <RatingScale10
                      idPrefix="guide-friend"
                      value={guideFriendliness}
                      onChange={setGuideFriendliness}
                      label="Friendliness"
                    />
                    <RatingScale10
                      idPrefix="guide-comm"
                      value={guideCommunication}
                      onChange={setGuideCommunication}
                      label="Communication"
                    />
                    <RatingScale10
                      idPrefix="guide-know"
                      value={guideKnowledge}
                      onChange={setGuideKnowledge}
                      label="Knowledge"
                    />
                  </div>

                  <div className="sm:w-1/2">
                    <RatingScale10
                      idPrefix="guide-punct"
                      value={guidePunctuality}
                      onChange={setGuidePunctuality}
                      label="Punctuality"
                    />
                  </div>
                </div>

                {/* Written Feedback */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-2xs space-y-4">
                  <h5 className="text-xs font-extrabold uppercase text-stone-900 tracking-wider flex items-center gap-1.5 pb-1 border-b border-stone-100">
                    <UserCheck className="w-4 h-4 text-amber-600" /> 3. Written Feedback & Attribution
                  </h5>

                  <div>
                    <label className="block text-xs font-bold text-stone-900 mb-1">
                      What did we do really well? *
                    </label>
                    <textarea
                      id="eval-what-did-well"
                      rows={2}
                      placeholder="Share what made your stay memorable (e.g. lion sightings, sunset boat cruise, warm welcomes)..."
                      value={evalWhatDidWell}
                      onChange={(e) => setEvalWhatDidWell(e.target.value)}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-800 font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-900 mb-1">
                      What could we have done better?
                    </label>
                    <textarea
                      id="eval-what-could-improve"
                      rows={2}
                      placeholder="Any constructive suggestions for management, kitchen, or guides..."
                      value={evalWhatCouldDoBetter}
                      onChange={(e) => setEvalWhatCouldDoBetter(e.target.value)}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-800 font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-xs font-bold text-stone-900 mb-1">
                        How Did You Hear About Us?
                      </label>
                      <select
                        id="eval-marketing-source"
                        value={evalMarketingSource}
                        onChange={(e) =>
                          setEvalMarketingSource(e.target.value as MarketingSourceChoice)
                        }
                        className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                      >
                        {MARKETING_SOURCES.map((src) => (
                          <option key={src} value={src}>
                            {src}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-900 mb-1">
                        Your Name (Optional)
                      </label>
                      <input
                        id="eval-guest-name"
                        type="text"
                        placeholder="e.g. Sarah J. (London, UK)"
                        value={evalGuestName}
                        onChange={(e) => setEvalGuestName(e.target.value)}
                        className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Submit Evaluation Button */}
                <div className="pt-2">
                  <button
                    id="submit-evaluation-btn"
                    type="submit"
                    disabled={evalSubmitting}
                    className="w-full py-3.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-black text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Star className="w-4 h-4 fill-stone-950" />
                    {evalSubmitting ? 'Submitting Feedback...' : 'Submit Stay & Guide Evaluation'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </section>

      {/* QR Code Modal for In-Room / On-Site Scanning */}
      {isQRModalOpen && (
        <BusinessQRCodeModal
          business={business}
          onClose={() => setIsQRModalOpen(false)}
        />
      )}
    </>
  );
};
