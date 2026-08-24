import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  PhoneCall,
  User,
  Home,
  MessageSquare,
  Filter,
  Check,
  Hourglass,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import {
  EmergencyEscalation,
  EmergencyEscalationAnalytics,
  EmergencyEscalationSubject,
} from '../../../types';
import {
  getEmergencyEscalations,
  getEmergencyEscalationAnalytics,
  updateEmergencyEscalationStatus,
} from '../../../services/firestoreService';

interface EmergencyAssistanceAnalyticsSectionProps {
  businessId: string;
}

export const EmergencyAssistanceAnalyticsSection: React.FC<EmergencyAssistanceAnalyticsSectionProps> = ({
  businessId,
}) => {
  const [analytics, setAnalytics] = useState<EmergencyEscalationAnalytics | null>(null);
  const [escalations, setEscalations] = useState<EmergencyEscalation[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Unresolved' | 'In Progress' | 'Resolved'>('All');
  const [selectedEscalation, setSelectedEscalation] = useState<EmergencyEscalation | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [dataList, stats] = await Promise.all([
        getEmergencyEscalations(businessId),
        getEmergencyEscalationAnalytics(businessId),
      ]);
      setEscalations(dataList);
      setAnalytics(stats);
    } catch (e) {
      console.error('Failed to load emergency escalation analytics:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [businessId]);

  const handleUpdateStatus = async (
    id: string,
    newStatus: 'Unresolved' | 'In Progress' | 'Resolved'
  ) => {
    try {
      await updateEmergencyEscalationStatus(
        id,
        newStatus,
        resolutionNotes.trim() ? resolutionNotes.trim() : undefined
      );
      setActionSuccessMsg(`Escalation status updated to ${newStatus}`);
      setSelectedEscalation(null);
      setResolutionNotes('');
      await loadData();
      setTimeout(() => setActionSuccessMsg(''), 3000);
    } catch (e) {
      console.error('Failed to update escalation status:', e);
    }
  };

  const filteredEscalations = escalations.filter((e) => {
    if (statusFilter === 'All') return true;
    return e.status === statusFilter;
  });

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-rose-600 text-white rounded-2xl shadow-xs">
              <ShieldAlert className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-xl font-extrabold text-stone-900">
                Emergency & Guest Assistance Analytics
              </h3>
              <p className="text-xs text-stone-500">
                Monitor urgent guest messages, response times, escalation resolution, and category breakdown.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="p-2.5 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-2xl flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {actionSuccessMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
        {/* Total Emergency Messages */}
        <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-1">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-[11px] font-bold">Total Messages</span>
            <MessageSquare className="w-4 h-4 text-stone-600" />
          </div>
          <p className="text-2xl font-black text-stone-900">{analytics?.totalMessages || 0}</p>
          <p className="text-[10px] text-stone-400">All guest messages</p>
        </div>

        {/* Unresolved Cases */}
        <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200 space-y-1">
          <div className="flex items-center justify-between text-rose-800">
            <span className="text-[11px] font-bold">Unresolved</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-black text-rose-900">{analytics?.unresolvedCount || 0}</p>
          <p className="text-[10px] text-rose-700 font-medium">Pending action</p>
        </div>

        {/* In Progress */}
        <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 space-y-1">
          <div className="flex items-center justify-between text-amber-800">
            <span className="text-[11px] font-bold">In Progress</span>
            <Hourglass className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-amber-900">{analytics?.inProgressCount || 0}</p>
          <p className="text-[10px] text-amber-700 font-medium">Duty team active</p>
        </div>

        {/* Resolved Cases */}
        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 space-y-1">
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-[11px] font-bold">Resolved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-900">{analytics?.resolvedCount || 0}</p>
          <p className="text-[10px] text-emerald-700 font-medium">Completed cases</p>
        </div>

        {/* Average Response Time */}
        <div className="bg-blue-50 p-4 rounded-2xl border border-blue-200 space-y-1">
          <div className="flex items-center justify-between text-blue-800">
            <span className="text-[11px] font-bold">Avg Response</span>
            <Clock className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-blue-900">
            {analytics?.avgResponseTimeMinutes || 8} <span className="text-xs font-bold">min</span>
          </p>
          <p className="text-[10px] text-blue-700 font-medium">Duty response speed</p>
        </div>
      </div>

      {/* Categories Breakdown */}
      <div className="bg-stone-50/80 p-5 rounded-2xl border border-stone-200 space-y-3">
        <h4 className="font-extrabold text-stone-900 text-xs uppercase tracking-wider">
          Emergency Category Breakdown
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {analytics?.categoryBreakdown.map((item) => (
            <div
              key={item.subject}
              className="bg-white p-3 rounded-xl border border-stone-200 flex flex-col justify-between"
            >
              <span className="text-xs font-bold text-stone-800 line-clamp-1">{item.subject}</span>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-lg font-black text-stone-900">{item.count}</span>
                <span className="text-[10px] font-bold text-stone-500">{item.percentage}%</span>
              </div>
              <div className="w-full bg-stone-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div
                  className={`h-full ${
                    item.subject === 'Medical Emergency' || item.subject === 'Safety Concern'
                      ? 'bg-rose-500'
                      : 'bg-amber-500'
                  }`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Escalation Log Table / Feed */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h4 className="font-extrabold text-stone-900 text-sm flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-stone-600" /> Message Log & Case Management
          </h4>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl text-xs font-bold">
            {(['All', 'Unresolved', 'In Progress', 'Resolved'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`py-1 px-3 rounded-lg transition-all cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* List of Escalations */}
        <div className="space-y-3">
          {filteredEscalations.map((esc) => {
            const isSelected = selectedEscalation?.id === esc.id;
            return (
              <div
                key={esc.id}
                className={`p-4 rounded-2xl border transition-all ${
                  esc.status === 'Unresolved'
                    ? 'bg-rose-50/50 border-rose-200'
                    : esc.status === 'In Progress'
                    ? 'bg-amber-50/40 border-amber-200'
                    : 'bg-white border-stone-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-2 border-b border-stone-200/60">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase ${
                        esc.subject === 'Medical Emergency'
                          ? 'bg-rose-600 text-white'
                          : esc.subject === 'Safety Concern'
                          ? 'bg-orange-600 text-white'
                          : 'bg-stone-800 text-white'
                      }`}
                    >
                      {esc.subject}
                    </span>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        esc.status === 'Resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : esc.status === 'In Progress'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      ● {esc.status}
                    </span>

                    {esc.responseTimeMinutes && (
                      <span className="text-[10px] text-stone-500 font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3 text-stone-400" /> {esc.responseTimeMinutes}m response
                      </span>
                    )}
                  </div>

                  <span className="text-[10px] text-stone-400">
                    {new Date(esc.submittedAt).toLocaleString()}
                  </span>
                </div>

                <div className="py-2.5 space-y-2">
                  <p className="text-xs text-stone-900 font-semibold leading-relaxed">
                    "{esc.message}"
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-stone-600">
                    {esc.guestName && (
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3 text-stone-400" /> {esc.guestName}
                      </span>
                    )}
                    {esc.lodgeOrRoomNumber && (
                      <span className="flex items-center gap-1">
                        <Home className="w-3 h-3 text-stone-400" /> {esc.lodgeOrRoomNumber}
                      </span>
                    )}
                    {esc.callbackNumber && (
                      <span className="flex items-center gap-1 text-stone-700 font-medium">
                        <PhoneCall className="w-3 h-3 text-emerald-600" /> {esc.callbackNumber}
                      </span>
                    )}
                  </div>

                  {esc.notes && (
                    <p className="text-[11px] text-emerald-800 bg-emerald-50/80 p-2 rounded-xl border border-emerald-200">
                      <strong>Resolution Note:</strong> {esc.notes}
                    </p>
                  )}
                </div>

                {/* Operator Case Actions */}
                <div className="pt-2 flex items-center justify-between gap-2 border-t border-stone-200/60">
                  <span className="text-[10px] text-stone-400">
                    Delivered to Duty WhatsApp Group
                  </span>

                  <div className="flex items-center gap-2">
                    {esc.status !== 'In Progress' && esc.status !== 'Resolved' && (
                      <button
                        onClick={() => handleUpdateStatus(esc.id, 'In Progress')}
                        className="py-1.5 px-3 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                      >
                        Set In Progress
                      </button>
                    )}

                    {esc.status !== 'Resolved' && (
                      <button
                        onClick={() => {
                          if (isSelected) {
                            setSelectedEscalation(null);
                          } else {
                            setSelectedEscalation(esc);
                          }
                        }}
                        className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                      >
                        {isSelected ? 'Close' : 'Mark Resolved'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline Resolve Note Drawer */}
                {isSelected && (
                  <div className="mt-3 p-3 bg-white rounded-xl border border-emerald-300 space-y-2 animate-fade-in">
                    <label className="block text-[11px] font-bold text-stone-700">
                      Optional Resolution Notes:
                    </label>
                    <input
                      type="text"
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      placeholder="e.g. Medic dispatched, vitals checked and guest resting comfortably."
                      className="w-full py-1.5 px-3 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                    />
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        onClick={() => setSelectedEscalation(null)}
                        className="py-1 px-3 bg-stone-100 text-stone-600 rounded-lg text-xs font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(esc.id, 'Resolved')}
                        className="py-1 px-3 bg-emerald-600 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
                      >
                        Confirm Resolved
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {filteredEscalations.length === 0 && (
            <div className="text-center py-8 bg-stone-50 rounded-2xl border border-dashed border-stone-200">
              <CheckCircle2 className="w-8 h-8 text-stone-400 mx-auto mb-1.5" />
              <p className="text-xs font-bold text-stone-600">No {statusFilter.toLowerCase()} emergency messages found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
