import React, { useState, useMemo } from 'react';
import {
  Calendar,
  User,
  Heart,
  Compass,
  Sparkles,
  ShieldCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Phone,
  Mail,
  MessageSquare,
  Globe,
} from 'lucide-react';
import { BusinessListing, TourGuideContact, Booking } from '../../types';
import { createBooking } from '../../services/firestoreService';
import { trackAnalyticsEvent } from '../../services/analyticsService';

interface BookNowAccordionProps {
  business: BusinessListing;
  tourGuides: TourGuideContact[];
  isOpen: boolean;
  onToggle: () => void;
  onBookingConfirmed?: (booking: Booking) => void;
}

const DIETARY_OPTIONS = [
  'Vegetarian',
  'Vegan',
  'Halal',
  'Gluten-free',
  'Lactose intolerant',
  'Nut allergy',
  'Seafood allergy',
  'Other',
];

const TOUR_EXPERIENCES = [
  'Game drive',
  'Walking safari',
  'Mokoro excursion',
  'Boat cruise',
  'Bird watching',
  'Photography safari',
  'Cultural experience',
  'Night safari',
  'Bush dinner',
  'Sundowner experience',
  'Stargazing',
  'Conservation experience',
  'Private safari',
  'Customized experience',
];

const OCCASIONS = [
  'None / Regular Trip',
  'Honeymoon',
  'Anniversary',
  'Birthday',
  'Family vacation',
  'Proposal',
  'Graduation',
  'Other',
];

export const BookNowAccordion: React.FC<BookNowAccordionProps> = ({
  business,
  tourGuides,
  isOpen,
  onToggle,
  onBookingConfirmed,
}) => {
  // Guest Information
  const [bkName, setBkName] = useState('');
  const [bkEmail, setBkEmail] = useState('');
  const [bkPhone, setBkPhone] = useState('');
  const [bkWhatsApp, setBkWhatsApp] = useState('');
  const [bkNationality, setBkNationality] = useState('');

  // Stay Information
  const [bkArrivalDate, setBkArrivalDate] = useState('');
  const [bkDepartureDate, setBkDepartureDate] = useState('');

  // Number of Guests
  const [bkAdults, setBkAdults] = useState<number>(2);
  const [bkChildren, setBkChildren] = useState<number>(0);

  // Allergies & Dietary Requirements
  const [bkSelectedDietary, setBkSelectedDietary] = useState<string[]>([]);
  const [bkAllergiesText, setBkAllergiesText] = useState('');

  // Tour Experiences
  const [bkSelectedExperiences, setBkSelectedExperiences] = useState<string[]>([]);

  // Preferred Tour Guide
  const [bkPreferredGuideId, setBkPreferredGuideId] = useState('');

  // Special Occasions
  const [bkOccasion, setBkOccasion] = useState(OCCASIONS[0]);

  // Special Requests
  const [bkSpecialRequests, setBkSpecialRequests] = useState('');

  // Emergency Contact
  const [bkEmergencyContactName, setBkEmergencyContactName] = useState('');
  const [bkEmergencyRelationship, setBkEmergencyRelationship] = useState('');
  const [bkEmergencyContactPhone, setBkEmergencyContactPhone] = useState('');

  // Communication Preference
  const [bkCommunicationPref, setBkCommunicationPref] = useState<'WhatsApp' | 'Phone' | 'Email'>('WhatsApp');

  // Submission State
  const [bkSubmitting, setBkSubmitting] = useState(false);
  const [bkConfirmedBooking, setBkConfirmedBooking] = useState<Booking | null>(null);

  // Calculated Number of Nights
  const calculatedNights = useMemo(() => {
    if (!bkArrivalDate || !bkDepartureDate) return 1;
    const start = new Date(bkArrivalDate);
    const end = new Date(bkDepartureDate);
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
  }, [bkArrivalDate, bkDepartureDate]);

  const toggleDietary = (item: string) => {
    setBkSelectedDietary((prev) =>
      prev.includes(item) ? prev.filter((d) => d !== item) : [...prev, item]
    );
  };

  const toggleExperience = (exp: string) => {
    setBkSelectedExperiences((prev) =>
      prev.includes(exp) ? prev.filter((e) => e !== exp) : [...prev, exp]
    );
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bkName.trim() || !bkEmail.trim() || !bkArrivalDate) {
      alert('Please fill in your full name, email, and check-in date.');
      return;
    }

    setBkSubmitting(true);
    try {
      const preferredGuide = tourGuides.find((g) => g.id === bkPreferredGuideId);
      const totalGuests = Math.max(1, Number(bkAdults) + Number(bkChildren));
      const rate = business.pricingAmount || 3200;

      const combinedDietary = [
        ...bkSelectedDietary,
        bkAllergiesText.trim() ? `Specifics: ${bkAllergiesText.trim()}` : '',
      ]
        .filter(Boolean)
        .join(', ');

      const newBooking = await createBooking({
        touristUid: 'guest-' + Date.now(),
        touristName: bkName.trim(),
        touristEmail: bkEmail.trim(),
        touristPhone: bkPhone.trim() || undefined,
        touristWhatsApp: bkWhatsApp.trim() || undefined,
        nationality: bkNationality.trim() || undefined,
        businessId: business.id,
        businessName: business.businessName,
        category: business.category,
        serviceName: `${business.category} Booking Experience`,
        bookingDate: bkArrivalDate,
        arrivalDate: bkArrivalDate,
        departureDate: bkDepartureDate || undefined,
        guestsCount: totalGuests,
        adultsCount: Number(bkAdults),
        childrenCount: Number(bkChildren),
        durationDays: calculatedNights,
        totalAmountBWP: rate * totalGuests * calculatedNights,
        allergies: bkAllergiesText.trim() || undefined,
        dietaryRequirements: combinedDietary || 'Standard / No Restrictions',
        tourExperiences: bkSelectedExperiences,
        specialOccasion: bkOccasion,
        preferredGuideId: preferredGuide?.id,
        preferredGuideName: preferredGuide?.name,
        specialRequests: bkSpecialRequests.trim() || undefined,
        emergencyContactName: bkEmergencyContactName.trim() || undefined,
        emergencyRelationship: bkEmergencyRelationship.trim() || undefined,
        emergencyContactPhone: bkEmergencyContactPhone.trim() || undefined,
        communicationPreference: bkCommunicationPref,
        notes: `Nights: ${calculatedNights}. Nationality: ${bkNationality || 'Not specified'}. Communication: ${bkCommunicationPref}. Occasion: ${bkOccasion}`,
      });

      trackAnalyticsEvent({
        businessId: business.id,
        type: 'booking',
        source: 'Business Experience Page',
      });

      setBkConfirmedBooking(newBooking);
      if (onBookingConfirmed) onBookingConfirmed(newBooking);
    } catch (err) {
      console.error('Failed to submit booking:', err);
      alert('Booking submission encountered an error. Please try again.');
    } finally {
      setBkSubmitting(false);
    }
  };

  return (
    <section
      id="section-book-now"
      className="rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-xs transition-all"
    >
      {/* Accordion Header */}
      <button
        id="accordion-toggle-book-now"
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full px-5 py-4 flex items-center justify-between text-left bg-stone-50 hover:bg-stone-100/80 transition-colors cursor-pointer select-none group"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 font-black text-xs flex items-center justify-center border border-amber-300 shrink-0">
            7
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-extrabold text-stone-900 group-hover:text-amber-700 transition-colors flex items-center gap-2">
              <span>Book Now</span>
            </h3>
            <p className="text-[11px] text-stone-500 hidden sm:block">
              Direct lodge reservations, guide selection, and itinerary planning
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-flex text-[10px] font-bold bg-amber-50 text-amber-900 px-2.5 py-1 rounded-lg border border-amber-200 uppercase">
            Reservation Form
          </span>
          <div className="p-1.5 rounded-lg bg-white border border-stone-200 text-stone-600 group-hover:text-stone-900 group-hover:border-stone-300 transition-all shadow-2xs">
            {isOpen ? (
              <ChevronDown className="w-4 h-4 text-amber-600" />
            ) : (
              <ChevronRight className="w-4 h-4 text-stone-500" />
            )}
          </div>
        </div>
      </button>

      {/* Accordion Body - Lazy loaded only when expanded */}
      {isOpen && (
        <div className="p-5 sm:p-7 border-t border-stone-200 bg-stone-50/50 space-y-6 animate-fade-in">
          {bkConfirmedBooking ? (
            <div className="bg-emerald-50 rounded-2xl p-6 sm:p-8 border border-emerald-200 text-center space-y-3 shadow-xs">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="text-lg font-extrabold text-emerald-950">
                Booking Request Confirmed!
              </h4>
              <p className="text-xs sm:text-sm text-emerald-800 max-w-md mx-auto leading-relaxed">
                Your booking request for <strong>{business.businessName}</strong> (Ref:{' '}
                <span className="font-mono font-bold">{bkConfirmedBooking.id}</span>) has been received.
                Our hospitality desk will verify availability and reach out via{' '}
                <strong>{bkConfirmedBooking.communicationPreference || 'WhatsApp'}</strong>.
              </p>
              <div className="pt-3 flex justify-center gap-3">
                <button
                  type="button"
                  id="book-another-btn"
                  onClick={() => setBkConfirmedBooking(null)}
                  className="px-5 py-2.5 bg-white hover:bg-stone-50 border border-emerald-300 text-emerald-950 font-bold text-xs rounded-xl shadow-2xs transition-colors cursor-pointer"
                >
                  Submit Another Booking
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBookingSubmit} className="space-y-6">
              {/* 1. Guest Information */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-2xs space-y-3.5">
                <h5 className="text-xs font-extrabold uppercase text-stone-900 tracking-wider flex items-center gap-1.5 pb-1 border-b border-stone-100">
                  <User className="w-4 h-4 text-amber-600" /> 1. Guest Information
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Full Name *
                    </label>
                    <input
                      id="booking-name-input"
                      type="text"
                      required
                      placeholder="e.g. Dr. Sarah Jenkins"
                      value={bkName}
                      onChange={(e) => setBkName(e.target.value)}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Email Address *
                    </label>
                    <input
                      id="booking-email-input"
                      type="email"
                      required
                      placeholder="sarah@example.com"
                      value={bkEmail}
                      onChange={(e) => setBkEmail(e.target.value)}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Phone Number
                    </label>
                    <input
                      id="booking-phone-input"
                      type="tel"
                      placeholder="+267 72 123 456"
                      value={bkPhone}
                      onChange={(e) => setBkPhone(e.target.value)}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      WhatsApp Number
                    </label>
                    <div className="relative">
                      <input
                        id="booking-whatsapp-input"
                        type="tel"
                        placeholder="e.g. +267 72 123 456"
                        value={bkWhatsApp}
                        onChange={(e) => setBkWhatsApp(e.target.value)}
                        className="w-full py-2.5 pl-9 pr-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                      />
                      <MessageSquare className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Nationality
                    </label>
                    <div className="relative">
                      <input
                        id="booking-nationality-input"
                        type="text"
                        placeholder="e.g. Botswana, South Africa, UK, USA, Germany"
                        value={bkNationality}
                        onChange={(e) => setBkNationality(e.target.value)}
                        className="w-full py-2.5 pl-9 pr-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                      />
                      <Globe className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3" />
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Stay Information & Number of Guests */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-2xs space-y-3.5">
                <h5 className="text-xs font-extrabold uppercase text-stone-900 tracking-wider flex items-center gap-1.5 pb-1 border-b border-stone-100">
                  <Calendar className="w-4 h-4 text-amber-600" /> 2. Stay Information & Number of Guests
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Check-in Date *
                    </label>
                    <input
                      id="booking-arrival-input"
                      type="date"
                      required
                      value={bkArrivalDate}
                      onChange={(e) => setBkArrivalDate(e.target.value)}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Check-out Date
                    </label>
                    <input
                      id="booking-departure-input"
                      type="date"
                      value={bkDepartureDate}
                      onChange={(e) => setBkDepartureDate(e.target.value)}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Number of Nights
                    </label>
                    <div className="py-2.5 px-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs font-extrabold text-amber-900">
                      {calculatedNights} {calculatedNights === 1 ? 'Night' : 'Nights'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Adults (18+)
                    </label>
                    <input
                      id="booking-adults-input"
                      type="number"
                      min={1}
                      max={30}
                      value={bkAdults}
                      onChange={(e) => setBkAdults(Math.max(1, Number(e.target.value)))}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Children (0-17)
                    </label>
                    <input
                      id="booking-children-input"
                      type="number"
                      min={0}
                      max={20}
                      value={bkChildren}
                      onChange={(e) => setBkChildren(Math.max(0, Number(e.target.value)))}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Allergies and Dietary Requirements */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-2xs space-y-3">
                <h5 className="text-xs font-extrabold uppercase text-stone-900 tracking-wider flex items-center gap-1.5 pb-1 border-b border-stone-100">
                  <Heart className="w-4 h-4 text-rose-600" /> 3. Allergies & Dietary Requirements
                </h5>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {DIETARY_OPTIONS.map((item) => {
                    const isSelected = bkSelectedDietary.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleDietary(item)}
                        className={`p-2 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-rose-50 border-rose-300 text-rose-950 font-bold'
                            : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                        }`}
                      >
                        <span className="truncate">{item}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-rose-600 shrink-0 ml-1" />}
                      </button>
                    );
                  })}
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-500 mb-1">
                    Specific Allergies or Details (Optional)
                  </label>
                  <input
                    id="booking-allergies-input"
                    type="text"
                    placeholder="e.g. Severe peanut allergy (EpiPen carrier), shellfish"
                    value={bkAllergiesText}
                    onChange={(e) => setBkAllergiesText(e.target.value)}
                    className="w-full py-2 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              {/* 4. Tour Experiences */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-2xs space-y-3">
                <h5 className="text-xs font-extrabold uppercase text-stone-900 tracking-wider flex items-center gap-1.5 pb-1 border-b border-stone-100">
                  <Compass className="w-4 h-4 text-amber-600" /> 4. Tour Experiences of Interest
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {TOUR_EXPERIENCES.map((exp) => {
                    const isSelected = bkSelectedExperiences.includes(exp);
                    return (
                      <button
                        key={exp}
                        type="button"
                        onClick={() => toggleExperience(exp)}
                        className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-2xs'
                            : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-stone-300 hover:bg-white'
                        }`}
                      >
                        <span className="truncate">{exp}</span>
                        {isSelected && <Check className="w-4 h-4 text-amber-700 shrink-0 ml-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5. Preferred Tour Guide & Special Occasions */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-2xs space-y-3.5">
                <h5 className="text-xs font-extrabold uppercase text-stone-900 tracking-wider flex items-center gap-1.5 pb-1 border-b border-stone-100">
                  <Sparkles className="w-4 h-4 text-amber-600" /> 5. Preferred Tour Guide & Special Occasions
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Preferred Tour Guide
                    </label>
                    <select
                      id="booking-guide-select"
                      value={bkPreferredGuideId}
                      onChange={(e) => setBkPreferredGuideId(e.target.value)}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    >
                      <option value="">Any Available Certified Professional Guide</option>
                      {tourGuides.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} - {g.specialization || 'Professional Guide'} ({g.certificationId || 'BTO'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Special Occasion
                    </label>
                    <select
                      id="booking-occasion-select"
                      value={bkOccasion}
                      onChange={(e) => setBkOccasion(e.target.value)}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    >
                      {OCCASIONS.map((occ) => (
                        <option key={occ} value={occ}>
                          {occ}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Special Requests
                  </label>
                  <textarea
                    id="booking-requests-input"
                    rows={2}
                    placeholder="e.g. Ground-floor room preference, sunset photography setup, anniversary cake..."
                    value={bkSpecialRequests}
                    onChange={(e) => setBkSpecialRequests(e.target.value)}
                    className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              {/* 6. Emergency Contact & Communication Preference */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-2xs space-y-3.5">
                <h5 className="text-xs font-extrabold uppercase text-stone-900 tracking-wider flex items-center gap-1.5 pb-1 border-b border-stone-100">
                  <ShieldCheck className="w-4 h-4 text-amber-600" /> 6. Emergency Contact & Communication Preference
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Emergency Contact Name
                    </label>
                    <input
                      id="booking-emergency-name-input"
                      type="text"
                      placeholder="e.g. David Jenkins"
                      value={bkEmergencyContactName}
                      onChange={(e) => setBkEmergencyContactName(e.target.value)}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Relationship
                    </label>
                    <input
                      id="booking-emergency-relationship-input"
                      type="text"
                      placeholder="e.g. Spouse / Parent / Friend"
                      value={bkEmergencyRelationship}
                      onChange={(e) => setBkEmergencyRelationship(e.target.value)}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      Emergency Contact Phone
                    </label>
                    <input
                      id="booking-emergency-phone-input"
                      type="tel"
                      placeholder="+1 555 123 4567"
                      value={bkEmergencyContactPhone}
                      onChange={(e) => setBkEmergencyContactPhone(e.target.value)}
                      className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div className="pt-1">
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Communication Preference
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['WhatsApp', 'Phone', 'Email'] as const).map((pref) => {
                      const isSelected = bkCommunicationPref === pref;
                      return (
                        <button
                          key={pref}
                          type="button"
                          onClick={() => setBkCommunicationPref(pref)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-amber-600 text-stone-950 border-amber-600 shadow-2xs'
                              : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                          }`}
                        >
                          {pref === 'WhatsApp' && <MessageSquare className="w-3.5 h-3.5" />}
                          {pref === 'Phone' && <Phone className="w-3.5 h-3.5" />}
                          {pref === 'Email' && <Mail className="w-3.5 h-3.5" />}
                          {pref}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Submit Booking Button */}
              <div className="pt-2">
                <button
                  id="submit-enhanced-booking-btn"
                  type="submit"
                  disabled={bkSubmitting}
                  className="w-full py-3.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-black text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  {bkSubmitting ? 'Confirming Reservation...' : 'Submit Booking Request'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
};
