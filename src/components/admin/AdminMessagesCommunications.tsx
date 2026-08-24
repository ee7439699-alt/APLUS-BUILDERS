import React, { useState } from 'react';
import {
  MessageSquare,
  Search,
  Filter,
  Send,
  Building2,
  Users,
  CheckCircle2,
  Clock,
  Radio,
  Sparkles,
  Shield,
  Mail,
  X,
} from 'lucide-react';
import { BusinessListing, TouristUser } from '../../types';
import { logAuditEvent } from '../../services/adminService';

export interface AdminMessageItem {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  recipientId: string;
  recipientName: string;
  recipientRole: string;
  content: string;
  timestamp: string;
  read: boolean;
}

interface AdminMessagesCommunicationsProps {
  messages?: AdminMessageItem[];
  businesses?: BusinessListing[];
  tourists?: TouristUser[];
}

export const AdminMessagesCommunications: React.FC<AdminMessagesCommunicationsProps> = ({
  messages = [],
  businesses = [],
  tourists = [],
}) => {
  const [localMessages, setLocalMessages] = useState<AdminMessageItem[]>(messages);
  const [searchQuery, setSearchQuery] = useState('');
  const [composeModalOpen, setComposeModalOpen] = useState(false);
  const [broadcastAudience, setBroadcastAudience] = useState<'all_businesses' | 'all_tourists' | 'specific_concession'>('all_businesses');
  const [targetBusinessId, setTargetBusinessId] = useState<string>('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const filteredMessages = localMessages.filter((m) => {
    const matchesSearch =
      m.senderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.recipientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;

    const newMsg: AdminMessageItem = {
      id: 'msg-' + Date.now(),
      senderId: 'admin-system',
      senderName: 'TourBots Central Administration',
      senderRole: 'admin',
      recipientId: broadcastAudience === 'specific_concession' ? targetBusinessId : 'broadcast-all',
      recipientName:
        broadcastAudience === 'all_businesses'
          ? 'All Registered Concessionaires'
          : broadcastAudience === 'all_tourists'
          ? 'All Active Tourists'
          : businesses.find((b) => b.id === targetBusinessId)?.businessName || 'Concession Operator',
      recipientRole: broadcastAudience === 'all_tourists' ? 'tourist' : 'business',
      content: subject ? `[${subject}] ${body}` : body,
      timestamp: new Date().toISOString(),
      read: false,
    };

    setLocalMessages([newMsg, ...localMessages]);

    logAuditEvent({
      actorName: 'Communications Officer',
      actorEmail: 'comms@tourbots.co.bw',
      actorRole: 'Customer Support',
      actionType: 'SEND_BROADCAST',
      targetEntity: 'Message',
      targetId: newMsg.id,
      details: `Dispatched official administrative communication to ${newMsg.recipientName}. Subject: ${subject || 'Notice'}`,
      status: 'Success',
    });

    setToastMessage('Official communication dispatched successfully.');
    setComposeModalOpen(false);
    setSubject('');
    setBody('');
    setTimeout(() => setToastMessage(null), 3500);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              Module 10
            </span>
            <span className="text-xs text-stone-500 font-semibold">• Direct Channels & Broadcast Desk</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Messages & Operator Communications
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Audit tourist-to-operator communications and dispatch official administrative announcements.
          </p>
        </div>

        <button
          onClick={() => setComposeModalOpen(true)}
          className="py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
        >
          <Send className="w-3.5 h-3.5" /> Dispatch Official Notice
        </button>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search communications by sender, recipient, or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Messages List */}
      <div className="space-y-3">
        {filteredMessages.map((m) => (
          <div
            key={m.id}
            className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs hover:border-amber-400 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-stone-900 text-sm">{m.senderName}</span>
                <span className="text-[10px] text-stone-400">→</span>
                <span className="font-semibold text-stone-700 text-xs">{m.recipientName}</span>
                {m.senderRole === 'admin' && (
                  <span className="px-2 py-0.5 rounded-full bg-stone-900 text-amber-400 text-[10px] font-black uppercase">
                    Admin Notice
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-600">{m.content}</p>
            </div>

            <div className="text-right shrink-0">
              <span className="text-[10px] text-stone-400">
                {new Date(m.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Compose Official Notice Modal */}
      {composeModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <Send className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-stone-900 text-lg">Dispatch Official Administrative Notice</h3>
              </div>
              <button
                onClick={() => setComposeModalOpen(false)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendBroadcast} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-stone-800 block mb-1">Target Audience:</label>
                <select
                  value={broadcastAudience}
                  onChange={(e) => setBroadcastAudience(e.target.value as any)}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-amber-500"
                >
                  <option value="all_businesses">All Registered Concessionaires & Operators</option>
                  <option value="all_tourists">All Active Tourists & Travelers</option>
                  <option value="specific_concession">Specific Concessionaire</option>
                </select>
              </div>

              {broadcastAudience === 'specific_concession' && (
                <div>
                  <label className="font-bold text-stone-800 block mb-1">Select Concession / Lodge:</label>
                  <select
                    value={targetBusinessId}
                    onChange={(e) => setTargetBusinessId(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="">-- Choose Operator --</option>
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.businessName} ({b.location.townVillage})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="font-bold text-stone-800 block mb-1">Notice Subject / Directive:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Seasonal Flood Advisory / BTO Compliance Update"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-stone-800 block mb-1">Message Content:</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Type the official message or protocol to be dispatched..."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setComposeModalOpen(false)}
                  className="py-2 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 bg-stone-900 hover:bg-stone-800 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Dispatch Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
