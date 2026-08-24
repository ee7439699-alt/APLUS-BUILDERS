import React, { useState } from 'react';
import { Radio, Send, Sparkles } from 'lucide-react';
import { BroadcastBulletin } from '../../types';

interface BroadcastBulletinCentreProps {
  onPublishBroadcast: (title: string, message: string, type: any, author: string) => void;
}

export const BroadcastBulletinCentre: React.FC<
  BroadcastBulletinCentreProps
> = ({ onPublishBroadcast }) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<'Weather Alert' | 'Safari Advisory' | 'Event' | 'System Announcement'>(
    'Safari Advisory'
  );
  const [author, setAuthor] = useState('Department of Wildlife & National Parks');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) return;
    onPublishBroadcast(title, message, type, author);
    setTitle('');
    setMessage('');
    alert(`📢 Broadcast Bulletin "${title}" issued platform-wide to all tourists and businesses!`);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-2xl mx-auto">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Public Safety & Alerts
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Broadcast Bulletin Centre</h2>
        <p className="text-xs text-stone-400 mt-1">
          Issue weather advisories, elephant migration alerts, and official announcements.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Bulletin Headline *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Okavango Delta Flood Surge Alert — Channels Open"
              className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Category Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
              >
                <option value="Safari Advisory">Safari Advisory</option>
                <option value="Weather Alert">Weather Alert</option>
                <option value="Event">Event Announcement</option>
                <option value="System Announcement">System Announcement</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Issuing Authority
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Bulletin Body Message *
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              placeholder="Write the full advisory text for tourists and operators..."
              className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
              required
            />
          </div>

          <button
            type="submit"
            className="py-3 px-6 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition-colors"
          >
            <Radio className="w-4 h-4" /> Issue Broadcast Bulletin Now
          </button>
        </form>
      </div>
    </div>
  );
};
