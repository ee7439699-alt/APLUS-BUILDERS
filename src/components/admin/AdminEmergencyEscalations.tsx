import React, { useState } from 'react';
import {
  ShieldAlert,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Phone,
  MessageSquare,
  AlertTriangle,
  Building2,
  User,
  Eye,
  Send,
  X,
  Radio,
} from 'lucide-react';
import { EmergencyEscalation, BusinessListing } from '../../types';
import { logAuditEvent } from '../../services/adminService';

interface AdminEmergencyEscalationsProps {
  escalations: EmergencyEscalation[];
  businesses: BusinessListing[];
  onUpdateStatus?: (id: string, status: 'Unresolved' | 'In Progress' | 'Resolved', notes?: string) => Promise<void>;
  onResolve?: (id: string, notes?: string) => Promise<void>;
  onRefresh?: (retryAttempt?: number) => Promise<void>;
}

export const AdminEmergencyEscalations: React.FC<AdminEmergencyEscalationsProps> = ({
  escalations = [],
  businesses = [],
  onUpdateStatus,
}) => {
  const [localEscalations, setLocalEscalations] = useState<EmergencyEscalation[]>(escalations);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedBusiness, setSelectedBusiness] = useState<string>('all');
  const [inspectItem, setInspectItem] = useState<EmergencyEscalation | null>(null);
  const [resolutionText, setResolutionText] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  React.useEffect(() => {
    setLocalEscalations(escalations);
  }, [escalations]);

  const filtered = localEscalations.filter((e) => {
    const matchesSearch =
      e.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.guestName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.message.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = selectedStatus === 'all' || e.status === selectedStatus;
    const matchesBiz = selectedBusiness === 'all' || e.businessId === selectedBusiness;
    return matchesSearch && matchesStatus && matchesBiz;
  });

  const handleUpdateStatus = async (id: string, newStatus: 'Unresolved' | 'In Progress' | 'Resolved') => {
    setLocalEscalations((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );

    if (inspectItem && inspectItem.id === id) {
      setInspectItem({ ...inspectItem, status: newStatus });
    }

    if (onUpdateStatus) {
      await onUpdateStatus(id, newStatus, resolutionText);
    }

    logAuditEvent({
      actorName: 'Emergency Response Admin',
      actorEmail: 'emergency@tourbots.co.bw',
      actorRole: 'Customer Support',
      actionType: 'UPDATE_EMERGENCY_STATUS',
      targetEntity: 'EmergencyEscalation',
      targetId: id,
      details: `Updated emergency status to ${newStatus}. Resolution: ${resolutionText || 'Standard Triage'}`,
      status: newStatus === 'Resolved' ? 'Success' : 'Warning',
    });

    setToastMessage(`Incident status updated to ${newStatus}.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSimulateWhatsAppDispatch = (esc: EmergencyEscalation) => {
    const msg = `🚨 *TOURBOTS EMERGENCY DISPATCH*\n• Incident: ${esc.subject}\n• Concession: ${esc.businessName}\n• Guest: ${esc.guestName || 'Guest'}\n• Details: ${esc.message}\n• Action Required: Please acknowledge dispatch team.`;
    const targetUrl = `https://wa.me/26771000000?text=${encodeURIComponent(msg)}`;
    window.open(targetUrl, '_blank');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-950 via-rose-900 to-stone-900 text-white rounded-3xl p-6 sm:p-8 border border-rose-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              Module 09 • Live Emergency Ops
            </span>
            <span className="text-xs text-rose-200/70 font-semibold">• Medevac & Concession Triage</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Emergency & Incident Escalations Desk
          </h1>
          <p className="text-xs text-rose-200/80 mt-0.5 max-w-xl">
            Real-time critical incidents, bush medical emergencies, lost safari property, and rapid WhatsApp operator dispatch.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-black/40 backdrop-blur-xs p-3.5 rounded-2xl border border-rose-700/50">
          <Clock className="w-6 h-6 text-rose-400" />
          <div>
            <p className="text-[10px] text-rose-300 font-bold uppercase">Average Response Time</p>
            <p className="text-xl font-black text-white">8.4 mins</p>
          </div>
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
            placeholder="Search emergencies by subject, lodge, or guest..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
          >
            <option value="all">All Incident Statuses</option>
            <option value="Unresolved">Unresolved (Critical)</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select
            value={selectedBusiness}
            onChange={(e) => setSelectedBusiness(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
          >
            <option value="all">All Concessions</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.businessName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Incident Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((esc) => (
          <div
            key={esc.id}
            className={`rounded-3xl p-5 border shadow-xs flex flex-col justify-between space-y-4 transition-all ${
              esc.status === 'Resolved'
                ? 'bg-white border-stone-200'
                : esc.status === 'In Progress'
                ? 'bg-amber-50/50 border-amber-300'
                : 'bg-rose-50/70 border-rose-300'
            }`}
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                      esc.status === 'Resolved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : esc.status === 'In Progress'
                        ? 'bg-amber-200 text-amber-900'
                        : 'bg-rose-600 text-white animate-pulse'
                    }`}
                  >
                    {esc.status}
                  </span>
                  <h3 className="font-bold text-stone-900 text-base mt-2">{esc.subject}</h3>
                  <p className="text-xs text-stone-500">{esc.businessName} • {new Date(esc.submittedAt || esc.createdAt || Date.now()).toLocaleString()}</p>
                </div>
                {(esc.callbackNumber || esc.guestPhone) && (
                  <a
                    href={`tel:${esc.callbackNumber || esc.guestPhone}`}
                    className="p-2 rounded-xl bg-stone-900 text-white hover:bg-stone-800 transition-colors"
                    title="Call Caller"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <div className="my-3 p-3.5 bg-white rounded-2xl border border-stone-200/80 text-xs text-stone-700 space-y-1.5">
                <p><strong>Guest / Reporter:</strong> {esc.guestName || 'Anonymous'}</p>
                {esc.lodgeOrRoomNumber && <p><strong>Chalet / Tent:</strong> {esc.lodgeOrRoomNumber}</p>}
                <p className="text-stone-600">{esc.message}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-stone-200/60 flex items-center justify-between gap-2">
              <button
                onClick={() => handleSimulateWhatsAppDispatch(esc)}
                className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
              >
                <Radio className="w-3.5 h-3.5" /> Dispatch WhatsApp Duty
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setInspectItem(esc)}
                  className="py-1.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl"
                >
                  Triage
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Triage & Resolution Modal */}
      {inspectItem && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-stone-900 text-lg">Incident Triage Dossier</h3>
              </div>
              <button
                onClick={() => setInspectItem(null)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-stone-700">
              <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 space-y-1 text-rose-950">
                <p className="font-bold text-base">{inspectItem.subject}</p>
                <p><strong>Lodge / Concession:</strong> {inspectItem.businessName}</p>
                <p><strong>Caller:</strong> {inspectItem.guestName || 'Anonymous'} ({inspectItem.callbackNumber || inspectItem.guestPhone || 'No phone'})</p>
                <p className="mt-2 text-stone-700 bg-white p-3 rounded-xl border border-rose-200">{inspectItem.message}</p>
              </div>

              <div>
                <label className="font-bold text-stone-800 block mb-1">Resolution Summary & Operational Notes:</label>
                <textarea
                  rows={3}
                  value={resolutionText}
                  onChange={(e) => setResolutionText(e.target.value)}
                  placeholder="e.g., Medevac dispatched from Maun airstrip; Guest treated for dehydration; Incident closed."
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <p className="font-bold text-stone-800">Update Incident Status:</p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateStatus(inspectItem.id, 'Unresolved')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold ${
                      inspectItem.status === 'Unresolved' ? 'bg-rose-600 text-white' : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    Unresolved
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(inspectItem.id, 'In Progress')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold ${
                      inspectItem.status === 'In Progress' ? 'bg-amber-600 text-white' : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    In Progress
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(inspectItem.id, 'Resolved')}
                    className={`py-2 px-4 rounded-xl text-xs font-bold ${
                      inspectItem.status === 'Resolved' ? 'bg-emerald-600 text-white' : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                onClick={() => setInspectItem(null)}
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
