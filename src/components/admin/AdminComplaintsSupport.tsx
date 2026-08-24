import React, { useState, useEffect } from 'react';
import {
  LifeBuoy,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MessageSquare,
  User,
  Send,
  X,
  Building2,
} from 'lucide-react';
import { SupportTicket } from '../../types';
import {
  getAdminSupportTickets,
  updateSupportTicketStatus,
  replyToSupportTicket,
  logAuditEvent,
} from '../../services/adminService';

interface AdminComplaintsSupportProps {
  tickets?: any[];
  onRefresh?: (retryAttempt?: number) => Promise<void>;
}

export const AdminComplaintsSupport: React.FC<AdminComplaintsSupportProps> = () => {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [inspectTicket, setInspectTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    getAdminSupportTickets().then(setTickets);
  }, []);

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectTicket || !replyText.trim()) return;

    const updated = await replyToSupportTicket(inspectTicket.id, replyText);
    setTickets(updated);
    const refreshed = updated.find((t) => t.id === inspectTicket.id);
    if (refreshed) setInspectTicket(refreshed);
    setReplyText('');
    setToastMessage('Support response dispatched to user.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleUpdateStatus = async (ticketId: string, newStatus: SupportTicket['status']) => {
    const updated = await updateSupportTicketStatus(ticketId, newStatus);
    setTickets(updated);
    if (inspectTicket && inspectTicket.id === ticketId) {
      setInspectTicket({ ...inspectTicket, status: newStatus });
    }
    logAuditEvent({
      actorName: 'Support Desk Agent',
      actorEmail: 'support@tourbots.co.bw',
      actorRole: 'Customer Support',
      actionType: 'RESOLVE_TICKET',
      targetEntity: 'SupportTicket',
      targetId: ticketId,
      details: `Updated support ticket status to ${newStatus}.`,
      status: 'Success',
    });
    setToastMessage(`Ticket marked as ${newStatus}.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredTickets = tickets.filter((t) => {
    const name = t.userName || t.reporterName || '';
    const email = t.userEmail || t.reporterEmail || '';
    const matchesSearch =
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = selectedStatus === 'all' || t.status === selectedStatus;
    const matchesPriority = selectedPriority === 'all' || t.priority === selectedPriority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <LifeBuoy className="w-3.5 h-3.5" />
              Module 17
            </span>
            <span className="text-xs text-stone-500 font-semibold">• Helpdesk & Conflict Resolution</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Complaints & Tourist Support Desk
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Manage inquiries, dispute escalations, refund requests, and customer support ticket threads.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-stone-50 p-3 rounded-2xl border border-stone-200 text-xs">
          <div>
            <span className="font-bold text-stone-900">{tickets.length}</span> Total Tickets
          </div>
          <div className="w-px h-4 bg-stone-300" />
          <div>
            <span className="font-bold text-amber-700">
              {tickets.filter((t) => t.status === 'Open' || t.status === 'In Progress').length} Open
            </span>
          </div>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search tickets by subject, user, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>

          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Tickets List */}
      <div className="space-y-3">
        {filteredTickets.map((t) => (
          <div
            key={t.id}
            className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs hover:border-amber-400 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                    t.priority === 'Critical'
                      ? 'bg-rose-100 text-rose-800 animate-pulse'
                      : t.priority === 'High'
                      ? 'bg-orange-100 text-orange-800'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  {t.priority} Priority
                </span>
                <span className="text-[11px] font-bold text-stone-500">{t.category}</span>
                <span className="text-[10px] text-stone-400">Ref: {t.id}</span>
              </div>
              <h3 className="font-bold text-stone-900 text-base">{t.subject}</h3>
              <p className="text-xs text-stone-500">
                From: <strong>{t.userName || t.reporterName}</strong> ({t.userEmail || t.reporterEmail}) • {new Date(t.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span
                className={`text-[10px] font-extrabold px-3 py-1 rounded-full ${
                  t.status === 'Resolved' || t.status === 'Closed'
                    ? 'bg-emerald-100 text-emerald-800'
                    : t.status === 'In Progress'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {t.status}
              </span>
              <button
                onClick={() => setInspectTicket(t)}
                className="py-2 px-4 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" /> View Thread
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Ticket Details & Response Thread Modal */}
      {inspectTicket && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <LifeBuoy className="w-5 h-5 text-orange-600" />
                <div>
                  <h3 className="font-bold text-stone-900 text-base">{inspectTicket.subject}</h3>
                  <p className="text-[11px] text-stone-400">Ticket Ref: {inspectTicket.id} • {inspectTicket.category}</p>
                </div>
              </div>
              <button
                onClick={() => setInspectTicket(null)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-stone-700">
              {/* Original Query */}
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-1">
                <p className="font-bold text-stone-900">{inspectTicket.userName || inspectTicket.reporterName} ({inspectTicket.userEmail || inspectTicket.reporterEmail})</p>
                <p className="text-stone-600 mt-1 leading-relaxed">{inspectTicket.description}</p>
              </div>

              {/* Threaded Replies */}
              {inspectTicket.replies && inspectTicket.replies.length > 0 && (
                <div className="space-y-2">
                  <p className="font-bold text-stone-800 uppercase tracking-wider text-[10px]">Conversation History</p>
                  {inspectTicket.replies.map((rep) => (
                    <div key={rep.id} className="p-3.5 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-blue-900">{rep.author}</span>
                        <span className="text-[10px] text-stone-400">{new Date(rep.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-stone-700">{rep.message}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Reply Box */}
              <form onSubmit={handleReply} className="space-y-2">
                <label className="font-bold text-stone-800 block">Respond to User:</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Type an official resolution or reply message..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500"
                />
                <button
                  type="submit"
                  className="py-2 px-4 bg-stone-900 hover:bg-stone-800 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5 text-xs ml-auto"
                >
                  <Send className="w-3.5 h-3.5" /> Send Reply
                </button>
              </form>

              {/* Status Update */}
              <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateStatus(inspectTicket.id, 'In Progress')}
                    className="py-1.5 px-3 bg-amber-50 text-amber-800 font-bold rounded-xl border border-amber-200 text-xs"
                  >
                    Set In Progress
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(inspectTicket.id, 'Resolved')}
                    className="py-1.5 px-3 bg-emerald-600 text-white font-bold rounded-xl shadow-xs text-xs"
                  >
                    Mark Resolved
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(inspectTicket.id, 'Closed')}
                    className="py-1.5 px-3 bg-stone-200 text-stone-800 font-bold rounded-xl text-xs"
                  >
                    Close Ticket
                  </button>
                </div>

                <button
                  onClick={() => setInspectTicket(null)}
                  className="py-2 px-4 bg-stone-900 text-white font-bold text-xs rounded-xl"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
