import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Upload,
  Check,
  ShieldCheck,
  CreditCard,
  Building2,
  FileText,
  AlertCircle,
  Copy,
  CheckCircle2,
  Image as ImageIcon,
  ArrowRight,
  Clock,
  RotateCcw,
  Zap,
  Star,
  Info,
  X,
} from 'lucide-react';
import { PackageTier, PackageUpgradeRequest, BusinessListing } from '../../types';
import { AVAILABLE_PACKAGES } from '../../data/mockData';
import {
  submitPackageUpgrade,
  getPackageUpgradeRequests,
} from '../../services/firestoreService';

interface PackageUpgradeProps {
  business?: BusinessListing | null;
  onSubmitUpgrade?: (targetTier: PackageTier, proofName: string) => void;
  onRefresh?: () => void;
}

export const PackageUpgrade: React.FC<PackageUpgradeProps> = ({
  business,
  onSubmitUpgrade,
  onRefresh,
}) => {
  const currentTier: PackageTier = business?.packageTier || 'Enterprise';

  const [selectedTier, setSelectedTier] = useState<PackageTier>('Professional');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<
    'MyZaka' | 'Orange Money' | 'ABSA Bank'
  >('Orange Money');

  // File upload state
  const [file, setFile] = useState<File | null>(null);
  const [fileDataUrl, setFileDataUrl] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<string>('');
  const [fileType, setFileType] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Upgrade requests history
  const [requests, setRequests] = useState<PackageUpgradeRequest[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notes, setNotes] = useState<string>('');

  const bizId = business?.id || 'biz-001';
  const bizName = business?.businessName || 'Chobe Riverfront Game Lodge';

  // Load existing upgrade requests for this business
  useEffect(() => {
    loadRequests();
  }, [bizId]);

  const loadRequests = async () => {
    try {
      const list = await getPackageUpgradeRequests(bizId);
      setRequests(list);
    } catch (e) {
      console.warn('Error loading upgrade requests:', e);
    }
  };

  const paymentAccounts = [
    {
      id: 'MyZaka',
      name: 'MyZaka Mobile Money',
      accountLabel: 'Account Number',
      accountNumber: '75666237',
      instructions: 'Dial *167# on your BTC SIM, select Send Money, enter 75666237, and enter business name in reference.',
      color: 'border-emerald-500 bg-emerald-50 text-emerald-900',
      badge: 'BTC Smega / MyZaka',
    },
    {
      id: 'Orange Money',
      name: 'Orange Money',
      accountLabel: 'Orange Money Number',
      accountNumber: '72468080',
      instructions: 'Dial *145# on Orange, choose Pay Merchant or Transfer, enter 72468080, and save your SMS transaction receipt.',
      color: 'border-amber-500 bg-amber-50 text-amber-900',
      badge: 'Instant Mobile Transfer',
    },
    {
      id: 'ABSA Bank',
      name: 'ABSA Bank Botswana',
      accountLabel: 'Account Number',
      accountNumber: '1698479',
      instructions: 'EFT / Bank Deposit to ABSA Bank Botswana, Account: 1698479, Branch: Kasane / Gaborone Corporate. Ref: Your Business Name.',
      color: 'border-rose-500 bg-rose-50 text-rose-900',
      badge: 'EFT & Direct Deposit',
    },
  ];

  const handleCopyAccount = (accountNum: string, key: string) => {
    navigator.clipboard.writeText(accountNum);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (selectedFile: File) => {
    const validExtensions = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    const isPdf = selectedFile.name.toLowerCase().endsWith('.pdf') || selectedFile.type === 'application/pdf';
    const isImage = selectedFile.type.startsWith('image/') || /\.(jpg|jpeg|png)$/i.test(selectedFile.name);

    if (!isPdf && !isImage) {
      alert('⚠️ Invalid format. Please upload a JPG, JPEG, PNG image or a PDF document.');
      return;
    }

    if (selectedFile.size > 15 * 1024 * 1024) {
      alert('⚠️ File size exceeds 15MB limit. Please attach a compressed receipt.');
      return;
    }

    setFile(selectedFile);
    setFileName(selectedFile.name);
    setFileType(isPdf ? 'application/pdf' : 'image/jpeg');

    const formattedSize =
      selectedFile.size > 1024 * 1024
        ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`
        : `${(selectedFile.size / 1024).toFixed(1)} KB`;
    setFileSize(formattedSize);

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setFileDataUrl(event.target.result as string);
      }
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleClearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setFileName('');
    setFileDataUrl('');
    setFileSize('');
    setFileType('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const selectedPkgMeta = AVAILABLE_PACKAGES.find((p) => p.tier === selectedTier);
    const isFreeTier = selectedTier === 'Basic' || selectedTier === 'Free';
    const isDowngrade = currentTier === 'Enterprise' && selectedTier !== 'Enterprise';

    if (!isFreeTier && !fileDataUrl && !fileName) {
      alert('⚠️ Please upload your Proof of Payment receipt (JPG, PNG, or PDF) before submitting your upgrade request.');
      return;
    }

    setIsSubmitting(true);
    setSubmissionSuccess(null);

    const currentAccount = paymentAccounts.find((p) => p.id === selectedPaymentMethod);

    try {
      const newRequestPayload = {
        businessId: bizId,
        businessName: bizName,
        currentPackage: currentTier,
        requestedPackage: selectedTier,
        monthlyCostBWP: selectedPkgMeta?.monthlyCostBWP || 0,
        paymentMethod: isFreeTier ? 'Free Tier Downgrade' : selectedPaymentMethod,
        accountNumberUsed: isFreeTier ? 'N/A' : currentAccount?.accountNumber,
        paymentProofUrl: fileDataUrl || (isFreeTier ? 'downgrade-free-tier' : 'pending_upload'),
        proofFileName: fileName || (isFreeTier ? 'free_tier_switch.pdf' : 'deposit_proof.pdf'),
        proofFileType: fileType || 'image/jpeg',
        proofFileData: fileDataUrl,
        notes: notes.trim() || (isDowngrade ? 'Tier change requested by business owner.' : 'New tier expansion requested.'),
      };

      const result = await submitPackageUpgrade(newRequestPayload);

      if (onSubmitUpgrade) {
        onSubmitUpgrade(selectedTier, fileName || 'proof_receipt.pdf');
      }

      setSubmissionSuccess(
        `✅ Your request to migrate to ${selectedPkgMeta?.name || selectedTier} has been submitted to the Administrator! Status: Pending Approval.`
      );

      // Refresh list
      await loadRequests();
      if (onRefresh) onRefresh();

      // Reset form
      setFile(null);
      setFileDataUrl('');
      setFileName('');
      setFileSize('');
      setNotes('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: any) {
      alert(`⚠️ Failed to submit upgrade request: ${err?.message || 'Unknown error'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFreeSelected = selectedTier === 'Basic' || selectedTier === 'Free';
  const selectedPkgMeta = AVAILABLE_PACKAGES.find((p) => p.tier === selectedTier);

  return (
    <div className="space-y-6 animate-fade-in pb-16 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-full bg-gradient-to-l from-amber-600/10 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" /> Tier Expansion & Package Migration
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-stone-400">Current Plan:</span>
              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 font-bold text-xs rounded-full border border-amber-500/30 flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400" />
                {currentTier === 'Enterprise'
                  ? 'Premium Tier (Enterprise)'
                  : currentTier === 'Professional'
                  ? 'Standard Tier (Professional)'
                  : 'Free Tier (Basic)'}
              </span>
            </div>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5 text-white">Package Upgrade Centre</h2>
          <p className="text-xs text-stone-400 mt-1 max-w-2xl leading-relaxed">
            Upgrade your business plan for homepage feature banner spotlights, verified concessionaire badges, extended media limits, and priority search rankings across Botswana.
          </p>
        </div>
      </div>

      {/* Submission Success Toast */}
      {submissionSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl flex items-start gap-3 shadow-xs animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-xs font-bold">{submissionSuccess}</p>
            <p className="text-[11px] text-emerald-700 mt-0.5">
              The administrator has received your proof of payment and will review your package migration shortly. All existing bookings and content remain fully preserved.
            </p>
          </div>
          <button
            onClick={() => setSubmissionSuccess(null)}
            className="text-emerald-700 hover:text-emerald-900 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Recent Requests Status Widget */}
      {requests.length > 0 && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-stone-400" /> Recent Migration Requests
            </h3>
            <span className="text-[10px] text-stone-400">Auto-synced with Admin Hub</span>
          </div>

          <div className="space-y-2">
            {requests.map((req) => (
              <div
                key={req.id}
                className="p-3.5 rounded-2xl border border-stone-200 bg-stone-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-stone-900">
                      Target: {req.requestedPackage === 'Enterprise' ? 'Premium Tier' : req.requestedPackage === 'Professional' ? 'Standard Tier' : 'Free Tier'}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        req.status === 'Approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : req.status === 'Rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800 animate-pulse'
                      }`}
                    >
                      {req.status === 'Pending' ? 'Pending Approval' : req.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-500">
                    Payment Method: <strong className="text-stone-700">{req.paymentMethod}</strong> • Proof: {req.proofFileName || 'Receipt'} • Submitted: {new Date(req.submittedAt).toLocaleDateString()}
                  </p>
                  {req.rejectionReason && (
                    <p className="text-[11px] text-rose-600 font-medium">
                      Decline Reason: {req.rejectionReason}
                    </p>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[11px] font-bold text-stone-700">
                    {req.monthlyCostBWP ? `BWP ${req.monthlyCostBWP} / mo` : 'Free Tier'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Upgrade Form Container */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl space-y-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* SECTION 1: TARGET UPGRADE TIER */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-stone-900 uppercase tracking-wider">
                  1. Select Target Upgrade Tier
                </h3>
                <p className="text-xs text-stone-500">
                  Choose your desired business plan. You may upgrade or downgrade back to the Free Tier at any time.
                </p>
              </div>
              <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                All 3 Tiers Available
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              {AVAILABLE_PACKAGES.map((pkg) => {
                const isSelected = selectedTier === pkg.tier;
                const isCurrent = currentTier === pkg.tier;

                return (
                  <div
                    key={pkg.tier}
                    onClick={() => setSelectedTier(pkg.tier)}
                    className={`relative p-5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-amber-600 bg-amber-50/70 shadow-md ring-2 ring-amber-500/20'
                        : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50/50'
                    }`}
                  >
                    {isCurrent && (
                      <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 bg-stone-900 text-white text-[10px] font-bold rounded-full shadow-xs">
                        Current Plan
                      </span>
                    )}

                    {pkg.tier === 'Enterprise' && !isCurrent && (
                      <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white text-[10px] font-extrabold rounded-full shadow-xs">
                        Most Popular
                      </span>
                    )}

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded-md">
                          {pkg.badgeLabel}
                        </span>
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                            isSelected
                              ? 'border-amber-600 bg-amber-600 text-white'
                              : 'border-stone-300 bg-white'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-extrabold text-stone-900 text-base">{pkg.name}</h4>
                        <div className="mt-1 flex items-baseline gap-1">
                          <span className="text-xl font-black text-stone-900">
                            {pkg.monthlyCostBWP === 0 ? 'Free' : `BWP ${pkg.monthlyCostBWP}`}
                          </span>
                          <span className="text-xs text-stone-500 font-medium">
                            {pkg.monthlyCostBWP === 0 ? 'Forever' : '/ month'}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">{pkg.description}</p>
                      </div>

                      <div className="border-t border-stone-200/80 pt-3 space-y-1.5">
                        <p className="text-[10px] font-bold text-stone-700 uppercase tracking-wider">
                          Key Inclusions:
                        </p>
                        {pkg.keyBenefits.slice(0, 4).map((b, i) => (
                          <div key={i} className="flex items-start gap-1.5 text-[11px] text-stone-600">
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{b}</span>
                          </div>
                        ))}
                      </div>

                      {pkg.limitations && pkg.limitations.length > 0 && (
                        <div className="border-t border-stone-200/60 pt-2 space-y-1">
                          <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                            Limitations:
                          </p>
                          {pkg.limitations.map((lim, i) => (
                            <div key={i} className="flex items-start gap-1.5 text-[10px] text-stone-500">
                              <Info className="w-3 h-3 text-stone-400 shrink-0 mt-0.5" />
                              <span>{lim}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-200/60 text-center">
                      <span
                        className={`text-xs font-bold ${
                          isSelected ? 'text-amber-700' : 'text-stone-600'
                        }`}
                      >
                        {isSelected
                          ? '✓ Selected'
                          : isCurrent
                          ? 'Active Plan'
                          : pkg.monthlyCostBWP === 0
                          ? 'Downgrade to Free'
                          : 'Select Package'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 2: PAYMENT METHODS (Shown if Paid Tier is selected) */}
          {!isFreeSelected ? (
            <div className="space-y-4 pt-2 border-t border-stone-200">
              <div>
                <h3 className="text-sm font-extrabold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-amber-600" /> 2. Select Payment Method
                </h3>
                <p className="text-xs text-stone-500">
                  Deposit <strong className="text-stone-800">BWP {selectedPkgMeta?.monthlyCostBWP}</strong> into one of our official Botswana payment accounts below:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {paymentAccounts.map((acc) => {
                  const isSelected = selectedPaymentMethod === acc.id;
                  const isCopied = copiedKey === acc.id;

                  return (
                    <div
                      key={acc.id}
                      onClick={() => setSelectedPaymentMethod(acc.id as any)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all space-y-3 flex flex-col justify-between ${
                        isSelected
                          ? 'border-amber-600 bg-amber-50/80 shadow-md ring-2 ring-amber-500/10'
                          : 'border-stone-200 bg-white hover:border-stone-300'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">
                            {acc.badge}
                          </span>
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              isSelected
                                ? 'border-amber-600 bg-amber-600 text-white'
                                : 'border-stone-300 bg-white'
                            }`}
                          >
                            {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </div>
                        </div>

                        <h4 className="font-bold text-stone-900 text-sm">{acc.name}</h4>
                        <p className="text-[11px] text-stone-500">{acc.accountLabel}</p>

                        <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-stone-200">
                          <span className="font-mono font-extrabold text-stone-900 text-sm tracking-wide">
                            {acc.accountNumber}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyAccount(acc.accountNumber, acc.id);
                            }}
                            className="p-1 text-stone-500 hover:text-amber-700 hover:bg-stone-100 rounded-md transition-all"
                            title="Copy account number"
                          >
                            {isCopied ? (
                              <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5">
                                <Check className="w-3 h-3" /> Copied
                              </span>
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <p className="text-[10px] text-stone-500 leading-tight">{acc.instructions}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl text-blue-900 flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold">Free Tier Downgrade Selected (BWP 0)</h4>
                <p className="text-[11px] text-blue-700 mt-0.5">
                  No payment or proof of payment is required for the Free Tier. When submitted, the administrator will approve your downgrade and adjust your feature limits accordingly. All your existing content, listings, and bookings will remain safe.
                </p>
              </div>
            </div>
          )}

          {/* SECTION 3: PROOF OF PAYMENT UPLOAD */}
          {!isFreeSelected && (
            <div className="space-y-3 pt-2 border-t border-stone-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Upload className="w-4 h-4 text-amber-600" /> 3. Upload Proof of Payment
                  </h3>
                  <p className="text-xs text-stone-500">
                    Attach your bank deposit receipt or mobile money SMS confirmation screenshot.
                  </p>
                </div>
                <span className="text-[11px] text-stone-400 font-medium">Supported: JPG, PNG, PDF</span>
              </div>

              {/* Hidden File Input */}
              <input
                ref={fileInputRef}
                type="file"
                id="paymentProofFileInput"
                accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />

              {/* Drag and Drop / Click Upload Box */}
              {!fileName ? (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all space-y-3 ${
                    isDragOver
                      ? 'border-amber-500 bg-amber-50 scale-[1.01]'
                      : 'border-stone-300 bg-stone-50 hover:bg-stone-100 hover:border-amber-400'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-white shadow-xs border border-stone-200 flex items-center justify-center mx-auto text-amber-600">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <button
                      type="button"
                      id="uploadPictureButton"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-xs inline-flex items-center gap-1.5 transition-all"
                    >
                      <ImageIcon className="w-4 h-4" /> Upload Picture / PDF Receipt
                    </button>
                    <p className="text-xs text-stone-600 mt-2 font-medium">
                      or drag & drop your payment proof file here
                    </p>
                    <p className="text-[10px] text-stone-400 mt-1">
                      Max file size: 15MB • Formats: JPG, JPEG, PNG, PDF
                    </p>
                  </div>
                </div>
              ) : (
                /* Selected File Preview Card */
                <div className="p-4 bg-stone-50 rounded-2xl border border-stone-300 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    {fileType === 'application/pdf' ? (
                      <div className="w-12 h-12 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0 font-bold text-xs">
                        <FileText className="w-6 h-6" />
                      </div>
                    ) : fileDataUrl ? (
                      <img
                        src={fileDataUrl}
                        alt="Proof Preview"
                        className="w-12 h-12 rounded-xl object-cover border border-stone-200 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                        <ImageIcon className="w-6 h-6" />
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="text-xs font-bold text-stone-900 truncate">{fileName}</p>
                      <div className="flex items-center gap-2 text-[11px] text-stone-500 mt-0.5">
                        <span>{fileSize}</span>
                        <span>•</span>
                        <span className="text-emerald-700 font-semibold flex items-center gap-0.5">
                          <CheckCircle2 className="w-3 h-3" /> Ready to submit
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 bg-white hover:bg-stone-100 text-stone-700 text-xs font-bold rounded-lg border border-stone-200 shadow-2xs"
                    >
                      Change
                    </button>
                    <button
                      type="button"
                      onClick={handleClearFile}
                      className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-all"
                      title="Remove file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Optional Notes */}
          <div className="space-y-1 pt-2 border-t border-stone-200">
            <label className="block text-xs font-bold text-stone-700">
              Additional Notes for Administrator (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Upgrading for peak season marketing campaigns..."
              className="w-full text-xs p-3 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50"
            />
          </div>

          {/* Submission Button */}
          <div className="pt-2">
            <button
              type="submit"
              id="submitPackageUpgradeButton"
              disabled={isSubmitting}
              className={`w-full py-4 font-bold text-xs sm:text-sm rounded-2xl shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                isFreeSelected
                  ? 'bg-stone-900 hover:bg-stone-800 text-white'
                  : 'bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 hover:from-emerald-500 hover:to-emerald-600 text-white'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Submitting Request to Administrator...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>
                    {isFreeSelected
                      ? 'Submit Downgrade to Free Tier (Pending Approval)'
                      : `Submit ${selectedPkgMeta?.name || selectedTier} Upgrade (BWP ${selectedPkgMeta?.monthlyCostBWP} / mo)`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
            <p className="text-center text-[11px] text-stone-400 mt-2">
              Protected by TourBots Data Guarantee: Your existing bookings, messages, media items, listings, and tour guide records will never be deleted during tier migration.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
