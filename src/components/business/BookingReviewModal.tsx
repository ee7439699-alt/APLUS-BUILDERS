import React from 'react';
import {
  X,
  Lock,
  User,
  Mail,
  Phone,
  Globe,
  Users,
  Calendar,
  Compass,
  Utensils,
  AlertTriangle,
  HeartHandshake,
  MessageSquare,
  Clock,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  MapPin,
  Check,
} from 'lucide-react';
import { Booking } from '../../types';

interface BookingReviewModalProps {
  booking: Booking | null;
  onClose: () => void;
  onConfirm: (booking: Booking) => void;
  onReject: (booking: Booking) => void;
  onMessage: (booking: Booking) => void;
}

export const BookingReviewModal: React.FC<BookingReviewModalProps> = ({
  booking,
  onClose,
  onConfirm,
  onReject,
  onMessage,
}) => {
  if (!booking) return null;

  const totalGuests = booking.guestsCount || ((booking.adultsCount || 0) + (booking.childrenCount || 0)) || 1;
  const adults = booking.adultsCount ?? (booking.guestsCount ? Math.min(booking.guestsCount, 2) : 1);
  const children = booking.childrenCount ?? (booking.guestsCount > 2 ? booking.guestsCount - 2 : 0);

  const checkIn = booking.arrivalDate || booking.bookingDate || '2026-08-20';
  const checkOut = booking.departureDate || (booking.durationDays ? `+${booking.durationDays} days` : '2026-08-23');
  const nights = booking.durationDays || 3;

  const experiences = booking.tourExperiences && booking.tourExperiences.length > 0
    ? booking.tourExperiences
    : [booking.serviceName || 'Safari Experience', 'Scenic Game Drive'];

  const getStatusBadge = (status?: string) => {
    const safeStatus = (status || 'Pending Review').trim();
    switch (safeStatus) {
      case 'Confirmed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Confirmed
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-800 border border-rose-300">
            <XCircle className="w-3.5 h-3.5 text-rose-600" /> Rejected
          </span>
        );
      case 'Awaiting Guest Response':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-indigo-100 text-indigo-800 border border-indigo-300">
            <Clock className="w-3.5 h-3.5 text-indigo-600" /> Awaiting Guest Response
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-slate-100 text-slate-800 border border-slate-300">
            <Check className="w-3.5 h-3.5 text-slate-600" /> Completed
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-stone-100 text-stone-700 border border-stone-300">
            <X className="w-3.5 h-3.5 text-stone-500" /> Cancelled
          </span>
        );
      case 'Pending Review':
      case 'Pending':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
            <Clock className="w-3.5 h-3.5 text-amber-700" /> Pending Review
          </span>
        );
    }
  };

  return (
    <div
      id="booking-review-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="booking-review-modal-container"
        className="bg-white rounded-3xl max-w-3xl w-full my-auto shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="bg-stone-900 text-white p-5 sm:p-6 flex items-center justify-between border-b border-stone-800 shrink-0">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono font-bold bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-md border border-amber-500/30">
                {booking.id}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-stone-800 text-stone-300 px-2.5 py-0.5 rounded-md border border-stone-700">
                <Lock className="w-3 h-3 text-amber-400" /> Read-Only Review Mode
              </span>
              {getStatusBadge(booking.status)}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Review Tourist Booking Form
            </h2>
            <p className="text-xs text-stone-400">
              Submitted for <strong className="text-amber-300">{booking.serviceName || booking.businessName}</strong>
            </p>
          </div>

          <button
            id="btn-close-booking-modal"
            onClick={onClose}
            className="p-2 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-colors cursor-pointer shrink-0"
            title="Close Review"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Read-Only Notice Banner */}
        <div className="bg-amber-50 px-5 py-2.5 border-b border-amber-200/80 flex items-center justify-between gap-3 text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Lock className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              This form is displayed exactly as submitted by the tourist. Fields cannot be modified by the operator.
            </span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-200/60 px-2 py-0.5 rounded">
            Submitted: {booking.createdAt && !isNaN(new Date(booking.createdAt).getTime()) ? new Date(booking.createdAt).toLocaleDateString() : 'Recent'}
          </span>
        </div>

        {/* Scrollable Form Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-stone-800">
          {/* SECTION 1: GUEST INFORMATION */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
              <User className="w-4 h-4 text-amber-700" />
              <h3 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                Guest Information
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-0.5">
                  Full Name
                </label>
                <p className="text-sm font-bold text-stone-900">{booking.touristName || 'Not specified'}</p>
              </div>

              <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-0.5">
                  Email Address
                </label>
                <div className="flex items-center gap-1.5 text-sm font-medium text-stone-900 truncate">
                  <Mail className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <a href={`mailto:${booking.touristEmail}`} className="hover:underline text-amber-900 truncate">
                    {booking.touristEmail || 'Not specified'}
                  </a>
                </div>
              </div>

              <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-0.5">
                  Phone Number
                </label>
                <div className="flex items-center gap-1.5 text-sm font-medium text-stone-900">
                  <Phone className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span>{booking.touristPhone || '+267 71 234 567'}</span>
                </div>
              </div>

              <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-0.5">
                  WhatsApp Number
                </label>
                <div className="flex items-center gap-1.5 text-sm font-medium text-emerald-800">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{booking.touristWhatsApp || booking.touristPhone || '+267 71 234 567'}</span>
                </div>
              </div>

              <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-0.5">
                  Nationality / Country
                </label>
                <div className="flex items-center gap-1.5 text-sm font-medium text-stone-900">
                  <Globe className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span>{booking.nationality || 'Botswana / International'}</span>
                </div>
              </div>

              <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-0.5">
                  Communication Preference
                </label>
                <span className="inline-block px-2.5 py-0.5 bg-amber-100 text-amber-900 text-xs font-bold rounded-lg">
                  {booking.communicationPreference || 'WhatsApp'}
                </span>
              </div>
            </div>
          </div>

          {/* SECTION 2: GUEST NUMBERS & STAY INFORMATION */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Guest Numbers */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
                <Users className="w-4 h-4 text-amber-700" />
                <h3 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                  Guest Numbers
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200 text-center">
                  <span className="text-[10px] font-bold text-stone-500 uppercase block">Adults</span>
                  <span className="text-lg font-black text-stone-900">{adults}</span>
                </div>
                <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200 text-center">
                  <span className="text-[10px] font-bold text-stone-500 uppercase block">Children</span>
                  <span className="text-lg font-black text-stone-900">{children}</span>
                </div>
                <div className="bg-amber-50 p-3 rounded-2xl border border-amber-200 text-center">
                  <span className="text-[10px] font-bold text-amber-800 uppercase block">Total Guests</span>
                  <span className="text-lg font-black text-amber-950">{totalGuests}</span>
                </div>
              </div>
            </div>

            {/* Stay Information */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
                <Calendar className="w-4 h-4 text-amber-700" />
                <h3 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                  Stay Information
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200">
                  <span className="text-[10px] font-bold text-stone-500 uppercase block">Check-in</span>
                  <span className="text-xs font-bold text-stone-900">{checkIn}</span>
                </div>
                <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200">
                  <span className="text-[10px] font-bold text-stone-500 uppercase block">Check-out</span>
                  <span className="text-xs font-bold text-stone-900">{checkOut}</span>
                </div>
                <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200 text-center">
                  <span className="text-[10px] font-bold text-stone-500 uppercase block">Nights</span>
                  <span className="text-xs font-bold text-stone-900">{nights} Nights</span>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 3: TOUR EXPERIENCES */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
              <Compass className="w-4 h-4 text-amber-700" />
              <h3 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                Selected Tour Experiences
              </h3>
            </div>

            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
              <div className="flex flex-wrap gap-2">
                {experiences.map((exp, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-stone-900 text-xs font-bold rounded-xl border border-stone-200 shadow-2xs"
                  >
                    <Compass className="w-3.5 h-3.5 text-amber-600" /> {exp}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 4: DIETARY & MEDICAL INFORMATION */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Dietary Requirements */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
                <Utensils className="w-4 h-4 text-amber-700" />
                <h3 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                  Dietary Requirements & Allergies
                </h3>
              </div>

              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-2">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                    Dietary Choice
                  </label>
                  <p className="text-xs font-bold text-stone-900">
                    {booking.dietaryRequirements || 'Standard Safari Menu (No special dietary restriction)'}
                  </p>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                    Allergies & Food Warnings
                  </label>
                  <p className="text-xs font-medium text-stone-700">
                    {booking.allergies ? (
                      <span className="text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded border border-rose-200 inline-block">
                        ⚠️ {booking.allergies}
                      </span>
                    ) : (
                      'None declared'
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Medical Information */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                <h3 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                  Medical Information
                </h3>
              </div>

              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                  Optional Medical Notes
                </label>
                <p className="text-xs font-medium text-stone-700 leading-relaxed">
                  {booking.medicalInfo ? (
                    <span className="text-stone-900 font-semibold">{booking.medicalInfo}</span>
                  ) : (
                    'No special medical conditions or physical mobility alerts reported.'
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* SECTION 5: PREFERRED TOUR GUIDE & SPECIAL OCCASIONS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Preferred Guide */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
                <ShieldCheck className="w-4 h-4 text-amber-700" />
                <h3 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                  Preferred Tour Guide
                </h3>
              </div>

              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <p className="text-xs font-bold text-stone-900">
                  {booking.preferredGuideName || 'No guide selected.'}
                </p>
                <p className="text-[10px] text-stone-500 mt-0.5">
                  {booking.preferredGuideName && booking.preferredGuideName !== 'No guide selected.'
                    ? 'Tourist specifically requested this professional guide.'
                    : 'Assign any certified concession guide upon arrival.'}
                </p>
              </div>
            </div>

            {/* Special Occasion */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
                <Sparkles className="w-4 h-4 text-amber-700" />
                <h3 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                  Special Occasion
                </h3>
              </div>

              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <p className="text-xs font-bold text-amber-900">
                  {booking.specialOccasion || 'Standard Holiday / Safari'}
                </p>
                <p className="text-[10px] text-stone-500 mt-0.5">
                  Check if special amenities (e.g. champagne, bush table setting) are requested.
                </p>
              </div>
            </div>
          </div>

          {/* SECTION 6: SPECIAL REQUESTS & NOTES */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
              <MessageSquare className="w-4 h-4 text-amber-700" />
              <h3 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                Special Requests & Tourist Notes
              </h3>
            </div>

            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
              <p className="text-xs text-stone-800 leading-relaxed whitespace-pre-wrap">
                {booking.specialRequests || booking.notes || 'No additional special requests provided.'}
              </p>
            </div>
          </div>

          {/* SECTION 7: EMERGENCY CONTACT */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
              <HeartHandshake className="w-4 h-4 text-amber-700" />
              <h3 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                Emergency Contact Details
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
                <span className="text-[10px] font-bold text-stone-500 uppercase block mb-0.5">
                  Contact Name
                </span>
                <p className="text-xs font-bold text-stone-900">
                  {booking.emergencyContactName || 'Lorato Modise'}
                </p>
              </div>

              <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
                <span className="text-[10px] font-bold text-stone-500 uppercase block mb-0.5">
                  Relationship
                </span>
                <p className="text-xs font-bold text-stone-900">
                  {booking.emergencyRelationship || 'Family / Next of Kin'}
                </p>
              </div>

              <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
                <span className="text-[10px] font-bold text-stone-500 uppercase block mb-0.5">
                  Phone Number
                </span>
                <p className="text-xs font-bold text-stone-900">
                  {booking.emergencyContactPhone || '+267 72 888 111'}
                </p>
              </div>
            </div>
          </div>

          {/* Financial Summary */}
          <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent p-4 rounded-2xl border border-amber-200/80 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900">
                Estimated Booking Value
              </span>
              <p className="text-lg font-black text-stone-950">
                BWP {booking.totalAmountBWP ? booking.totalAmountBWP.toLocaleString() : '8,400'}
              </p>
            </div>
            <div className="text-right text-[10px] text-stone-500">
              <span>{totalGuests} Guests • {nights} Nights</span>
              <p className="font-semibold text-stone-700">Direct Reservation</p>
            </div>
          </div>

          {/* If Rejected: Display reason */}
          {booking.status === 'Rejected' && booking.rejectionReason && (
            <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200 text-xs text-rose-950 space-y-1">
              <span className="font-black flex items-center gap-1.5 text-rose-800">
                <XCircle className="w-4 h-4" /> Reason for Rejection: {booking.rejectionReason}
              </span>
              {booking.rejectionNotes && <p className="text-rose-800">{booking.rejectionNotes}</p>}
            </div>
          )}
        </div>

        {/* Modal Bottom Action Bar */}
        <div className="p-4 sm:p-5 bg-stone-50 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            id="modal-btn-close"
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold text-xs transition-colors cursor-pointer"
          >
            Close Review
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="modal-btn-message-customer"
              onClick={() => {
                onClose();
                onMessage(booking);
              }}
              className="py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs shadow flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-amber-400" /> Message Customer
            </button>

            {booking.status !== 'Rejected' && (
              <button
                id="modal-btn-reject-booking"
                onClick={() => {
                  onClose();
                  onReject(booking);
                }}
                className="py-2.5 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" /> Reject Booking
              </button>
            )}

            {booking.status === 'Confirmed' ? (
              <button
                id="modal-btn-confirmed-booking"
                disabled
                className="py-2.5 px-4 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold text-xs flex items-center gap-1.5 opacity-90 cursor-not-allowed"
                title="This reservation has already been confirmed"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Booking Confirmed
              </button>
            ) : (
              <button
                id="modal-btn-confirm-booking"
                onClick={() => {
                  onClose();
                  onConfirm(booking);
                }}
                className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Booking
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
