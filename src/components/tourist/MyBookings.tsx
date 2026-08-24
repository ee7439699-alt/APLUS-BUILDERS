import React from 'react';
import { Calendar, Clock, MapPin, CheckCircle2, AlertCircle, XCircle, MessageSquare } from 'lucide-react';
import { Booking } from '../../types';

interface MyBookingsProps {
  bookings: Booking[];
  onCancelBooking: (bookingId: string) => void;
  onContactOperator: (businessId: string) => void;
}

export const MyBookings: React.FC<MyBookingsProps> = ({
  bookings,
  onCancelBooking,
  onContactOperator,
}) => {
  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Tourist Itinerary
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">My Safari Bookings</h2>
        <p className="text-xs text-stone-400 mt-1">
          Track upcoming safari reservations, contact operators, or manage dates.
        </p>
      </div>

      <div className="space-y-4">
        {bookings.map((b) => (
          <div
            key={b.id}
            className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold text-stone-400 bg-stone-100 px-2 py-0.5 rounded">
                  ID: {b.id}
                </span>
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                    b.status === 'Confirmed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : b.status === 'Rejected'
                      ? 'bg-rose-100 text-rose-800'
                      : b.status === 'Awaiting Guest Response'
                      ? 'bg-indigo-100 text-indigo-800'
                      : b.status === 'Completed'
                      ? 'bg-slate-100 text-slate-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {b.status === 'Confirmed' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {b.status === 'Rejected' && <XCircle className="w-3.5 h-3.5" />}
                  {b.status === 'Awaiting Guest Response' && <Clock className="w-3.5 h-3.5" />}
                  {(b.status === 'Pending Review' || b.status === 'Pending') && <AlertCircle className="w-3.5 h-3.5" />}
                  {b.status}
                </span>
              </div>

              <h3 className="font-bold text-stone-900 text-lg leading-tight">
                {b.businessName}
              </h3>
              <p className="text-xs text-stone-600 font-semibold">{b.serviceName}</p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500 pt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-600" /> {b.arrivalDate || b.bookingDate} {b.departureDate ? `→ ${b.departureDate}` : ''}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-stone-400" /> {b.durationDays} Day(s)
                </span>
                <span className="font-bold text-stone-900">
                  Total: BWP {(Number(b.totalAmountBWP) || 0).toLocaleString()}
                </span>
              </div>

              {b.status === 'Rejected' && b.rejectionReason && (
                <p className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                  <strong>Declined:</strong> {b.rejectionReason} {b.rejectionNotes ? `– ${b.rejectionNotes}` : ''}
                </p>
              )}

              {b.notes && (
                <p className="text-xs text-stone-500 italic bg-stone-50 p-2 rounded-lg">
                  Note: {b.notes}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2 shrink-0">
              <button
                onClick={() => onContactOperator(b.businessId)}
                className="py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Message Operator
              </button>

              {(b.status === 'Pending' || b.status === 'Pending Review') && (
                <button
                  onClick={() => onCancelBooking(b.id)}
                  className="py-2.5 px-3 bg-stone-100 hover:bg-rose-50 text-rose-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" /> Cancel
                </button>
              )}
            </div>
          </div>
        ))}

        {bookings.length === 0 && (
          <div className="text-center py-12 bg-white rounded-3xl border border-stone-200 p-6 space-y-2">
            <Calendar className="w-10 h-10 text-stone-300 mx-auto" />
            <h4 className="font-bold text-stone-800">No Bookings Found</h4>
            <p className="text-xs text-stone-500">Explore businesses and book your safari experience!</p>
          </div>
        )}
      </div>
    </div>
  );
};
