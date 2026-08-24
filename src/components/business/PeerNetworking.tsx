import React, { useState } from 'react';
import { Users, Building2, MessageSquare, Handshake, Share2, Compass, CheckCircle2, ShieldCheck } from 'lucide-react';
import { BusinessListing } from '../../types';

interface PeerNetworkingProps {
  businesses?: BusinessListing[];
  onMessageBusiness?: (biz: BusinessListing) => void;
}

export const PeerNetworking: React.FC<PeerNetworkingProps> = ({
  businesses = [],
  onMessageBusiness,
}) => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [partneredList, setPartneredList] = useState<string[]>(['biz-002', 'biz-003']);

  const togglePartnership = (id: string) => {
    if (partneredList.includes(id)) {
      setPartneredList(partneredList.filter((x) => x !== id));
    } else {
      setPartneredList([...partneredList, id]);
    }
  };

  return (
    <div id="peer-networking-section" className="space-y-6 animate-fade-in pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-amber-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <Handshake className="w-4 h-4" /> B2B Operator Network
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Safari Concessionaire Peer Network</h2>
          <p className="text-xs text-stone-300 mt-1">
            Establish cross-referral agreements, share certified tour guides, and co-host regional tourist circuits.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => alert('Referral network guidelines opened.')}
            className="py-2.5 px-4 bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs rounded-xl border border-stone-700 transition-colors cursor-pointer"
          >
            Network Guidelines
          </button>
        </div>
      </div>

      {/* Network Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-stone-500">Active Concessionaires</span>
          <p className="text-2xl font-black text-stone-900">{businesses.length || 6}</p>
          <span className="text-[10px] text-emerald-600 font-bold">Verified in Botswana</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-stone-500">Your Active Partnerships</span>
          <p className="text-2xl font-black text-amber-700">{partneredList.length}</p>
          <span className="text-[10px] text-stone-500">Cross-referral enabled</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-stone-500">Referral Commissions</span>
          <p className="text-2xl font-black text-emerald-700">8.5% Avg</p>
          <span className="text-[10px] text-emerald-600 font-bold">Mutual guest booking commission</span>
        </div>
      </div>

      {/* Operator Directory */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-stone-900 text-base">Registered Safari & Lodge Partners</h3>
          <span className="text-xs text-stone-500 font-medium">B2B Directory</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {businesses.map((biz) => {
            const isPartner = partneredList.includes(biz.id);
            return (
              <div
                key={biz.id}
                className="p-4 rounded-2xl border border-stone-200 hover:border-amber-400 transition-all flex flex-col justify-between space-y-3 bg-stone-50/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-stone-900 text-sm flex items-center gap-1.5">
                        {biz.businessName}
                        {biz.verified && (
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                      </h4>
                      <p className="text-xs text-stone-500 font-medium">{biz.category} • {biz.location?.district || 'Botswana'}</p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isPartner
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-stone-200 text-stone-700'
                    }`}
                  >
                    {isPartner ? 'Partnered' : 'Available'}
                  </span>
                </div>

                <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                  {biz.bio || 'Premier Botswana hospitality and safari activity provider.'}
                </p>

                <div className="flex gap-2 pt-2 border-t border-stone-200">
                  <button
                    onClick={() => togglePartnership(biz.id)}
                    className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isPartner
                        ? 'bg-stone-200 hover:bg-stone-300 text-stone-800'
                        : 'bg-amber-500 hover:bg-amber-400 text-stone-950 shadow-xs'
                    }`}
                  >
                    <Handshake className="w-3.5 h-3.5" />
                    {isPartner ? 'End Partnership' : 'Request Partnership'}
                  </button>

                  {onMessageBusiness && (
                    <button
                      onClick={() => onMessageBusiness(biz)}
                      className="py-2 px-3 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                      title="Direct B2B Chat"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
