import React, { useState } from 'react';
import {
  FileCheck2,
  Check,
  X,
  Eye,
  FileText,
  MapPin,
  Building2,
  Calendar,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';
import { BusinessOnboardingRequest } from '../../types';

interface BusinessOnboardingQueueProps {
  requests: BusinessOnboardingRequest[];
  onApprove: (reqId: string, bizId: string) => void;
  onReject: (reqId: string, bizId: string) => void;
}

export const BusinessOnboardingQueue: React.FC<
  BusinessOnboardingQueueProps
> = ({ requests, onApprove, onReject }) => {
  const [selectedReq, setSelectedReq] = useState<BusinessOnboardingRequest | null>(
    requests[0] || null
  );

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Admin Verification Queue
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Business Onboarding Queue</h2>
        <p className="text-xs text-stone-400 mt-1">
          Review new tourism registration submissions, payment receipts, BTO licenses, and approve or reject.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Requests List */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
            Pending Queue Items ({requests.length})
          </h3>

          {requests.map((r) => {
            const isSelected = selectedReq?.id === r.id;
            return (
              <div
                key={r.id}
                onClick={() => setSelectedReq(r)}
                className={`cursor-pointer bg-white rounded-2xl p-5 border transition-all shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isSelected
                    ? 'border-emerald-600 ring-2 ring-emerald-300 shadow-md'
                    : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold bg-stone-100 text-stone-600 px-2 py-0.5 rounded">
                      {r.id}
                    </span>
                    <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      {r.status}
                    </span>
                    <span className="bg-purple-100 text-purple-900 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      Package: {r.packageTier}
                    </span>
                  </div>

                  <h4 className="font-bold text-stone-900 text-base">{r.businessName}</h4>
                  <p className="text-xs text-stone-600">
                    Category: <strong>{r.category}</strong> • Location: {r.locationSummary}
                  </p>
                  <p className="text-[10px] text-stone-400">Submitted by: {r.ownerEmail}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onApprove(r.id, r.businessId);
                      alert(`✅ Business "${r.businessName}" APPROVED! Published live platform-wide.`);
                    }}
                    className="py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onReject(r.id, r.businessId);
                    }}
                    className="py-2 px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              </div>
            );
          })}

          {requests.length === 0 && (
            <div className="text-center py-12 bg-white rounded-3xl border border-stone-200 p-8 space-y-2">
              <ShieldCheck className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="font-bold text-stone-900">Queue is Clear!</h4>
              <p className="text-xs text-stone-500">All submitted business onboarding requests have been reviewed.</p>
            </div>
          )}
        </div>

        {/* Request Inspection Sidebar Panel */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
          <h3 className="font-bold text-stone-900 text-base">Request Inspection</h3>

          {selectedReq ? (
            <div className="space-y-4 text-xs text-stone-700">
              <div className="bg-stone-50 p-3 rounded-2xl border border-stone-100 space-y-1">
                <p className="font-bold text-stone-900 text-sm">{selectedReq.businessName}</p>
                <p className="text-stone-500">
                  {selectedReq.category} • {selectedReq.locationSummary}
                </p>
              </div>

              <div className="space-y-2">
                <p>
                  <strong className="text-stone-900">Submitted Email:</strong> {selectedReq.ownerEmail}
                </p>
                <p>
                  <strong className="text-stone-900">Package Tier:</strong> {selectedReq.packageTier}
                </p>
                <p>
                  <strong className="text-stone-900">Payment Method:</strong> {selectedReq.paymentMethod}
                </p>
              </div>

              <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 space-y-1">
                <p className="font-bold text-stone-900 flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5 text-amber-600" /> Payment Proof Attachment:
                </p>
                <a
                  href="#proof"
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Viewing attached payment receipt proof PDF.');
                  }}
                  className="text-amber-700 font-bold underline flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" /> bank_deposit_receipt.pdf
                </a>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={() => {
                    onApprove(selectedReq.id, selectedReq.businessId);
                    alert(`✅ Business "${selectedReq.businessName}" APPROVED! Published live platform-wide.`);
                  }}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> 1-Click Approve & Publish
                </button>

                <button
                  onClick={() => onReject(selectedReq.id, selectedReq.businessId)}
                  className="w-full py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5"
                >
                  <X className="w-4 h-4 text-rose-600" /> Reject Application
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-stone-500">Select an item from the queue to inspect details.</p>
          )}
        </div>
      </div>
    </div>
  );
};
