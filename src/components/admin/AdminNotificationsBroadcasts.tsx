import React, { useState } from 'react';
import {
  Bell,
  Radio,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  CloudRain,
  Compass,
  Building2,
  Users,
  Shield,
  Eye,
  X,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BroadcastBulletin } from '../../types';
import { logAuditEvent } from '../../services/adminService';

interface AdminNotificationsBroadcastsProps {
  broadcasts?: BroadcastBulletin[];
  onAddBroadcast?: any;
  onDeleteBroadcast?: (id: string) => Promise<void>;
  onRefresh?: (retryAttempt?: number) => Promise<void>;
}

export const AdminNotificationsBroadcasts: React.FC<AdminNotificationsBroadcastsProps> = ({
  broadcasts = [],
  onAddBroadcast,
  onDeleteBroadcast,
}) => {
  const [localBroadcasts, setLocalBroadcasts] = useState<BroadcastBulletin[]>(broadcasts);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<BroadcastBulletin['type']>('System Announcement');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  React.useEffect(() => {
    setLocalBroadcasts(broadcasts);
  }, [broadcasts]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    const newBulletin: BroadcastBulletin = {
      id: 'bcast-' + Date.now(),
      title,
      message,
      type,
      author: 'Central Administration',
      active: true,
      createdAt: new Date().toISOString(),
    };

    setLocalBroadcasts([newBulletin, ...localBroadcasts]);

    if (onAddBroadcast) {
      await onAddBroadcast({
        title,
        message,
        type,
        author: 'Central Administration',
        active: true,
      });
    }

    logAuditEvent({
      actorName: 'Administrative Broadcast Officer',
      actorEmail: 'admin@tourbots.co.bw',
      actorRole: 'Customer Support',
      actionType: 'SEND_BROADCAST',
      targetEntity: 'BroadcastBulletin',
      targetId: newBulletin.id,
      details: `Published global bulletin: "${title}" (${type}).`,
      status: 'Success',
    });

    setToastMessage('Platform bulletin broadcast successfully.');
    setCreateModalOpen(false);
    setTitle('');
    setMessage('');
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleToggleActive = (id: string) => {
    const updated = localBroadcasts.map((b) => (b.id === id ? { ...b, active: !b.active } : b));
    setLocalBroadcasts(updated);
    setToastMessage('Broadcast status updated.');
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to retract this platform broadcast?')) return;
    const updated = localBroadcasts.filter((b) => b.id !== id);
    setLocalBroadcasts(updated);
    if (onDeleteBroadcast) {
      await onDeleteBroadcast(id);
    }
    setToastMessage('Broadcast retracted.');
    setTimeout(() => setToastMessage(null), 2500);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-100">
              <Radio className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700">Platform Broadcasting</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-2">
            Broadcasts & Live Alerts
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Broadcast seasonal flood warnings, wildlife migration alerts, road advisories, and system notifications.
          </p>
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="py-2.5 px-4 bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Issue Live Broadcast
        </button>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* Broadcasts Feed */}
      <div className="space-y-4">
        {localBroadcasts.map((b) => {
          const isWarning = b.type === 'Weather Alert' || b.type === 'Safari Advisory';
          return (
            <div
              key={b.id}
              className={`rounded-3xl p-5 border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                b.active
                  ? isWarning
                    ? 'bg-amber-50/70 border-amber-300'
                    : 'bg-blue-50/70 border-blue-300'
                  : 'bg-stone-50 border-stone-200 opacity-60'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${
                      isWarning ? 'bg-amber-200 text-amber-900' : 'bg-blue-200 text-blue-900'
                    }`}
                  >
                    {b.type}
                  </span>
                  <span className="text-[10px] text-stone-400">
                    {new Date(b.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="font-bold text-stone-900 text-base">{b.title}</h3>
                <p className="text-xs text-stone-600 max-w-2xl">{b.message}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleToggleActive(b.id)}
                  className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1 ${
                    b.active
                      ? 'bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-200'
                      : 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                  }`}
                >
                  {b.active ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" /> Deactivate
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" /> Activate
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleDelete(b.id)}
                  className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-xl border border-stone-200 transition-colors"
                  title="Retract Broadcast"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Issue Broadcast Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <Radio className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-stone-900 text-lg">Issue Platform Broadcast Bulletin</h3>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-stone-800 block mb-1">Alert Category:</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as BroadcastBulletin['type'])}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-rose-500"
                >
                  <option value="Weather Alert">Weather & Flood Warning</option>
                  <option value="Safari Advisory">Wildlife Migration / Safari Advisory</option>
                  <option value="System Announcement">Platform / BTO Compliance Announcement</option>
                  <option value="Event">Tourism Event / Cultural Fest</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-stone-800 block mb-1">Bulletin Headline:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Seasonal Flood Surge in Okavango Delta"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="font-bold text-stone-800 block mb-1">Advisory Body / Instructions:</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Provide precise safety instructions, airstrip updates, or route diversions..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="py-2 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 bg-rose-700 hover:bg-rose-600 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5"
                >
                  <Radio className="w-3.5 h-3.5" /> Broadcast Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
