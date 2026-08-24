import React from 'react';
import {
  Eye,
  Users,
  MessageSquare,
  CalendarCheck,
  TrendingUp,
  Bookmark,
  PhoneCall,
  Phone,
  Globe,
  MapPin,
  Star,
  MessageCircle,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { KPICardMetric } from '../../../types/analytics';

interface KPICardGridProps {
  kpis: KPICardMetric[];
}

export const KPICardGrid: React.FC<KPICardGridProps> = ({ kpis }) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Eye':
        return Eye;
      case 'Users':
        return Users;
      case 'MessageSquare':
        return MessageSquare;
      case 'CalendarCheck':
        return CalendarCheck;
      case 'TrendingUp':
        return TrendingUp;
      case 'Bookmark':
        return Bookmark;
      case 'PhoneCall':
        return PhoneCall;
      case 'Phone':
        return Phone;
      case 'Globe':
        return Globe;
      case 'MapPin':
        return MapPin;
      case 'Star':
        return Star;
      case 'MessageCircle':
        return MessageCircle;
      case 'DollarSign':
        return DollarSign;
      default:
        return TrendingUp;
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
          Quick Performance Overview
        </h3>
        <span className="text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
          Live Tracking Active
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {kpis.map((kpi) => {
          const Icon = getIcon(kpi.iconName);
          const isRating = kpi.id === 'kpi-rating';

          return (
            <div
              key={kpi.id}
              className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-stone-600 truncate max-w-[100px]">
                  {kpi.label}
                </span>
                <div
                  className={`p-1.5 rounded-xl shrink-0 ${
                    kpi.category === 'revenue'
                      ? 'bg-emerald-100 text-emerald-800'
                      : kpi.category === 'leads'
                      ? 'bg-teal-100 text-teal-800'
                      : kpi.category === 'feedback'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isRating ? 'fill-amber-400' : ''}`} />
                </div>
              </div>

              <div>
                <p className="text-lg sm:text-xl font-black text-stone-900 leading-none">
                  {kpi.value}
                </p>

                <div className="flex items-center gap-1 mt-1.5">
                  {kpi.isUp ? (
                    <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                  )}
                  <span
                    className={`text-[10px] font-bold ${
                      kpi.isUp ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {kpi.isUp ? '+' : ''}
                    {kpi.changePercent}% vs prior period
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
