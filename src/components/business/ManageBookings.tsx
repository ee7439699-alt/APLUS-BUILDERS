import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Eye,
  Search,
  Filter,
  User,
  Users,
  Clock,
  Check,
  X,
  AlertTriangle,
  Send,
  Building2,
  Mail,
  Phone,
  ShieldCheck,
  Compass,
} from 'lucide-react';
import { Booking, BookingStatus } from '../../types';
import { BookingReviewModal } from './BookingReviewModal';

interface ManageBookingsProps {
  bookings: Booking[];
  onUpdateBooking?: (
    bookingId: string,
    status: BookingStatus,
    rejectionReason?: string,
    rejectionNotes?: string
  ) => Promise<void>;
  onMessageCustomer?: (booking: Booking) => void;
}

const REJECTION_REASONS = [
  'Fully booked',
  'Experience unavailable',
  'Guide unavailable',
  'Accommodation unavailable',
  'Unable to accommodate dietary requirements',
  'Other',
];

const normalizeBooking = (b: any): Booking => {
  if (!b || typeof b !== 'object') {
    return {
      id: 'bk-' + Math.random().toString(36).substring(2, 9),
      touristUid: 'guest-anon',
      touristName: 'Unknown customer',
      touristEmail: 'Not specified',
      touristPhone: '+267 71 234 567',
      touristWhatsApp: '+267 71 234 567',
      nationality: 'Botswana',
      businessId: 'biz-001',
      businessName: 'Chobe Riverfront Game Lodge',
      category: 'Lodges',
      serviceName: 'Safari Experience',
      bookingDate: '2026-08-20',
      arrivalDate: '2026-08-20',
      guestsCount: 1,
      adultsCount: 1,
      childrenCount: 0,
      durationDays: 1,
      totalAmountBWP: 0,
      status: 'Pending Review',
      createdAt: new Date().toISOString(),
      preferredGuideName: 'No guide selected',
    };
  }

  const rawStatus = (b.status || b.bookingStatus || 'Pending Review').toString().trim();
  const normalizedStatus: BookingStatus =
    rawStatus.toLowerCase() === 'confirmed'
      ? 'Confirmed'
      : rawStatus.toLowerCase() === 'rejected'
      ? 'Rejected'
      : rawStatus.toLowerCase() === 'awaiting guest response' || rawStatus.toLowerCase() === 'awaiting response'
      ? 'Awaiting Guest Response'
      : rawStatus.toLowerCase() === 'completed'
      ? 'Completed'
      : rawStatus.toLowerCase() === 'cancelled'
      ? 'Cancelled'
      : 'Pending Review';

  return {
    ...b,
    id: String(b.id || ('bk-' + Math.random().toString(36).substring(2, 9))),
    touristUid: String(b.touristUid || b.uid || 'guest-anon'),
    touristName: String(b.touristName || b.customerName || 'Unknown customer'),
    touristEmail: String(b.touristEmail || b.customerEmail || 'Not specified'),
    touristPhone: String(b.touristPhone || b.phone || '+267 71 234 567'),
    touristWhatsApp: String(b.touristWhatsApp || b.whatsapp || b.touristPhone || '+267 71 234 567'),
    nationality: String(b.nationality || 'Botswana'),
    businessId: String(b.businessId || 'biz-001'),
    businessName: String(b.businessName || 'Chobe Riverfront Game Lodge'),
    category: String(b.category || 'Lodges'),
    serviceName: String(b.serviceName || b.experience || b.roomType || 'Safari Experience'),
    bookingDate: String(b.bookingDate || b.arrivalDate || '2026-08-20'),
    arrivalDate: String(b.arrivalDate || b.bookingDate || '2026-08-20'),
    departureDate: b.departureDate ? String(b.departureDate) : undefined,
    guestsCount: Number(b.guestsCount) || Number(b.adultsCount) || 1,
    adultsCount: Number(b.adultsCount) || (Number(b.guestsCount) ? Math.min(Number(b.guestsCount), 2) : 1),
    childrenCount: Number(b.childrenCount) || 0,
    durationDays: Number(b.durationDays) || 1,
    totalAmountBWP: Number(b.totalAmountBWP) || Number(b.amount) || 0,
    status: normalizedStatus,
    createdAt: String(b.createdAt || new Date().toISOString()),
    preferredGuideName: String(b.preferredGuideName || b.guideName || 'No guide selected'),
  };
};

export const ManageBookings: React.FC<ManageBookingsProps> = ({
  bookings: initialBookings,
  onUpdateBooking,
  onMessageCustomer,
}) => {
  const safeInitialList = Array.isArray(initialBookings)
    ? initialBookings.map(normalizeBooking)
    : [];

  const [bookingsList, setBookingsList] = useState<Booking[]>(safeInitialList);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Toast / Feedback States
  const [successToast, setSuccessToast] = useState<{ title: string; subtitle?: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal States
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [confirmingBooking, setConfirmingBooking] = useState<Booking | null>(null);
  const [rejectingBooking, setRejectingBooking] = useState<Booking | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [rejectionNotes, setRejectionNotes] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  // Direct Message Modal
  const [messagingBooking, setMessagingBooking] = useState<Booking | null>(null);
  const [messageText, setMessageText] = useState<string>('');
  const [chatThread, setChatThread] = useState<Array<{ sender: 'biz' | 'user'; text: string; time: string }>>([]);

  // Auto-dismiss success toast after 5 seconds
  React.useEffect(() => {
    if (successToast) {
      const timer = setTimeout(() => setSuccessToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [successToast]);

  // Auto-dismiss error toast after 6 seconds
  React.useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  // Sync if props update
  React.useEffect(() => {
    if (Array.isArray(initialBookings)) {
      setBookingsList(initialBookings.map(normalizeBooking));
    }
  }, [initialBookings]);

  // Handle Confirm Booking
  const handleConfirmAction = async () => {
    if (!confirmingBooking) return;
    
    // Prevent duplicate confirmations
    if (confirmingBooking.status === 'Confirmed') {
      setConfirmingBooking(null);
      setSuccessToast({
        title: 'Booking successfully confirmed.',
        subtitle: `Booking #${confirmingBooking.id} is already in Confirmed status.`,
      });
      return;
    }

    setIsUpdating(true);
    setErrorMessage(null);

    try {
      if (onUpdateBooking) {
        await onUpdateBooking(confirmingBooking.id, 'Confirmed');
      }

      const now = new Date();
      const confirmationDateStr = now.toISOString().split('T')[0];
      const confirmationTimeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const preferredChannel = confirmingBooking.communicationPreference || 'WhatsApp';

      // Immediately update local state to trigger instant re-render across dashboard
      setBookingsList((prev) =>
        prev.map((b) =>
          b.id === confirmingBooking.id
            ? {
                ...b,
                status: 'Confirmed',
                confirmationDate: confirmationDateStr,
                confirmationTime: confirmationTimeStr,
                confirmedAt: now.toISOString(),
                notificationDeliveredVia: preferredChannel,
              }
            : b
        )
      );

      // Close dialog automatically
      setConfirmingBooking(null);

      // Display required success notification
      setSuccessToast({
        title: 'Booking successfully confirmed.',
        subtitle: `Confirmation dispatched to ${confirmingBooking.touristName} via ${preferredChannel}. Dashboard refreshed.`,
      });
    } catch (err: any) {
      console.error('Failed to confirm booking:', err);
      const errMsg = err?.message || 'Unable to update booking. Firebase connection error or permission issue.';
      setErrorMessage(errMsg);
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle Reject Booking
  const handleRejectAction = async () => {
    if (!rejectingBooking || !rejectionReason) return;
    setIsUpdating(true);
    setErrorMessage(null);
    try {
      if (onUpdateBooking) {
        await onUpdateBooking(
          rejectingBooking.id,
          'Rejected',
          rejectionReason,
          rejectionNotes
        );
      }
      setBookingsList((prev) =>
        prev.map((b) =>
          b.id === rejectingBooking.id
            ? { ...b, status: 'Rejected', rejectionReason, rejectionNotes }
            : b
        )
      );
      setRejectingBooking(null);
      setRejectionReason('');
      setRejectionNotes('');
      setSuccessToast({
        title: 'Booking status updated to Rejected.',
        subtitle: `Tourist notified with reason: ${rejectionReason}`,
      });
    } catch (err: any) {
      console.error('Failed to reject booking:', err);
      setErrorMessage(err?.message || 'Unable to update booking. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Open Messaging
  const handleOpenMessage = (booking: Booking) => {
    if (onMessageCustomer) {
      onMessageCustomer(booking);
    } else {
      setMessagingBooking(booking);
      setChatThread([
        {
          sender: 'biz',
          text: `Dumela ${booking.touristName}! We have received your booking inquiry for ${booking.serviceName} (${booking.bookingDate}). How may we assist with your arrival preparations?`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setMessageText('');
    }
  };

  // Send Direct Message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !messagingBooking) return;
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatThread((prev) => [
      ...prev,
      { sender: 'biz', text: messageText.trim(), time: nowStr },
    ]);
    setMessageText('');
  };

  // Filter Bookings
  const filteredBookings = bookingsList.filter((b) => {
    if (!b) return false;
    const bStatus = (b.status || 'Pending Review').toString().trim();
    const filterLower = (selectedStatusFilter || 'all').toLowerCase();

    const matchesStatus =
      filterLower === 'all'
        ? true
        : filterLower === 'pending'
        ? bStatus.toLowerCase() === 'pending review' || bStatus.toLowerCase() === 'pending'
        : bStatus.toLowerCase() === filterLower;

    const queryLower = (searchQuery || '').trim().toLowerCase();
    if (!queryLower) return matchesStatus;

    const touristNameLower = (b.touristName || '').toLowerCase();
    const touristEmailLower = (b.touristEmail || '').toLowerCase();
    const serviceNameLower = (b.serviceName || '').toLowerCase();
    const businessNameLower = (b.businessName || '').toLowerCase();
    const categoryLower = (b.category || '').toLowerCase();
    const guideNameLower = (b.preferredGuideName || '').toLowerCase();
    const idLower = (b.id || '').toLowerCase();
    const occasionLower = (b.specialOccasion || '').toLowerCase();
    const notesLower = (b.notes || b.specialRequests || '').toLowerCase();

    const matchesSearch =
      touristNameLower.includes(queryLower) ||
      touristEmailLower.includes(queryLower) ||
      serviceNameLower.includes(queryLower) ||
      businessNameLower.includes(queryLower) ||
      categoryLower.includes(queryLower) ||
      guideNameLower.includes(queryLower) ||
      idLower.includes(queryLower) ||
      occasionLower.includes(queryLower) ||
      notesLower.includes(queryLower);

    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status?: BookingStatus | string) => {
    const safeStatus = (status || 'Pending Review').toString().trim();
    switch (safeStatus) {
      case 'Confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Confirmed
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
            <XCircle className="w-3 h-3 text-rose-600" /> Rejected
          </span>
        );
      case 'Awaiting Guest Response':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-300">
            <Clock className="w-3 h-3 text-indigo-600" /> Awaiting Guest Response
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-800 border border-slate-300">
            <Check className="w-3 h-3 text-slate-600" /> Completed
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-stone-100 text-stone-700 border border-stone-300">
            <X className="w-3 h-3 text-stone-500" /> Cancelled
          </span>
        );
      case 'Pending Review':
      case 'Pending':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
            <Clock className="w-3 h-3 text-amber-700" /> Pending Review
          </span>
        );
    }
  };

  const pendingCount = bookingsList.filter(
    (b) => (b.status || 'Pending Review') === 'Pending Review' || b.status === 'Pending'
  ).length;

  return (
    <div id="manage-tourist-bookings-section" className="space-y-6 animate-fade-in pb-12 relative">
      {/* Dynamic Success Notification Toast */}
      {successToast && (
        <div
          id="booking-action-success-toast"
          role="alert"
          aria-live="polite"
          className="bg-emerald-900 text-white px-5 py-4 rounded-2xl shadow-2xl border border-emerald-600 flex items-start justify-between gap-3 animate-fade-in"
        >
          <div className="flex items-start gap-3">
            <div className="p-1 bg-emerald-500/20 text-emerald-300 rounded-xl shrink-0 mt-0.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <p className="font-extrabold text-white text-sm tracking-tight">{successToast.title}</p>
              {successToast.subtitle && (
                <p className="text-xs text-emerald-200 mt-0.5 leading-relaxed">{successToast.subtitle}</p>
              )}
            </div>
          </div>
          <button
            id="btn-dismiss-success-toast"
            onClick={() => setSuccessToast(null)}
            className="p-1 text-emerald-300 hover:text-white rounded-lg hover:bg-emerald-800 transition-colors shrink-0 cursor-pointer"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Dynamic Error Notification Toast */}
      {errorMessage && (
        <div
          id="booking-action-error-toast"
          role="alert"
          aria-live="assertive"
          className="bg-rose-900 text-white px-5 py-4 rounded-2xl shadow-2xl border border-rose-600 flex items-start justify-between gap-3 animate-fade-in"
        >
          <div className="flex items-start gap-3">
            <div className="p-1 bg-rose-500/20 text-rose-300 rounded-xl shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5 text-rose-400" />
            </div>
            <div>
              <p className="font-extrabold text-white text-sm tracking-tight">Unable to update booking.</p>
              <p className="text-xs text-rose-200 mt-0.5 leading-relaxed">{errorMessage}</p>
            </div>
          </div>
          <button
            id="btn-dismiss-error-toast"
            onClick={() => setErrorMessage(null)}
            className="p-1 text-rose-300 hover:text-white rounded-lg hover:bg-rose-800 transition-colors shrink-0 cursor-pointer"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Reservations & Guests
            </span>
            {pendingCount > 0 && (
              <span className="bg-amber-500 text-stone-950 text-[10px] font-black px-2 py-0.5 rounded-full">
                {pendingCount} Pending Review
              </span>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Manage Tourist Bookings</h2>
          <p className="text-xs text-stone-400 mt-1">
            Review submitted tourist forms, verify guest preferences, confirm bookings, or communicate directly with travelers.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center gap-3 bg-stone-800/80 p-3 rounded-2xl border border-stone-700/60 shrink-0 text-xs">
          <div className="text-center px-3 border-r border-stone-700">
            <span className="text-stone-400 block text-[10px] font-bold uppercase">Total</span>
            <span className="text-base font-black text-white">{bookingsList.length}</span>
          </div>
          <div className="text-center px-3 border-r border-stone-700">
            <span className="text-amber-400 block text-[10px] font-bold uppercase">Pending</span>
            <span className="text-base font-black text-amber-400">{pendingCount}</span>
          </div>
          <div className="text-center px-3">
            <span className="text-emerald-400 block text-[10px] font-bold uppercase">Confirmed</span>
            <span className="text-base font-black text-emerald-400">
              {bookingsList.filter((b) => b.status === 'Confirmed').length}
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="search-bookings-input"
            type="text"
            placeholder="Search by tourist name, email, booking ID or service..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'All' },
            { id: 'pending', label: 'Pending Review' },
            { id: 'confirmed', label: 'Confirmed' },
            { id: 'rejected', label: 'Rejected' },
            { id: 'awaiting guest response', label: 'Awaiting Response' },
          ].map((tab) => (
            <button
              key={tab.id}
              id={`filter-tab-${tab.id.replace(/\s+/g, '-')}`}
              onClick={() => setSelectedStatusFilter(tab.id)}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                selectedStatusFilter === tab.id
                  ? 'bg-amber-600 text-stone-950 shadow-xs'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {filteredBookings.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-stone-200 shadow-xs space-y-3">
            <div className="p-4 bg-stone-100 rounded-full w-16 h-16 mx-auto flex items-center justify-center text-stone-400">
              <Calendar className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-stone-800 text-base">No bookings found</h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              No reservation requests match your current search and filter criteria.
            </p>
          </div>
        ) : (
          filteredBookings.map((b) => {
            const isPending = b.status === 'Pending Review' || b.status === 'Pending';
            const adults = b.adultsCount ?? (b.guestsCount ? Math.min(b.guestsCount, 2) : 1);
            const children = b.childrenCount ?? (b.guestsCount > 2 ? b.guestsCount - 2 : 0);

            return (
              <div
                key={b.id}
                id={`booking-card-${b.id}`}
                className={`bg-white rounded-3xl p-5 sm:p-6 border transition-all shadow-xs hover:shadow-md flex flex-col xl:flex-row xl:items-center justify-between gap-5 ${
                  isPending ? 'border-amber-300 ring-1 ring-amber-200/60 bg-amber-50/10' : 'border-stone-200'
                }`}
              >
                {/* Left: Booking Details */}
                <div className="space-y-2.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono font-bold bg-stone-100 text-stone-700 px-2.5 py-0.5 rounded-md border border-stone-200">
                      {b.id}
                    </span>
                    {getStatusBadge(b.status)}
                    {b.specialOccasion && (
                      <span className="text-[10px] font-bold bg-amber-50 text-amber-800 px-2 py-0.5 rounded border border-amber-200">
                        ✨ {b.specialOccasion}
                      </span>
                    )}
                    {b.allergies && (
                      <span className="text-[10px] font-bold bg-rose-50 text-rose-800 px-2 py-0.5 rounded border border-rose-200">
                        ⚠️ Allergy Alert
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-extrabold text-stone-900 text-base sm:text-lg leading-tight">
                      {b.serviceName || b.category + ' Reservation'}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 mt-1">
                      <span className="flex items-center gap-1 font-medium">
                        <User className="w-3.5 h-3.5 text-amber-600" />
                        <strong className="text-stone-900">{b.touristName}</strong>
                        {b.nationality && <span className="text-stone-400">({b.nationality})</span>}
                      </span>
                      <span className="flex items-center gap-1 text-stone-500">
                        <Mail className="w-3.5 h-3.5 text-stone-400" /> {b.touristEmail}
                      </span>
                      <span className="flex items-center gap-1 text-stone-500">
                        <Phone className="w-3.5 h-3.5 text-stone-400" /> {b.touristPhone || '+267 71 234 567'}
                      </span>
                    </div>
                  </div>

                  {/* Summary Chips */}
                  <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                    <div className="bg-stone-50 px-2.5 py-1 rounded-lg border border-stone-200 flex items-center gap-1.5 font-medium text-stone-700">
                      <Calendar className="w-3.5 h-3.5 text-amber-700" />
                      <span>
                        {b.arrivalDate || b.bookingDate} {b.departureDate ? `→ ${b.departureDate}` : `(${b.durationDays || 3} Nights)`}
                      </span>
                    </div>

                    <div className="bg-stone-50 px-2.5 py-1 rounded-lg border border-stone-200 flex items-center gap-1.5 font-medium text-stone-700">
                      <Users className="w-3.5 h-3.5 text-amber-700" />
                      <span>
                        {b.guestsCount} Guests ({adults} Adults{children > 0 ? `, ${children} Children` : ''})
                      </span>
                    </div>

                    <div className="bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 font-bold text-amber-950">
                      Total: BWP {(Number(b.totalAmountBWP) || 0).toLocaleString()}
                    </div>

                    {b.preferredGuideName && b.preferredGuideName !== 'No guide selected.' && (
                      <div className="bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 text-emerald-900 font-semibold flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        Guide: {b.preferredGuideName}
                      </div>
                    )}
                  </div>

                  {/* Rejection Reason Notice if Rejected */}
                  {b.status === 'Rejected' && b.rejectionReason && (
                    <div className="text-xs text-rose-700 bg-rose-50 p-2 rounded-xl border border-rose-200 mt-1">
                      <strong>Decline Reason:</strong> {b.rejectionReason} {b.rejectionNotes ? `(${b.rejectionNotes})` : ''}
                    </div>
                  )}
                </div>

                {/* Right: The 4 Responsive Action Buttons */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 pt-2 xl:pt-0 border-t xl:border-t-0 border-stone-100">
                  {/* 1. View Booking (Read-Only Review) */}
                  <button
                    id={`btn-view-booking-${b.id}`}
                    onClick={() => setReviewBooking(b)}
                    className="flex-1 sm:flex-none py-2.5 px-3.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl shadow flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title="Open Tourist's Submitted Form in Read-Only Mode"
                  >
                    <Eye className="w-3.5 h-3.5 text-amber-400" /> View Booking
                  </button>

                  {/* 2. Message Customer */}
                  <button
                    id={`btn-message-customer-${b.id}`}
                    onClick={() => handleOpenMessage(b)}
                    className="flex-1 sm:flex-none py-2.5 px-3.5 bg-stone-100 hover:bg-stone-200 text-stone-900 text-xs font-bold rounded-xl border border-stone-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title="Open chat with this tourist"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-stone-600" /> Message Customer
                  </button>

                  {/* 3. Confirm Booking / Confirmed Status */}
                  {b.status === 'Confirmed' ? (
                    <button
                      id={`btn-confirmed-booking-${b.id}`}
                      disabled
                      className="flex-1 sm:flex-none py-2.5 px-3.5 bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 opacity-90 cursor-not-allowed"
                      title="This reservation is already confirmed"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Booking Confirmed
                    </button>
                  ) : (
                    <button
                      id={`btn-confirm-booking-${b.id}`}
                      onClick={() => setConfirmingBooking(b)}
                      className="flex-1 sm:flex-none py-2.5 px-3.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      title="Confirm this reservation"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Booking
                    </button>
                  )}

                  {/* 4. Reject Booking */}
                  {b.status !== 'Rejected' && (
                    <button
                      id={`btn-reject-booking-${b.id}`}
                      onClick={() => {
                        setRejectingBooking(b);
                        setRejectionReason('');
                        setRejectionNotes('');
                      }}
                      className="flex-1 sm:flex-none py-2.5 px-3.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      title="Decline this reservation"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject Booking
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ---------------------------------------------------- */}
      {/* 1. VIEW BOOKING MODAL (READ-ONLY REVIEW) */}
      {/* ---------------------------------------------------- */}
      {reviewBooking && (
        <BookingReviewModal
          booking={reviewBooking}
          onClose={() => setReviewBooking(null)}
          onConfirm={(b) => {
            setReviewBooking(null);
            setConfirmingBooking(b);
          }}
          onReject={(b) => {
            setReviewBooking(null);
            setRejectingBooking(b);
            setRejectionReason('');
            setRejectionNotes('');
          }}
          onMessage={(b) => {
            setReviewBooking(null);
            handleOpenMessage(b);
          }}
        />
      )}

      {/* ---------------------------------------------------- */}
      {/* 2. CONFIRM BOOKING DIALOG */}
      {/* ---------------------------------------------------- */}
      {confirmingBooking && (
        <div
          id="confirm-booking-dialog-overlay"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
          onClick={() => setConfirmingBooking(null)}
        >
          <div
            id="confirm-booking-dialog-box"
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-stone-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-100 text-emerald-700 rounded-2xl shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-stone-900 leading-tight">
                  Confirm This Booking?
                </h3>
                <p className="text-xs text-stone-500">
                  Ref #{confirmingBooking.id} • {confirmingBooking.touristName}
                </p>
              </div>
            </div>

            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-1.5 text-xs text-stone-700">
              <div className="flex justify-between">
                <span className="text-stone-500">Service:</span>
                <span className="font-bold text-stone-900">{confirmingBooking.serviceName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Dates:</span>
                <span className="font-bold text-stone-900">
                  {confirmingBooking.arrivalDate || confirmingBooking.bookingDate} ({confirmingBooking.guestsCount} Guests)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Total Amount:</span>
                <span className="font-bold text-amber-900">
                  BWP {(Number(confirmingBooking.totalAmountBWP) || 0).toLocaleString()}
                </span>
              </div>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              Are you sure you want to confirm this booking? This will update the status to <strong>Confirmed</strong> and automatically notify the tourist.
            </p>

            <div className="flex items-center gap-2 pt-2">
              <button
                id="btn-dialog-cancel-confirm"
                onClick={() => setConfirmingBooking(null)}
                disabled={isUpdating}
                className="w-1/2 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                No
              </button>
              <button
                id="btn-dialog-execute-confirm"
                onClick={handleConfirmAction}
                disabled={isUpdating}
                className="w-1/2 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> {isUpdating ? 'Confirming...' : 'Yes, Confirm Booking'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 3. REJECT BOOKING REASON MODAL */}
      {/* ---------------------------------------------------- */}
      {rejectingBooking && (
        <div
          id="reject-booking-dialog-overlay"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
          onClick={() => setRejectingBooking(null)}
        >
          <div
            id="reject-booking-dialog-box"
            className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-stone-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-rose-100 text-rose-700 rounded-2xl shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-stone-900 leading-tight">
                  Decline Booking Request
                </h3>
                <p className="text-xs text-stone-500">
                  Ref #{rejectingBooking.id} • {rejectingBooking.touristName}
                </p>
              </div>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              Please select a required reason for declining this reservation. The reason will be provided to the tourist in their status update.
            </p>

            {/* Predefined Reasons Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-900 block">
                Select Rejection Reason <span className="text-rose-600">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {REJECTION_REASONS.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setRejectionReason(reason)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold text-left border transition-all cursor-pointer ${
                      rejectionReason === reason
                        ? 'bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-300 font-bold'
                        : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-700'
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Specific Notes */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-900 block">
                Additional Notes / Suggested Alternative Dates (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="e.g. We are fully booked for August 20-23, but have open suites available starting August 25."
                value={rejectionNotes}
                onChange={(e) => setRejectionNotes(e.target.value)}
                className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                id="btn-dialog-cancel-reject"
                onClick={() => setRejectingBooking(null)}
                disabled={isUpdating}
                className="w-1/2 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Keep Booking
              </button>
              <button
                id="btn-dialog-execute-reject"
                onClick={handleRejectAction}
                disabled={!rejectionReason || isUpdating}
                className={`w-1/2 py-2.5 text-white text-xs font-bold rounded-xl shadow flex items-center justify-center gap-1.5 transition-colors ${
                  rejectionReason && !isUpdating
                    ? 'bg-rose-600 hover:bg-rose-500 cursor-pointer'
                    : 'bg-stone-300 cursor-not-allowed text-stone-500'
                }`}
              >
                <XCircle className="w-4 h-4" /> Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 4. DIRECT MESSAGE MODAL (FALLBACK DIALOG) */}
      {/* ---------------------------------------------------- */}
      {messagingBooking && (
        <div
          id="direct-message-modal-overlay"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
          onClick={() => setMessagingBooking(null)}
        >
          <div
            id="direct-message-modal-box"
            className="bg-white rounded-3xl max-w-lg w-full p-5 space-y-4 shadow-2xl border border-stone-200 flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-stone-200 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-100 text-amber-800 rounded-xl">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-stone-900 text-base leading-tight">
                    Chat with {messagingBooking.touristName}
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    Booking #{messagingBooking.id} • {messagingBooking.serviceName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setMessagingBooking(null)}
                className="p-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto space-y-3 p-2 bg-stone-50 rounded-2xl border border-stone-100 min-h-[220px] max-h-[300px]">
              {chatThread.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${msg.sender === 'biz' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === 'biz'
                        ? 'bg-amber-600 text-stone-950 font-medium rounded-br-none shadow-xs'
                        : 'bg-white text-stone-800 border border-stone-200 rounded-bl-none shadow-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-stone-400 mt-0.5 px-1 font-mono">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Input */}
            <form onSubmit={handleSendMessage} className="flex gap-2 shrink-0">
              <input
                type="text"
                placeholder="Type reply to customer..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="flex-1 py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:border-amber-500 focus:bg-white"
              />
              <button
                type="submit"
                disabled={!messageText.trim()}
                className="py-2.5 px-4 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-stone-950 font-bold text-xs rounded-xl shadow flex items-center gap-1 transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Send
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
