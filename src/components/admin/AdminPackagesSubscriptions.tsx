import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  FileCheck2,
  DollarSign,
  Building2,
  Eye,
  Shield,
  Clock,
  ArrowRight,
  TrendingUp,
  Download,
  X,
  CreditCard,
} from 'lucide-react';
import { PackageUpgradeRequest, BusinessListing, PackageTier } from '../../types';
import { logAuditEvent } from '../../services/adminService';

interface AdminPackagesSubscriptionsProps {
  upgradeRequests: PackageUpgradeRequest[];
  businesses: BusinessListing[];
  onApproveUpgrade: (reqId: string, bizId: string, newTier: PackageTier) => Promise<void>;
  onRejectUpgrade: (reqId: string, bizId: string, reason?: string) => Promise<void>;
  onRefresh?: (retryAttempt?: number) => Promise<void>;
}

export const AdminPackagesSubscriptions: React.FC<AdminPackagesSubscriptionsProps> = ({
  upgradeRequests = [],
  businesses = [],
  onApproveUpgrade,
  onRejectUpgrade,
}) => {
  const [inspectRequest, setInspectRequest] = useState<PackageUpgradeRequest | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const pendingRequests = upgradeRequests.filter((r) => r.status === 'Pending');

  // Count businesses per tier
  const tierCounts: Record<PackageTier, number> = {
    Basic: businesses.filter((b) => b.packageTier === 'Basic').length,
    Standard: businesses.filter((b) => b.packageTier === 'Standard').length,
    Professional: businesses.filter((b) => b.packageTier === 'Professional').length,
    Enterprise: businesses.filter((b) => b.packageTier === 'Enterprise').length,
    Free: businesses.filter((b) => b.packageTier === 'Free').length,
    Premium: businesses.filter((b) => b.packageTier === 'Premium').length,
  };

  const monthlyRecurringRevenue =
    tierCounts.Standard * 450 + tierCounts.Professional * 850 + tierCounts.Enterprise * 1200;

  const handleApprove = async (req: PackageUpgradeRequest) => {
    setIsProcessing(true);
    try {
      await onApproveUpgrade(req.id, req.businessId, req.requestedPackage);
      logAuditEvent({
        actorName: 'Finance Administrator',
        actorEmail: 'finance@tourbots.co.bw',
        actorRole: 'Finance Administrator',
        actionType: 'APPROVE_PACKAGE_UPGRADE',
        targetEntity: 'PackageUpgradeRequest',
        targetId: req.id,
        details: `Approved upgrade to ${req.requestedPackage} for ${req.businessName}. Payment via ${req.paymentMethod}.`,
        status: 'Success',
      });
      setToastMessage(`Package tier successfully upgraded to ${req.requestedPackage}!`);
      setInspectRequest(null);
      setTimeout(() => setToastMessage(null), 3500);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (req: PackageUpgradeRequest) => {
    setIsProcessing(true);
    try {
      await onRejectUpgrade(req.id, req.businessId);
      logAuditEvent({
        actorName: 'Finance Administrator',
        actorEmail: 'finance@tourbots.co.bw',
        actorRole: 'Finance Administrator',
        actionType: 'REJECT_PACKAGE_UPGRADE',
        targetEntity: 'PackageUpgradeRequest',
        targetId: req.id,
        details: `Rejected upgrade request ${req.id} for ${req.businessName}.`,
        status: 'Warning',
      });
      setToastMessage('Upgrade request rejected.');
      setInspectRequest(null);
      setTimeout(() => setToastMessage(null), 3500);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Module 06
            </span>
            <span className="text-xs text-stone-500 font-semibold">• Monetization & Tier Governance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Packages & Concessionaire Subscriptions
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Manage operator subscription tiers, review bank EFT proof-of-payment slips, and calculate platform MRR.
          </p>
        </div>

        <div className="bg-stone-900 text-white py-3 px-5 rounded-2xl flex items-center gap-4">
          <div>
            <p className="text-[10px] uppercase font-bold text-amber-400">Monthly Subscriptions (MRR)</p>
            <p className="text-xl font-black">P{monthlyRecurringRevenue.toLocaleString()}</p>
          </div>
          <div className="w-px h-8 bg-stone-700" />
          <div>
            <p className="text-[10px] uppercase font-bold text-stone-400">Active Operators</p>
            <p className="text-xl font-black text-emerald-400">{businesses.length}</p>
          </div>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* Package Tier Distribution Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            tier: 'Basic' as PackageTier,
            price: 'Free',
            count: tierCounts.Basic,
            color: 'border-stone-200 bg-white text-stone-900',
            badge: 'bg-stone-100 text-stone-700',
            features: ['Standard Directory Listing', 'Direct WhatsApp Routing', 'Community Support'],
          },
          {
            tier: 'Standard' as PackageTier,
            price: 'P450 / mo',
            count: tierCounts.Standard,
            color: 'border-amber-300 bg-amber-50/40 text-stone-900',
            badge: 'bg-amber-100 text-amber-900 font-black',
            features: ['Direct Booking Management', 'Verified Badge', 'Core Analytics Dashboard'],
          },
          {
            tier: 'Professional' as PackageTier,
            price: 'P850 / mo',
            count: tierCounts.Professional,
            color: 'border-blue-300 bg-blue-50/40 text-stone-900',
            badge: 'bg-blue-100 text-blue-900 font-black',
            features: ['Promotions Creator Engine', 'Live Availability Calendar', 'Custom Invoicing'],
          },
          {
            tier: 'Enterprise' as PackageTier,
            price: 'P1,200 / mo',
            count: tierCounts.Enterprise,
            color: 'border-purple-300 bg-purple-50/40 text-stone-900',
            badge: 'bg-purple-200 text-purple-950 font-black',
            features: ['Homepage Billboard Placement', 'Dedicated Account Manager', 'Multi-property Support'],
          },
        ].map((plan) => (
          <div key={plan.tier} className={`rounded-3xl p-5 border shadow-xs ${plan.color} flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between">
                <span className={`text-[10px] uppercase font-bold px-2.5 py-1 rounded-full ${plan.badge}`}>
                  {plan.tier} Tier
                </span>
                <span className="text-xs font-bold text-stone-500">{plan.count} Concessions</span>
              </div>
              <p className="text-2xl font-black text-stone-900 mt-3">{plan.price}</p>
              <ul className="mt-3 space-y-1.5 text-xs text-stone-600">
                {plan.features.map((f, idx) => (
                  <li key={idx} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* Upgrade Verification Queue */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div>
            <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-purple-600" />
              Package Upgrade Review Queue ({pendingRequests.length})
            </h3>
            <p className="text-xs text-stone-500">
              Validate proof-of-payment receipts submitted by Botswana operators upgrading their tiers.
            </p>
          </div>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="p-8 text-center text-stone-500 text-xs">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2 opacity-80" />
            No pending package upgrade requests. All operator subscriptions are up to date!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="p-5 rounded-2xl bg-purple-50/50 border border-purple-200 flex flex-col justify-between space-y-4 hover:border-purple-400 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-stone-900 text-base">{req.businessName}</h4>
                    <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-purple-200 text-purple-900">
                      Upgrade to {req.requestedPackage}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-1">
                    Submitted: {new Date(req.submittedAt).toLocaleDateString()} • Method: {req.paymentMethod}
                  </p>
                  <p className="text-sm font-black text-purple-950 mt-2">
                    P{req.monthlyCostBWP || 450} / month subscription
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-purple-200/60">
                  <button
                    onClick={() => setInspectRequest(req)}
                    className="flex-1 py-2 px-3 bg-white hover:bg-stone-50 text-stone-800 text-xs font-bold rounded-xl border border-stone-200 flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Payment Proof
                  </button>
                  <button
                    disabled={isProcessing}
                    onClick={() => handleReject(req)}
                    className="py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                  <button
                    disabled={isProcessing}
                    onClick={() => handleApprove(req)}
                    className="py-2 px-4 bg-purple-700 hover:bg-purple-600 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve Upgrade
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Inspect Proof Modal */}
      {inspectRequest && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold text-stone-900 text-lg">Proof of Payment Verification</h3>
              </div>
              <button
                onClick={() => setInspectRequest(null)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-stone-700">
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                <div className="flex justify-between">
                  <span className="text-stone-500">Business:</span>
                  <span className="font-bold text-stone-900">{inspectRequest.businessName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Target Package:</span>
                  <span className="font-bold text-purple-700">{inspectRequest.requestedPackage} Tier</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Payment Gateway/Bank:</span>
                  <span className="font-bold text-stone-900">{inspectRequest.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Amount:</span>
                  <span className="font-black text-emerald-700 text-sm">P{inspectRequest.monthlyCostBWP || 450}</span>
                </div>
              </div>

              {(inspectRequest.paymentProofUrl || inspectRequest.proofUrl) ? (
                <div className="space-y-1">
                  <p className="font-bold text-stone-800 text-xs">Attached Payment Slip / Receipt:</p>
                  <div className="rounded-2xl overflow-hidden border border-stone-200 max-h-64 bg-stone-100 flex items-center justify-center">
                    <img
                      src={inspectRequest.paymentProofUrl || inspectRequest.proofUrl}
                      alt="Payment proof"
                      className="max-h-64 object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-stone-100 rounded-2xl text-center text-stone-500 text-xs">
                  Direct Bank Reference or Mobile Money SMS verification attached.
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                onClick={() => setInspectRequest(null)}
                className="py-2 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                disabled={isProcessing}
                onClick={() => handleApprove(inspectRequest)}
                className="py-2 px-4 bg-purple-700 hover:bg-purple-600 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Upgrade Tier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
