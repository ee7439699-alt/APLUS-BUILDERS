import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { Globe, Users, Heart, UserCheck } from 'lucide-react';
import {
  TouristOriginData,
  LocalVsInternationalData,
  GroupTypeData,
  VisitorLoyaltyData,
} from '../../../types/analytics';

interface TouristInsightsSectionProps {
  touristOrigin: TouristOriginData[];
  localVsInternational: LocalVsInternationalData;
  groupTypes: GroupTypeData[];
  visitorLoyalty: VisitorLoyaltyData;
}

export const TouristInsightsSection: React.FC<TouristInsightsSectionProps> = ({
  touristOrigin,
  localVsInternational,
  groupTypes,
  visitorLoyalty,
}) => {
  const groupColors = ['#d97706', '#0d9488', '#2563eb', '#7c3aed', '#059669', '#64748b'];
  const loyaltyColors = ['#059669', '#3b82f6'];

  return (
    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-6">
      <div className="pb-3 border-b border-stone-100">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1">
          <Globe className="w-3.5 h-3.5" /> Visitor Demographics & Segment Analysis
        </span>
        <h3 className="text-lg font-black text-stone-900">Tourist Insights</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Tourist Origin (Horizontal Bar Chart) */}
        <div className="p-5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-700 flex items-center justify-between">
            <span>Tourist Origin Breakdown</span>
            <span className="text-[10px] text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
              Top Country: {touristOrigin[0]?.country || 'Botswana'}
            </span>
          </h4>

          <div className="space-y-2.5 pt-1">
            {touristOrigin.map((item) => (
              <div key={item.country} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-stone-800 flex items-center gap-1.5">
                    <span>{item.flag || '🏳️'}</span>
                    {item.country}
                  </span>
                  <span className="font-extrabold text-stone-900">
                    {item.visitors} tourists ({item.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Local vs International (Donut Chart with Center Total) */}
        <div className="p-5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3 flex flex-col justify-between">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-teal-600" /> Visitor Type (Local vs International)
          </h4>

          <div className="h-48 w-full flex items-center justify-center relative my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Local Tourists (SADC/BW)', value: localVsInternational.localCount, color: '#0d9488' },
                    { name: 'International Tourists', value: localVsInternational.internationalCount, color: '#2563eb' },
                  ]}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                >
                  <Cell fill="#0d9488" />
                  <Cell fill="#2563eb" />
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1c1917', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-black text-stone-900">
                {localVsInternational.totalVisitors}
              </span>
              <span className="text-[9px] font-bold text-stone-500 uppercase">Total Visitors</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center pt-1 border-t border-stone-200">
            <div className="p-2 bg-teal-100/60 rounded-xl">
              <p className="text-[10px] font-bold text-teal-800">Local (Botswana/SADC)</p>
              <p className="text-sm font-black text-teal-900">
                {localVsInternational.localCount} ({localVsInternational.localPercent}%)
              </p>
            </div>
            <div className="p-2 bg-blue-100/60 rounded-xl">
              <p className="text-[10px] font-bold text-blue-800">International</p>
              <p className="text-sm font-black text-blue-900">
                {localVsInternational.internationalCount} ({localVsInternational.internationalPercent}%)
              </p>
            </div>
          </div>
        </div>

        {/* 3. Group Type (Donut Chart for <= 6 categories) */}
        <div className="p-5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-rose-600" /> Tourist Group Composition
          </h4>

          <div className="h-44 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={groupTypes}
                  dataKey="count"
                  nameKey="groupType"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={65}
                  paddingAngle={2}
                >
                  {groupTypes.map((entry, idx) => (
                    <Cell key={entry.groupType} fill={groupColors[idx % groupColors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1c1917', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
            {groupTypes.map((g, i) => (
              <div key={g.groupType} className="p-1.5 bg-white rounded-lg border border-stone-200">
                <span className="block font-bold text-stone-700 truncate">{g.groupType}</span>
                <span className="block font-black text-stone-900">{g.percentage}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Returning vs New Visitors (Loyalty Donut Chart) */}
        <div className="p-5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3 flex flex-col justify-between">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-emerald-600" /> Visitor Loyalty (New vs Returning)
          </h4>

          <div className="h-44 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'New Visitors', value: visitorLoyalty.newVisitors, color: '#059669' },
                    { name: 'Returning Visitors', value: visitorLoyalty.returningVisitors, color: '#3b82f6' },
                  ]}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={3}
                >
                  <Cell fill="#059669" />
                  <Cell fill="#3b82f6" />
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1c1917', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-lg font-black text-stone-900">
                {visitorLoyalty.returningPercentage}%
              </span>
              <span className="text-[9px] font-bold text-stone-500 uppercase">Repeat Rate</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center pt-1 border-t border-stone-200">
            <div className="p-2 bg-emerald-100/60 rounded-xl">
              <p className="text-[10px] font-bold text-emerald-800">New Visitors</p>
              <p className="text-sm font-black text-emerald-900">
                {visitorLoyalty.newVisitors} ({visitorLoyalty.newPercentage}%)
              </p>
            </div>
            <div className="p-2 bg-blue-100/60 rounded-xl">
              <p className="text-[10px] font-bold text-blue-800">Returning Visitors</p>
              <p className="text-sm font-black text-blue-900">
                {visitorLoyalty.returningVisitors} ({visitorLoyalty.returningPercentage}%)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
