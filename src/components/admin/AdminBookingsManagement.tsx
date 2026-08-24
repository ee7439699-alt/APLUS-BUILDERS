import React, { useState } from 'react';
import {
  Calendar,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  User,
  Building2,
  Phone,
  Mail,
  MapPin,
  FileText,
  X,
  AlertTriangle,
  Download,
} from 'lucide-react';
import { Booking, BusinessListing } from '../../types';
import { logAuditEvent } from '../../services/adminService';

interface AdminBookingsManagementProps {
  bookings: Booking[];
  businesses: BusinessListing[];
  onUpdateBookingStatus?: (bookingId: string, status: Booking['status']) => Promise<void>;
  onUpdateBooking?: (bookingId: any, status: any, reason?: any, notes?: any) => Promise<void>;
  onRefresh?: (retryAttempt?: number) => Promise<void>;
}

export const AdminBookingsManagement: React.FC<AdminBookingsManagementProps> = ({
  bookings = [],
  businesses = [],
  onUpdateBookingStatus,
  onUpdateBooking,
  onRefresh,
}) => {
  const [localBookings, setLocalBookings] = useState<Booking[]>(bookings);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedBusiness, setSelectedBusiness] = useState<string>('all');
  const [inspectBooking, setInspectBooking] = useState<Booking | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  React.useEffect(() => {
    setLocalBookings(bookings);
  }, [bookings]);

  const filteredBookings = localBookings.filter((b) => {
    const matchesSearch =
      b.touristName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.touristEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.businessName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = selectedStatus === 'all' || b.status === selectedStatus;
    const matchesBusiness = selectedBusiness === 'all' || b.businessId === selectedBusiness;

    return matchesSearch && matchesStatus && matchesBusiness;
  });

  const handleStatusChange = async (bookingId: string, newStatus: Booking['status']) => {
    setLocalBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
    );

    if (inspectBooking && inspectBooking.id === bookingId) {
      setInspectBooking({ ...inspectBooking, status: newStatus });
    }

    if (onUpdateBookingStatus) {
      await onUpdateBookingStatus(bookingId, newStatus);
    }

    logAuditEvent({
      actorName: 'Administrative Control',
      actorEmail: 'admin@tourbots.com',
      actorRole: 'Business Administrator',
      actionType: 'UPDATE_BOOKING_STATUS',
      targetEntity: 'Booking',
      targetId: bookingId,
      details: `Admin status override for booking ${bookingId} to ${newStatus}.`,
      status: 'Success',
    });

    setToastMessage(`Booking status updated to ${newStatus}.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const exportCSV = () => {
    const headers = ['Booking ID', 'Lodge/Concession', 'Tourist Name', 'Email', 'Date', 'Guests', 'Amount BWP', 'Status'];
    const rows = filteredBookings.map((b) => [
      b.id,
      `"${b.businessName}"`,
      `"${b.touristName}"`,
      b.touristEmail,
      b.bookingDate,
      b.guestsCount,
      b.totalAmountBWP,
      b.status,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `tourbots_bookings_master_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Module 04
            </span>
            <span className="text-xs text-stone-500 font-semibold">• Master Reservation Oversight</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Bookings & Reservations Master Ledger
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Monitor and manage all lodge stays, mokoro excursions, safari game drives, and boat cruises across Botswana.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export Bookings CSV
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by tourist name, booking ref, email, or lodge..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={selectedBusiness}
            onChange={(e) => setSelectedBusiness(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
          >
            <option value="all">All Concessions & Lodges</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.businessName}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Pending Review">Pending Review</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-stone-700">
            <thead className="bg-stone-50 text-stone-500 font-bold border-b border-stone-200 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Booking Ref & Date</th>
                <th className="py-3 px-4">Lodge / Concession</th>
                <th className="py-3 px-4">Tourist / Guest</th>
                <th className="py-3 px-4">Guests & Plan</th>
                <th className="py-3 px-4">Amount (BWP)</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredBookings.map((b) => (
                <tr key={b.id} className="hover:bg-stone-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-stone-900 font-mono text-xs">{b.id}</p>
                    <p className="text-[11px] text-stone-400">{b.bookingDate}</p>
                  </td>

                  <td className="py-3.5 px-4">
                    <p className="font-bold text-stone-900">{b.businessName}</p>
                    <p className="text-[11px] text-stone-500">{b.serviceName || 'Lodge Stay & Safari'}</p>
                  </td>

                  <td className="py-3.5 px-4">
                    <p className="font-bold text-stone-900">{b.touristName}</p>
                    <p className="text-[11px] text-stone-400">{b.touristEmail}</p>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-stone-800">{b.guestsCount} Guests</span>
                    {b.stayType && <p className="text-[10px] text-stone-500">{b.stayType}</p>}
                  </td>

                  <td className="py-3.5 px-4 font-black text-emerald-700 text-sm">
                    P{b.totalAmountBWP.toLocaleString()}
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        b.status === 'Confirmed' || b.status === 'Completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : b.status === 'Pending Review' || b.status === 'Pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setInspectBooking(b)}
                      className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                      title="Inspect Full Booking Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Details Modal */}
      {inspectBooking && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold text-stone-900 text-lg">Booking Dossier Ref: {inspectBooking.id}</h3>
              </div>
              <button
                onClick={() => setInspectBooking(null)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-stone-700">
              <div className="grid grid-cols-2 gap-3 p-4 bg-stone-50 rounded-2xl border border-stone-200">
                <div>
                  <p className="text-[10px] text-stone-400 uppercase font-bold">Concession / Operator</p>
                  <p className="font-bold text-stone-900 text-sm">{inspectBooking.businessName}</p>
                </div>
                <div>
                  <p className="text-[10px] text-stone-400 uppercase font-bold">Booking Date / Schedule</p>
                  <p className="font-bold text-stone-900">{inspectBooking.bookingDate}</p>
                </div>
                <div>
                  <p className="text-[10px] text-stone-400 uppercase font-bold">Lead Guest Name</p>
                  <p className="font-bold text-stone-900">{inspectBooking.touristName}</p>
                  <p className="text-[11px] text-stone-500">{inspectBooking.touristEmail}</p>
                </div>
                <div>
                  <p className="text-[10px] text-stone-400 uppercase font-bold">Contact Number</p>
                  <p className="font-bold text-stone-900">{inspectBooking.touristPhone || 'On File'}</p>
                </div>
              </div>

              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-emerald-800 uppercase font-bold">Total Booking Valuation</p>
                  <p className="text-xl font-black text-emerald-900">P{inspectBooking.totalAmountBWP.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-stone-500 font-bold uppercase">Current Status</p>
                  <span className="font-extrabold text-sm text-stone-900">{inspectBooking.status}</span>
                </div>
              </div>

              {inspectBooking.specialRequests && (
                <div>
                  <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider mb-1">Special Guest Requests</h4>
                  <p className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-stone-600">
                    {inspectBooking.specialRequests}
                  </p>
                </div>
              )}

              {/* Admin Status Override Controls */}
              <div className="pt-3 border-t border-stone-100 space-y-2">
                <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider">
                  Administrative Status Override
                </h4>
                <div className="flex flex-wrap gap-2">
                  {(['Confirmed', 'Pending Review', 'Completed', 'Cancelled', 'Rejected'] as Booking['status'][]).map((st) => (
                    <button
                      key={st}
                      onClick={() => handleStatusChange(inspectBooking.id, st)}
                      className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
                        inspectBooking.status === st
                          ? 'bg-stone-900 text-white shadow-xs'
                          : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                onClick={() => setInspectBooking(null)}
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
