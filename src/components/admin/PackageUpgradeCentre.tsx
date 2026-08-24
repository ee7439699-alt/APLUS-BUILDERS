import React, { useState } from 'react';
import {
  Sparkles,
  Check,
  X,
  Building2,
  FileText,
  Eye,
  CreditCard,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Search,
  Filter,
  ShieldCheck,
  Clock,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { PackageUpgradeRequest, PackageTier } from '../../types';

interface PackageUpgradeCentreProps {
  requests: PackageUpgradeRequest[];
  onApproveUpgrade: (upgId: string, bizId: string, targetTier: PackageTier) => Promise<void> | void;
  onRejectUpgrade?: (upgId: string, bizId: string, reason?: string) => Promise<void> | void;
}

export const PackageUpgradeCentre: React.FC<PackageUpgradeCentreProps> = ({
  requests,
  onApproveUpgrade,
  onRejectUpgrade,
}) => {
  const [filterStatus, setFilterStatus] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProofModal, setSelectedProofModal] = useState<{
    url: string;
    title: string;
    fileType?: string;
    fileName?: string;
    req: PackageUpgradeRequest;
  } | null>(null);

  const [rejectingReq, setRejectingReq] = useState<PackageUpgradeRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const filteredRequests = requests.filter((r) => {
    const matchesFilter =
      filterStatus === 'All'
        ? true
        : filterStatus === 'Pending'
        ? r.status === 'Pending'
        : r.status === filterStatus;
    const matchesSearch =
      r.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.requestedPackage.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const pendingCount = requests.filter((r) => r.status === 'Pending').length;
  const approvedCount = requests.filter((r) => r.status === 'Approved').length;
  const rejectedCount = requests.filter((r) => r.status === 'Rejected').length;

  const handleApprove = async (req: PackageUpgradeRequest) => {
    setIsProcessing(true);
    try {
      await onApproveUpgrade(req.id, req.businessId, req.requestedPackage);
      alert(`⚡ Approved package migration for "${req.businessName}" to ${req.requestedPackage}! Features and permissions have been automatically migrated.`);
      if (selectedProofModal?.req.id === req.id) {
        setSelectedProofModal(null);
      }
    } catch (e: any) {
      alert(`⚠️ Approval error: ${e?.message || 'Failed to approve'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectingReq) return;
    setIsProcessing(true);
    try {
      if (onRejectUpgrade) {
        await onRejectUpgrade(
          rejectingReq.id,
          rejectingReq.businessId,
          rejectionReason || 'Payment deposit could not be verified.'
        );
      }
      alert(`Request for "${rejectingReq.businessName}" has been declined.`);
      setRejectingReq(null);
      setRejectionReason('');
      if (selectedProofModal?.req.id === rejectingReq.id) {
        setSelectedProofModal(null);
      }
    } catch (e: any) {
      alert(`⚠️ Rejection error: ${e?.message || 'Failed to reject'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Header */}
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Admin Tier Controls
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Package Upgrade Centre</h2>
          <p className="text-xs text-stone-400 mt-1 max-w-2xl">
            Review business tier upgrade and downgrade requests, inspect uploaded proof of payments (MyZaka, Orange Money, ABSA), and trigger automated feature migration.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-stone-800/80 p-3 rounded-2xl border border-stone-700">
          <div className="text-right">
            <p className="text-[10px] uppercase font-bold text-stone-400">Pending Review</p>
            <p className="text-xl font-extrabold text-amber-400">{pendingCount}</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'All', label: 'All Requests', count: requests.length },
            { id: 'Pending', label: 'Pending Approval', count: pendingCount },
            { id: 'Approved', label: 'Approved', count: approvedCount },
            { id: 'Rejected', label: 'Declined', count: rejectedCount },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                filterStatus === tab.id
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                  filterStatus === tab.id ? 'bg-stone-700 text-amber-300' : 'bg-stone-200 text-stone-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search business or payment method..."
            className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50"
          />
        </div>
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-xs space-y-3">
            <Sparkles className="w-10 h-10 text-stone-300 mx-auto" />
            <h3 className="text-base font-bold text-stone-800">No upgrade requests match this filter</h3>
            <p className="text-xs text-stone-500">
              When concessionaires request a package upgrade or tier change, it will appear here for review.
            </p>
          </div>
        ) : (
          filteredRequests.map((r) => {
            const isPending = r.status === 'Pending';
            const isApproved = r.status === 'Approved';
            const isRejected = r.status === 'Rejected';

            return (
              <div
                key={r.id}
                className={`bg-white rounded-3xl p-6 border transition-all shadow-xs space-y-4 ${
                  isPending ? 'border-amber-300 ring-2 ring-amber-500/10' : 'border-stone-200'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                          r.requestedPackage === 'Enterprise'
                            ? 'bg-purple-100 text-purple-900 border border-purple-200'
                            : r.requestedPackage === 'Professional'
                            ? 'bg-amber-100 text-amber-900 border border-amber-200'
                            : 'bg-stone-100 text-stone-800 border border-stone-200'
                        }`}
                      >
                        Target Plan: {r.requestedPackage === 'Enterprise' ? 'Premium Tier' : r.requestedPackage === 'Professional' ? 'Standard Tier' : 'Free Tier (Basic)'}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isApproved
                            ? 'bg-emerald-100 text-emerald-800'
                            : isRejected
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-900 font-extrabold'
                        }`}
                      >
                        Status: {r.status === 'Pending' ? 'Pending Approval' : r.status}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-stone-900 text-lg flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-stone-500" />
                      {r.businessName}
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Current Plan: <strong className="text-stone-700">{r.currentPackage}</strong> • Submitted:{' '}
                      {new Date(r.submittedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>

                  {/* Pricing / Account info */}
                  <div className="flex items-center gap-3">
                    <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200 text-right">
                      <p className="text-[10px] uppercase font-bold text-stone-500">Plan Rate</p>
                      <p className="text-sm font-extrabold text-stone-900">
                        {r.monthlyCostBWP ? `BWP ${r.monthlyCostBWP} / mo` : 'Free Tier'}
                      </p>
                    </div>

                    <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200">
                      <p className="text-[10px] uppercase font-bold text-stone-500">Payment Option</p>
                      <p className="text-xs font-bold text-stone-800 flex items-center gap-1">
                        <CreditCard className="w-3.5 h-3.5 text-amber-600" /> {r.paymentMethod}
                      </p>
                      {r.accountNumberUsed && r.accountNumberUsed !== 'N/A' && (
                        <p className="text-[10px] text-stone-500 font-mono">Acc: {r.accountNumberUsed}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Notes or Rejection Reason */}
                {r.notes && (
                  <p className="text-xs text-stone-600 bg-stone-50 p-3 rounded-xl border border-stone-200">
                    <strong className="text-stone-800">Concessionaire Note:</strong> {r.notes}
                  </p>
                )}

                {r.rejectionReason && (
                  <p className="text-xs text-rose-700 bg-rose-50 p-3 rounded-xl border border-rose-200">
                    <strong className="text-rose-900">Decline Reason:</strong> {r.rejectionReason}
                  </p>
                )}

                {/* Actions & Proof Preview */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2">
                    {r.paymentProofUrl && r.paymentProofUrl !== 'downgrade-free-tier' ? (
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedProofModal({
                            url: r.proofFileData || r.paymentProofUrl || '',
                            title: `Proof of Payment – ${r.businessName}`,
                            fileType: r.proofFileType || 'image/jpeg',
                            fileName: r.proofFileName || 'payment_receipt.pdf',
                            req: r,
                          })
                        }
                        className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl border border-stone-200 shadow-2xs flex items-center gap-1.5 transition-all"
                      >
                        <Eye className="w-3.5 h-3.5 text-amber-600" /> Inspect Proof of Payment ({r.proofFileName || 'Receipt'})
                      </button>
                    ) : (
                      <span className="text-xs text-stone-400 font-medium italic">
                        Free Tier (No deposit receipt required)
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {isPending && (
                      <>
                        <button
                          type="button"
                          onClick={() => setRejectingReq(r)}
                          disabled={isProcessing}
                          className="px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl border border-rose-200 shadow-2xs flex items-center gap-1.5 transition-all"
                        >
                          <X className="w-4 h-4" /> Decline Request
                        </button>

                        <button
                          type="button"
                          onClick={() => handleApprove(r)}
                          disabled={isProcessing}
                          className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition-all"
                        >
                          <Check className="w-4 h-4 stroke-[3]" /> Approve & Migrate Tier
                        </button>
                      </>
                    )}

                    {isApproved && (
                      <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Tier Active & Migrated
                      </span>
                    )}

                    {isRejected && (
                      <span className="text-xs font-bold text-rose-700 flex items-center gap-1">
                        <X className="w-4 h-4" /> Request Declined
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Proof of Payment Lightbox Modal */}
      {selectedProofModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-fade-in border border-stone-700">
            <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-900 text-white">
              <div>
                <h3 className="font-extrabold text-sm text-white">{selectedProofModal.title}</h3>
                <p className="text-xs text-stone-400">
                  {selectedProofModal.fileName} • {selectedProofModal.req.paymentMethod} (Account: {selectedProofModal.req.accountNumberUsed || 'Verified'})
                </p>
              </div>
              <button
                onClick={() => setSelectedProofModal(null)}
                className="p-1 text-stone-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 flex items-center justify-center bg-stone-100 min-h-[300px]">
              {selectedProofModal.fileType === 'application/pdf' ||
              selectedProofModal.fileName?.toLowerCase().endsWith('.pdf') ? (
                <div className="text-center space-y-3 p-6 bg-white rounded-2xl border border-stone-300 max-w-md">
                  <FileText className="w-16 h-16 text-rose-600 mx-auto" />
                  <h4 className="font-bold text-stone-900 text-sm">{selectedProofModal.fileName}</h4>
                  <p className="text-xs text-stone-500">
                    PDF Document format attached by {selectedProofModal.req.businessName}.
                  </p>
                  {selectedProofModal.url && (
                    <a
                      href={selectedProofModal.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-900 text-white text-xs font-bold rounded-xl"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Open / Download PDF
                    </a>
                  )}
                </div>
              ) : selectedProofModal.url ? (
                <img
                  src={selectedProofModal.url}
                  alt="Proof Document"
                  className="max-h-[60vh] max-w-full rounded-xl object-contain shadow-md border border-stone-300"
                />
              ) : (
                <p className="text-xs text-stone-500">Receipt preview unavailable.</p>
              )}
            </div>

            <div className="p-4 border-t border-stone-200 bg-stone-50 flex items-center justify-between">
              <span className="text-xs text-stone-500">
                Plan Requested: <strong className="text-stone-800">{selectedProofModal.req.requestedPackage}</strong>
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedProofModal(null)}
                  className="px-4 py-2 bg-white hover:bg-stone-100 text-stone-700 text-xs font-bold rounded-xl border border-stone-300"
                >
                  Close
                </button>

                {selectedProofModal.req.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => handleApprove(selectedProofModal.req)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Approve Upgrade
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectingReq && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-fade-in border border-stone-200">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-stone-900 flex items-center gap-2 text-rose-700">
                <AlertTriangle className="w-5 h-5 text-rose-600" /> Decline Upgrade Request
              </h3>
              <button
                onClick={() => setRejectingReq(null)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-600">
              Provide a reason for declining the upgrade request for <strong>{rejectingReq.businessName}</strong>. This note will be sent directly to the concessionaire.
            </p>

            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Deposit reference not found in bank statement, please verify transaction number..."
              className="w-full text-xs p-3 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-stone-50"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectingReq(null)}
                className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                disabled={isProcessing}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow flex items-center gap-1.5"
              >
                Confirm Decline
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
