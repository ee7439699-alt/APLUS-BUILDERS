import React from 'react';
import { Building2, CheckCircle2, ShieldCheck, MapPin } from 'lucide-react';
import { BusinessListing } from '../../types';

interface ApprovedConcessionairesProps {
  businesses: BusinessListing[];
}

export const ApprovedConcessionaires: React.FC<ApprovedConcessionairesProps> = ({ businesses }) => {
  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Directory Controls
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Approved Tourism Concessionaires</h2>
        <p className="text-xs text-stone-400 mt-1">
          Active Botswana tourism businesses, verified eco-lodges, and safari operators.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {businesses.map((biz) => (
          <div key={biz.id} className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="bg-stone-900 text-amber-300 font-bold text-[10px] px-2.5 py-0.5 rounded-full">
                {biz.category}
              </span>
              <span className="bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified Operator
              </span>
            </div>

            <h3 className="font-bold text-stone-900 text-base">{biz.businessName}</h3>
            <p className="text-xs text-stone-500 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-amber-600" /> {biz.location.townVillage}, {biz.location.district}
            </p>
            <p className="text-xs text-stone-600">Tier: {biz.packageTier} • Email: {biz.email}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
