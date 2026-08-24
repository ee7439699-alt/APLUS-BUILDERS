import React, { useState } from 'react';
import {
  Building2,
  FileCheck2,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  Shield,
  Eye,
  Phone,
  Mail,
  MapPin,
  FileText,
  DollarSign,
  ExternalLink,
  MessageSquare,
  BadgeCheck,
  Ban,
  RotateCcw,
  Star,
  Layers,
  ChevronDown,
  X,
  Lock,
} from 'lucide-react';
import { BusinessListing, BusinessOnboardingRequest, PackageTier, BusinessCategory } from '../../types';
import { logAuditEvent } from '../../services/adminService';

interface AdminBusinessManagementProps {
  businesses: BusinessListing[];
  onboardingQueue?: BusinessOnboardingRequest[];
  pendingOnboardings?: BusinessOnboardingRequest[];
  onApproveBusiness?: (reqId: string, bizId: string) => Promise<void>;
  onRejectBusiness?: (reqId: string, bizId: string) => Promise<void>;
  onApprove?: (reqId: string, bizId: string) => Promise<void>;
  onReject?: (reqId: string, bizId: string) => Promise<void>;
  onRefreshData?: () => void;
  onRefresh?: (retryAttempt?: number) => Promise<void>;
  onNavigateTab?: (tab: any) => void;
}

export const AdminBusinessManagement: React.FC<AdminBusinessManagementProps> = ({
  businesses = [],
  onboardingQueue = [],
  pendingOnboardings = [],
  onApproveBusiness,
  onRejectBusiness,
  onApprove,
  onReject,
  onRefreshData,
  onRefresh,
  onNavigateTab,
}) => {
  const actualQueue = onboardingQueue.length > 0 ? onboardingQueue : pendingOnboardings;
  const executeApprove = onApproveBusiness || onApprove || (async () => {});
  const executeReject = onRejectBusiness || onReject || (async () => {});
  const [activeSubTab, setActiveSubTab] = useState<'all' | 'queue' | 'suspended'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [inspectBiz, setInspectBiz] = useState<BusinessListing | null>(null);
  const [inspectQueueReq, setInspectQueueReq] = useState<BusinessOnboardingRequest | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  // Local state for instant optimistic updates
  const [localBusinesses, setLocalBusinesses] = useState<BusinessListing[]>(businesses);

  // Sync props
  React.useEffect(() => {
    setLocalBusinesses(businesses);
  }, [businesses]);

  const pendingRequests = actualQueue.filter((q) => q.status === 'Pending');

  // Filter businesses
  const filteredBusinesses = localBusinesses.filter((b) => {
    const matchesSearch =
      b.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.location.townVillage.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.location.district.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCat = selectedCategory === 'all' || b.category === selectedCategory;
    const matchesTier = selectedTier === 'all' || b.packageTier === selectedTier;

    if (activeSubTab === 'suspended') {
      return matchesSearch && matchesCat && matchesTier && b.status === 'Rejected';
    }
    if (activeSubTab === 'all') {
      return matchesSearch && matchesCat && matchesTier && b.status !== 'Rejected';
    }
    return matchesSearch && matchesCat && matchesTier;
  });

  const handleApprove = async (reqId: string, bizId: string) => {
    setIsProcessing(true);
    try {
      await executeApprove(reqId, bizId);
      logAuditEvent({
        actorName: 'Business Administrator',
        actorEmail: 'admin@tourbots.com',
        actorRole: 'Business Administrator',
        actionType: 'APPROVE_BUSINESS',
        targetEntity: 'BusinessListing',
        targetId: bizId,
        details: `Approved business registration request ${reqId} for ${bizId}.`,
        status: 'Success',
      });
      setActionSuccessMessage('Business successfully approved and published with verified status!');
      setInspectQueueReq(null);
      setTimeout(() => setActionSuccessMessage(null), 4000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (reqId: string, bizId: string) => {
    setIsProcessing(true);
    try {
      await executeReject(reqId, bizId);
      logAuditEvent({
        actorName: 'Business Administrator',
        actorEmail: 'admin@tourbots.com',
        actorRole: 'Business Administrator',
        actionType: 'REJECT_BUSINESS',
        targetEntity: 'BusinessListing',
        targetId: bizId,
        details: `Rejected business registration request ${reqId} for ${bizId}.`,
        status: 'Warning',
      });
      setActionSuccessMessage('Business onboarding request rejected.');
      setInspectQueueReq(null);
      setTimeout(() => setActionSuccessMessage(null), 4000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleVerified = (bizId: string) => {
    setLocalBusinesses((prev) =>
      prev.map((b) => {
        if (b.id === bizId) {
          const nextVal = !b.verified;
          logAuditEvent({
            actorName: 'Business Administrator',
            actorEmail: 'admin@tourbots.com',
            actorRole: 'Business Administrator',
            actionType: 'UPDATE_LISTING',
            targetEntity: 'BusinessListing',
            targetId: bizId,
            details: `Toggled Verified Concessionaire Badge to ${nextVal ? 'VERIFIED' : 'UNVERIFIED'} for ${b.businessName}.`,
            status: 'Success',
          });
          return { ...b, verified: nextVal };
        }
        return b;
      })
    );
  };

  const handleToggleFeatured = (bizId: string) => {
    setLocalBusinesses((prev) =>
      prev.map((b) => {
        if (b.id === bizId) {
          const nextVal = !b.featured;
          logAuditEvent({
            actorName: 'Business Administrator',
            actorEmail: 'admin@tourbots.com',
            actorRole: 'Business Administrator',
            actionType: 'UPDATE_LISTING',
            targetEntity: 'BusinessListing',
            targetId: bizId,
            details: `Toggled Homepage Featured Billboard to ${nextVal ? 'FEATURED' : 'STANDARD'} for ${b.businessName}.`,
            status: 'Success',
          });
          return { ...b, featured: nextVal };
        }
        return b;
      })
    );
  };

  const handleToggleSuspend = (bizId: string, currentStatus: string) => {
    const isSuspending = currentStatus !== 'Rejected';
    setLocalBusinesses((prev) =>
      prev.map((b) => {
        if (b.id === bizId) {
          return { ...b, status: isSuspending ? 'Rejected' : 'Approved' };
        }
        return b;
      })
    );
    logAuditEvent({
      actorName: 'Business Administrator',
      actorEmail: 'admin@tourbots.com',
      actorRole: 'Business Administrator',
      actionType: isSuspending ? 'SUSPEND_BUSINESS' : 'REACTIVATE_BUSINESS',
      targetEntity: 'BusinessListing',
      targetId: bizId,
      details: `${isSuspending ? 'Suspended' : 'Reactivated'} business concession ${bizId}.`,
      status: isSuspending ? 'Warning' : 'Success',
    });
    setActionSuccessMessage(`Business account has been ${isSuspending ? 'suspended' : 'reactivated'}.`);
    setTimeout(() => setActionSuccessMessage(null), 3000);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              Module 02
            </span>
            <span className="text-xs text-stone-500 font-semibold">• BTO Concession Governance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Business & Operator Management
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Oversee Botswana eco-lodges, safari camps, mokoro operators, tour guides, verification queues, and compliance badges.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab('queue')}
            className="py-2 px-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <FileCheck2 className="w-4 h-4" />
            Verification Queue ({pendingRequests.length})
          </button>
        </div>
      </div>

      {/* Success Notification Alert */}
      {actionSuccessMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {actionSuccessMessage}
        </div>
      )}

      {/* Sub-tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('all')}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'all'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          All Active Concessionaires ({localBusinesses.filter((b) => b.status !== 'Rejected').length})
        </button>
        <button
          onClick={() => setActiveSubTab('queue')}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeSubTab === 'queue'
              ? 'bg-amber-600 text-stone-950 shadow-xs'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <FileCheck2 className="w-3.5 h-3.5" />
          Onboarding Queue
          {pendingRequests.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-stone-900 text-amber-300 text-[10px] font-black">
              {pendingRequests.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveSubTab('suspended')}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'suspended'
              ? 'bg-rose-700 text-white shadow-xs'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          Suspended Accounts ({localBusinesses.filter((b) => b.status === 'Rejected').length})
        </button>
      </div>

      {/* QUEUE VIEW */}
      {activeSubTab === 'queue' && (
        <div className="space-y-4">
          {pendingRequests.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-stone-200">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-stone-800">Verification Queue is Empty</h3>
              <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
                All submitted Botswana tourism business applications have been reviewed. New onboarding requests will appear here with license attachments.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs hover:border-amber-400 transition-all space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 uppercase">
                        {req.packageTier} Tier
                      </span>
                      <h3 className="font-bold text-stone-900 text-base mt-1">{req.businessName}</h3>
                      <p className="text-xs text-stone-500">{req.category} • {req.locationSummary}</p>
                    </div>
                    <span className="text-[10px] text-stone-400">
                      {new Date(req.submittedAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="p-3 bg-stone-50 rounded-2xl border border-stone-100 text-xs space-y-1 text-stone-600">
                    <p><strong>Owner Email:</strong> {req.ownerEmail}</p>
                    <p><strong>Payment Method:</strong> {req.paymentMethod}</p>
                    {req.notes && <p><strong>Notes:</strong> {req.notes}</p>}
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
                    <button
                      onClick={() => setInspectQueueReq(req)}
                      className="flex-1 py-2 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" /> Inspect Details
                    </button>
                    <button
                      disabled={isProcessing}
                      onClick={() => handleReject(req.id, req.businessId)}
                      className="py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                    <button
                      disabled={isProcessing}
                      onClick={() => handleApprove(req.id, req.businessId)}
                      className="py-2 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Publish
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ALL BUSINESSES / SUSPENDED TABLE */}
      {activeSubTab !== 'queue' && (
        <div className="space-y-4">
          {/* Filter Toolbar */}
          <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by business name, town, district, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
              >
                <option value="all">All Categories</option>
                <option value="Safari Camps">Safari Camps</option>
                <option value="Lodges">Lodges</option>
                <option value="Boat Cruises">Boat Cruises</option>
                <option value="Tour Guides">Tour Guides</option>
                <option value="Travel Tours">Travel Tours</option>
                <option value="Cultural Experiences">Cultural Experiences</option>
              </select>

              <select
                value={selectedTier}
                onChange={(e) => setSelectedTier(e.target.value)}
                className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
              >
                <option value="all">All Packages</option>
                <option value="Basic">Basic (Free)</option>
                <option value="Standard">Standard (P450)</option>
                <option value="Professional">Professional</option>
                <option value="Enterprise">Enterprise (P1,200)</option>
              </select>
            </div>
          </div>

          {/* Business Table */}
          <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-700">
                <thead className="bg-stone-50 text-stone-500 font-bold border-b border-stone-200 uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Business & Concession</th>
                    <th className="py-3 px-4">Category & Location</th>
                    <th className="py-3 px-4">Tier & Price</th>
                    <th className="py-3 px-4">Badges & Spotlight</th>
                    <th className="py-3 px-4">Rating</th>
                    <th className="py-3 px-4 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredBusinesses.map((biz) => (
                    <tr key={biz.id} className="hover:bg-stone-50/80 transition-colors">
                      {/* Name & Photo */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={biz.coverImage || 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=100&q=80'}
                            alt={biz.businessName}
                            className="w-10 h-10 rounded-xl object-cover border border-stone-200 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <p className="font-bold text-stone-900 text-sm flex items-center gap-1">
                              {biz.businessName}
                              {biz.verified && <BadgeCheck className="w-4 h-4 text-blue-600 inline" />}
                            </p>
                            <p className="text-[11px] text-stone-400">{biz.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Category & Location */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-stone-800">{biz.category}</span>
                        <p className="text-[11px] text-stone-500">
                          {biz.location.townVillage}, {biz.location.district}
                        </p>
                      </td>

                      {/* Package Tier */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                            biz.packageTier === 'Enterprise'
                              ? 'bg-purple-100 text-purple-800'
                              : biz.packageTier === 'Professional' || biz.packageTier === 'Standard'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {biz.packageTier}
                        </span>
                        <p className="text-[10px] text-stone-500 mt-0.5">{biz.priceRange}</p>
                      </td>

                      {/* Badges Toggles */}
                      <td className="py-3.5 px-4 space-y-1">
                        <button
                          onClick={() => handleToggleVerified(biz.id)}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 transition-colors ${
                            biz.verified
                              ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                              : 'bg-stone-50 text-stone-400 border-stone-200 hover:bg-stone-100'
                          }`}
                        >
                          <BadgeCheck className="w-3 h-3" />
                          {biz.verified ? 'Verified Concession' : 'Unverified'}
                        </button>
                        <button
                          onClick={() => handleToggleFeatured(biz.id)}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 transition-colors ${
                            biz.featured
                              ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                              : 'bg-stone-50 text-stone-400 border-stone-200 hover:bg-stone-100'
                          }`}
                        >
                          <Sparkles className="w-3 h-3" />
                          {biz.featured ? 'Featured Top Banner' : 'Not Featured'}
                        </button>
                      </td>

                      {/* Rating */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1 font-bold text-stone-800">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          {biz.rating || 4.8}
                          <span className="text-stone-400 text-[10px]">({biz.reviewCount || 12})</span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setInspectBiz(biz)}
                            className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                            title="Inspect Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleToggleSuspend(biz.id, biz.status)}
                            className={`p-1.5 rounded-lg text-xs font-bold ${
                              biz.status === 'Rejected'
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                            }`}
                            title={biz.status === 'Rejected' ? 'Reactivate Account' : 'Suspend Account'}
                          >
                            {biz.status === 'Rejected' ? <RotateCcw className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Inspect Business Modal */}
      {inspectBiz && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-stone-900 text-lg">Concessionaire Profile Dossier</h3>
              </div>
              <button
                onClick={() => setInspectBiz(null)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-stone-700">
              <div className="relative rounded-2xl overflow-hidden h-40">
                <img
                  src={inspectBiz.coverImage}
                  alt={inspectBiz.businessName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4 text-white">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                      {inspectBiz.category} • {inspectBiz.packageTier} Tier
                    </span>
                    <h2 className="text-xl font-bold">{inspectBiz.businessName}</h2>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 bg-stone-50 rounded-2xl border border-stone-200">
                <div>
                  <p className="text-[10px] text-stone-400 uppercase font-bold">Office Line</p>
                  <p className="font-semibold text-stone-900">{inspectBiz.officeLine}</p>
                </div>
                <div>
                  <p className="text-[10px] text-stone-400 uppercase font-bold">Official WhatsApp</p>
                  <p className="font-semibold text-stone-900">{inspectBiz.whatsapp}</p>
                </div>
                <div>
                  <p className="text-[10px] text-stone-400 uppercase font-bold">Emergency Hotline</p>
                  <p className="font-semibold text-rose-700">{inspectBiz.emergencyContact || '24/7 Available'}</p>
                </div>
                <div>
                  <p className="text-[10px] text-stone-400 uppercase font-bold">GPS Coordinates</p>
                  <p className="font-semibold text-stone-900">
                    {inspectBiz.location.lat.toFixed(4)}, {inspectBiz.location.lng.toFixed(4)}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider mb-1">Concession Description</h4>
                <p className="text-stone-600 leading-relaxed bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                  {inspectBiz.bio}
                </p>
              </div>

              {inspectBiz.mediaItems && inspectBiz.mediaItems.length > 0 && (
                <div>
                  <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider mb-2">
                    Media Assets ({inspectBiz.mediaItems.length})
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    {inspectBiz.mediaItems.map((m) => (
                      <div key={m.id} className="relative rounded-xl overflow-hidden border border-stone-200 h-20 group">
                        <img
                          src={m.thumbnailUrl || m.url}
                          alt={m.title || 'Media'}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center p-1 text-white text-[9px] text-center transition-opacity">
                          {m.title || m.category}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                onClick={() => setInspectBiz(null)}
                className="py-2 px-4 bg-stone-900 text-white font-bold text-xs rounded-xl"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
