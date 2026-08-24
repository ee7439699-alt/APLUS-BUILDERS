import React from 'react';
import { Bell, Radio, Sparkles, ShieldAlert, Calendar } from 'lucide-react';
import { BroadcastBulletin } from '../../types';

interface NotificationsViewProps {
  broadcasts: BroadcastBulletin[];
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({ broadcasts }) => {
  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Real-time Alerts
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Platform Notifications & Broadcasts</h2>
        <p className="text-xs text-stone-400 mt-1">
          Stay updated with wildlife migration advisories, weather updates, and booking notifications.
        </p>
      </div>

      <div className="space-y-4">
        {broadcasts.map((b) => (
          <div
            key={b.id}
            className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-xs hover:shadow-md transition-all flex items-start gap-4"
          >
            <div className="p-3 bg-amber-500/10 text-amber-700 rounded-2xl shrink-0 mt-0.5">
              <Radio className="w-6 h-6 animate-pulse" />
            </div>

            <div className="space-y-1.5 flex-1">
              <div className="flex items-center justify-between">
                <span className="bg-amber-600 text-stone-950 font-bold text-[10px] px-2.5 py-0.5 rounded-full uppercase">
                  {b.type}
                </span>
                <span className="text-[10px] text-stone-400 font-mono">
                  {new Date(b.createdAt).toLocaleDateString()}
                </span>
              </div>

              <h3 className="font-bold text-stone-900 text-base">{b.title}</h3>
              <p className="text-xs text-stone-600 leading-relaxed">{b.message}</p>
              <p className="text-[10px] text-stone-400 font-semibold pt-1">Issued by: {b.author}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
