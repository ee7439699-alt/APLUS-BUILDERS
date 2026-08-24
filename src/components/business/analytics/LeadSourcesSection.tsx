import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { MessageSquare, PhoneCall, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { LeadSourceSummary } from '../../../types/analytics';

interface LeadSourcesSectionProps {
  leadSources: LeadSourceSummary;
}

export const LeadSourcesSection: React.FC<LeadSourcesSectionProps> = ({ leadSources }) => {
  return (
    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-stone-100">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5" /> Direct Inquiries & Contact Channels
          </span>
          <h3 className="text-lg font-black text-stone-900">How Customers Contacted You</h3>
        </div>

        {/* Metric Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-1.5 bg-teal-50 border border-teal-200 rounded-xl text-xs font-bold text-teal-800 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
            Response Rate: <strong>{leadSources.responseRatePercent}%</strong>
          </div>
          <div className="px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-xl text-xs font-bold text-blue-800 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            Avg Response: <strong>{leadSources.avgResponseTimeMins} mins</strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Donut Chart (5 cols) */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-4 bg-stone-50 rounded-2xl border border-stone-100 relative">
          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={leadSources.sources}
                  dataKey="count"
                  nameKey="source"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {leadSources.sources.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1c1917',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [`${val} leads`, 'Count']}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Donut Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-stone-900">
                {leadSources.totalLeads}
              </span>
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                Total Leads
              </span>
            </div>
          </div>

          <p className="text-[11px] text-stone-500 text-center font-medium mt-1">
            WhatsApp remains the primary direct contact channel across Botswana tourists.
          </p>
        </div>

        {/* Horizontal Bar Chart (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Exact Lead Count by Source Channel
          </h4>

          <div className="space-y-2.5">
            {leadSources.sources.map((s) => (
              <div key={s.source} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-stone-800 flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.source}
                  </span>
                  <span className="font-extrabold text-stone-900">
                    {s.count} leads ({s.percentage}%)
                  </span>
                </div>

                <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(s.percentage, 3)}%`,
                      backgroundColor: s.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Unanswered Banner */}
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between text-xs text-amber-900">
            <span className="flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              Unanswered Enquiries currently pending: <strong>{leadSources.unansweredEnquiries}</strong>
            </span>
            <button
              onClick={() => alert('Opening Tourist Enquiries inbox...')}
              className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[11px] rounded-lg shadow-xs cursor-pointer"
            >
              Respond Now →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
