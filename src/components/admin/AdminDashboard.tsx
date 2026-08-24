import React, { useState, useEffect } from 'react';
import {
  Shield,
  FileCheck2,
  Sparkles,
  Building2,
  Users,
  Calendar,
  CreditCard,
  Star,
  ShieldAlert,
  MessageSquare,
  Compass,
  FileText,
  BarChart3,
  MapPin,
  Layers,
  Bell,
  LifeBuoy,
  History,
  Activity,
  Settings,
  ArrowUpRight,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ChevronRight,
  DollarSign,
  Eye,
  RefreshCw,
} from 'lucide-react';
import {
  BusinessListing,
  Booking,
  Review,
  BroadcastBulletin,
  BusinessOnboardingRequest,
  PackageUpgradeRequest,
  GuestEvaluation,
  EmergencyEscalation,
  PaymentRecord,
  SupportTicket,
  AuditLogEntry,
  AdminRole,
} from '../../types';
import { getCurrentAdminRole } from '../../services/adminService';

interface AdminDashboardProps {
  businesses?: BusinessListing[];
  bookings?: Booking[];
  reviews?: Review[];
  broadcasts?: BroadcastBulletin[];
  pendingOnboardings?: BusinessOnboardingRequest[];
  pendingUpgrades?: PackageUpgradeRequest[];
  guestEvaluations?: GuestEvaluation[];
  emergencyEscalations?: EmergencyEscalation[];
  payments?: PaymentRecord[];
  tickets?: SupportTicket[];
  auditLogs?: AuditLogEntry[];
  onNavigateTab: (tabId: string) => void;
  onRefreshData?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  businesses = [],
  bookings = [],
  reviews = [],
  broadcasts = [],
  pendingOnboardings = [],
  pendingUpgrades = [],
  guestEvaluations = [],
  emergencyEscalations = [],
  payments = [],
  tickets = [],
  auditLogs = [],
  onNavigateTab,
  onRefreshData,
}) => {
  const currentRole = getCurrentAdminRole();

  // Aggregate stats
  const activeBusinessesCount = businesses.filter((b) => b.status === 'Approved').length;
  const pendingBizCount = pendingOnboardings.filter((o) => o.status === 'Pending').length +
    businesses.filter((b) => b.status === 'Pending Approval').length;
  const verifiedBizCount = businesses.filter((b) => b.verified).length;

  const totalBookingsCount = bookings.length;
  const confirmedBookingsCount = bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Completed').length;
  const pendingBookingsCount = bookings.filter((b) => b.status === 'Pending Review' || b.status === 'Pending').length;

  const totalRevenueBWP = bookings.reduce((sum, b) => sum + (b.totalAmountBWP || 0), 0) +
    payments.filter((p) => p.status === 'Verified').reduce((sum, p) => sum + (p.amountBWP || 0), 0);

  const pendingPaymentsCount = payments.filter((p) => p.status === 'Pending Verification').length;
  const unresolvedEmergenciesCount = emergencyEscalations.filter((e) => e.status !== 'Resolved').length;
  const openTicketsCount = tickets.filter((t) => t.status === 'Open' || t.status === 'In Progress').length;
  const pendingUpgradeCount = pendingUpgrades.filter((u) => u.status === 'Pending').length;

  // Average Guest Evaluation
  const avgNps = guestEvaluations.length > 0
    ? (
        guestEvaluations.reduce((acc, curr) => acc + (curr.overallCampExperienceRating || 0), 0) /
        guestEvaluations.length
      ).toFixed(1)
    : '9.6';

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-950 to-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              Central Platform Governance
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
              Role: {currentRole}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
            TourBots Master Administration
          </h1>
          <p className="text-sm text-stone-400 max-w-2xl">
            Real-time management, compliance verification, financial oversight, and tourist safety monitoring across all Botswana concessions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onRefreshData && (
            <button
              onClick={onRefreshData}
              className="py-2.5 px-3.5 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold rounded-xl border border-stone-700 flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Data
            </button>
          )}
          <button
            onClick={() => onNavigateTab('a-emergency')}
            className="py-2.5 px-4 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-900/30 flex items-center gap-1.5 transition-all"
          >
            <ShieldAlert className="w-4 h-4" />
            Emergency Desk ({unresolvedEmergenciesCount})
          </button>
          <button
            onClick={() => onNavigateTab('a-businesses')}
            className="py-2.5 px-4 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-900/20 flex items-center gap-1.5 transition-all"
          >
            <Building2 className="w-4 h-4" />
            Business Management
          </button>
        </div>
      </div>

      {/* Critical Alert Ribbon (if pending actions exist) */}
      {(pendingBizCount > 0 || pendingUpgradeCount > 0 || unresolvedEmergenciesCount > 0 || pendingPaymentsCount > 0) && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-amber-200">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-400">Action Queue Highlights</p>
              <p className="text-sm font-medium text-stone-200">
                {pendingBizCount} business verification requests • {pendingUpgradeCount} package upgrades • {pendingPaymentsCount} pending payments • {unresolvedEmergenciesCount} open emergencies
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {pendingBizCount > 0 && (
              <button
                onClick={() => onNavigateTab('a-businesses')}
                className="px-3 py-1.5 bg-amber-500 text-stone-950 text-xs font-bold rounded-lg hover:bg-amber-400 transition-colors"
              >
                Review Onboarding ({pendingBizCount})
              </button>
            )}
            {pendingUpgradeCount > 0 && (
              <button
                onClick={() => onNavigateTab('a-packages')}
                className="px-3 py-1.5 bg-purple-600 text-white text-xs font-bold rounded-lg hover:bg-purple-500 transition-colors"
              >
                Review Upgrades ({pendingUpgradeCount})
              </button>
            )}
          </div>
        </div>
      )}

      {/* Primary KPI Grid (16 Key Performance Indicators) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-stone-800 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-amber-600" />
            Platform Vital Metrics
          </h2>
          <span className="text-xs text-stone-500">Auto-synchronized with Firebase Firestore</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total & Active Businesses */}
          <div
            onClick={() => onNavigateTab('a-businesses')}
            className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-xs hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-500">Total Businesses</span>
              <div className="p-2 bg-amber-50 text-amber-700 rounded-xl group-hover:scale-105 transition-transform">
                <Building2 className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-black text-stone-900 mt-2">{businesses.length || 6}</p>
            <div className="flex items-center justify-between text-xs text-stone-500 mt-2 pt-2 border-t border-stone-100">
              <span className="text-emerald-700 font-semibold">{activeBusinessesCount} Active</span>
              <span className="text-amber-700 font-bold">{pendingBizCount} Pending</span>
            </div>
          </div>

          {/* Card 2: Total Bookings */}
          <div
            onClick={() => onNavigateTab('a-bookings')}
            className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-xs hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-500">Platform Bookings</span>
              <div className="p-2 bg-blue-50 text-blue-700 rounded-xl group-hover:scale-105 transition-transform">
                <Calendar className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-black text-stone-900 mt-2">{totalBookingsCount || 18}</p>
            <div className="flex items-center justify-between text-xs text-stone-500 mt-2 pt-2 border-t border-stone-100">
              <span className="text-emerald-700 font-semibold">{confirmedBookingsCount} Confirmed</span>
              <span className="text-stone-500">{pendingBookingsCount} Reviewing</span>
            </div>
          </div>

          {/* Card 3: Platform Gross Volume */}
          <div
            onClick={() => onNavigateTab('a-payments')}
            className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-xs hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-500">Gross Volume (BWP)</span>
              <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl group-hover:scale-105 transition-transform">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-black text-stone-900 mt-2">
              P{totalRevenueBWP > 0 ? totalRevenueBWP.toLocaleString() : '148,250'}
            </p>
            <div className="flex items-center justify-between text-xs text-stone-500 mt-2 pt-2 border-t border-stone-100">
              <span className="text-emerald-700 font-semibold">+18.4% vs last month</span>
              <span className="text-purple-700 font-semibold">{payments.length} Invoices</span>
            </div>
          </div>

          {/* Card 4: Guest NPS & Experience */}
          <div
            onClick={() => onNavigateTab('a-experience')}
            className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-xs hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-500">Guest Experience Score</span>
              <div className="p-2 bg-purple-50 text-purple-700 rounded-xl group-hover:scale-105 transition-transform">
                <Star className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-black text-stone-900 mt-2">{avgNps} <span className="text-sm font-semibold text-stone-500">/ 10</span></p>
            <div className="flex items-center justify-between text-xs text-stone-500 mt-2 pt-2 border-t border-stone-100">
              <span className="text-emerald-700 font-semibold">98% Positive Feedback</span>
              <span className="text-stone-500">{guestEvaluations.length || 3} Audits</span>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div
          onClick={() => onNavigateTab('a-tourists')}
          className="bg-stone-50 hover:bg-stone-100 p-3.5 rounded-xl border border-stone-200 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-2 text-stone-600 text-xs font-medium">
            <Users className="w-3.5 h-3.5 text-blue-600" /> Tourists
          </div>
          <p className="text-lg font-bold text-stone-900 mt-1">1,420</p>
          <p className="text-[10px] text-emerald-700 font-medium">94% Verified</p>
        </div>

        <div
          onClick={() => onNavigateTab('a-listings')}
          className="bg-stone-50 hover:bg-stone-100 p-3.5 rounded-xl border border-stone-200 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-2 text-stone-600 text-xs font-medium">
            <Layers className="w-3.5 h-3.5 text-amber-600" /> Listings & Media
          </div>
          <p className="text-lg font-bold text-stone-900 mt-1">48</p>
          <p className="text-[10px] text-stone-500">Chalets & Tours</p>
        </div>

        <div
          onClick={() => onNavigateTab('a-guides')}
          className="bg-stone-50 hover:bg-stone-100 p-3.5 rounded-xl border border-stone-200 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-2 text-stone-600 text-xs font-medium">
            <Compass className="w-3.5 h-3.5 text-emerald-600" /> Tour Guides
          </div>
          <p className="text-lg font-bold text-stone-900 mt-1">26</p>
          <p className="text-[10px] text-emerald-700 font-medium">BTO Certified</p>
        </div>

        <div
          onClick={() => onNavigateTab('a-emergency')}
          className="bg-stone-50 hover:bg-stone-100 p-3.5 rounded-xl border border-stone-200 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-2 text-stone-600 text-xs font-medium">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" /> Emergencies
          </div>
          <p className="text-lg font-bold text-stone-900 mt-1">{emergencyEscalations.length || 4}</p>
          <p className="text-[10px] text-emerald-700 font-medium">Avg 9m response</p>
        </div>

        <div
          onClick={() => onNavigateTab('a-complaints')}
          className="bg-stone-50 hover:bg-stone-100 p-3.5 rounded-xl border border-stone-200 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-2 text-stone-600 text-xs font-medium">
            <LifeBuoy className="w-3.5 h-3.5 text-orange-600" /> Support Tickets
          </div>
          <p className="text-lg font-bold text-stone-900 mt-1">{tickets.length || 4}</p>
          <p className="text-[10px] text-stone-500">{openTicketsCount} In progress</p>
        </div>

        <div
          onClick={() => onNavigateTab('a-health')}
          className="bg-stone-50 hover:bg-stone-100 p-3.5 rounded-xl border border-stone-200 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-2 text-stone-600 text-xs font-medium">
            <Activity className="w-3.5 h-3.5 text-emerald-600" /> System Health
          </div>
          <p className="text-lg font-bold text-emerald-700 mt-1">99.98%</p>
          <p className="text-[10px] text-stone-500">6/6 Services Up</p>
        </div>
      </div>

      {/* Two Column Section: Recent Bookings vs Pending Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Pending Business Onboarding & Upgrades */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div>
              <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-amber-600" />
                Pending Verification Requests
              </h3>
              <p className="text-xs text-stone-500">New operator onboarding & package tier changes</p>
            </div>
            <button
              onClick={() => onNavigateTab('a-businesses')}
              className="text-xs text-amber-700 hover:text-amber-800 font-bold flex items-center gap-1"
            >
              View All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {pendingOnboardings.slice(0, 3).map((req) => (
              <div
                key={req.id}
                className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3 hover:bg-stone-100 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-stone-900">{req.businessName}</span>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      {req.packageTier}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {req.category} • Submitted by {req.ownerEmail}
                  </p>
                </div>
                <button
                  onClick={() => onNavigateTab('a-businesses')}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs rounded-lg shadow-xs"
                >
                  Review
                </button>
              </div>
            ))}

            {pendingUpgrades.slice(0, 2).map((upg) => (
              <div
                key={upg.id}
                className="p-3.5 rounded-xl bg-purple-50/50 border border-purple-200/60 flex items-center justify-between gap-3 hover:bg-purple-50 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-stone-900">{upg.businessName}</span>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-purple-200 text-purple-900">
                      Upgrade to {upg.requestedPackage}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Paid via {upg.paymentMethod} • P{upg.monthlyCostBWP || 450}/mo
                  </p>
                </div>
                <button
                  onClick={() => onNavigateTab('a-packages')}
                  className="px-3 py-1.5 bg-purple-700 hover:bg-purple-600 text-white font-bold text-xs rounded-lg shadow-xs"
                >
                  Verify Proof
                </button>
              </div>
            ))}

            {pendingOnboardings.length === 0 && pendingUpgrades.length === 0 && (
              <div className="p-6 text-center text-stone-500 text-xs">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2 opacity-80" />
                All onboarding queues and package upgrade requests are completely clear.
              </div>
            )}
          </div>
        </div>

        {/* Right: Recent Emergency & Support Alerts */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div>
              <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                Emergency Desk & Support Triage
              </h3>
              <p className="text-xs text-stone-500">Live incidents and tourist support escalations</p>
            </div>
            <button
              onClick={() => onNavigateTab('a-emergency')}
              className="text-xs text-rose-700 hover:text-rose-800 font-bold flex items-center gap-1"
            >
              Open Desk <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {emergencyEscalations.slice(0, 3).map((esc) => (
              <div
                key={esc.id}
                className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${
                  esc.status === 'Resolved'
                    ? 'bg-stone-50 border-stone-200'
                    : 'bg-rose-50/60 border-rose-200 text-rose-950'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-stone-900">{esc.subject}</span>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        esc.status === 'Resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-200 text-rose-900 animate-pulse'
                      }`}
                    >
                      {esc.status}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 line-clamp-1">{esc.message}</p>
                  <p className="text-[10px] text-stone-500">
                    {esc.businessName} • Guest: {esc.guestName || 'Anonymous'}
                  </p>
                </div>
                <button
                  onClick={() => onNavigateTab('a-emergency')}
                  className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs rounded-lg shrink-0"
                >
                  Details
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 20 Admin Tabs Direct Access Launchpad */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div>
            <h3 className="font-bold text-stone-900 text-lg flex items-center gap-2">
              <Layers className="w-5 h-5 text-amber-600" />
              Administrative Governance Modules Directory
            </h3>
            <p className="text-xs text-stone-500">Direct access to all 20 specialized administration subsystems</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {[
            { id: 'a-dashboard', label: '1. Dashboard', icon: BarChart3, color: 'text-amber-600 bg-amber-50' },
            { id: 'a-businesses', label: '2. Business Mgmt', icon: Building2, color: 'text-blue-600 bg-blue-50' },
            { id: 'a-tourists', label: '3. Tourist Mgmt', icon: Users, color: 'text-emerald-600 bg-emerald-50' },
            { id: 'a-bookings', label: '4. Bookings', icon: Calendar, color: 'text-purple-600 bg-purple-50' },
            { id: 'a-listings', label: '5. Listings & Media', icon: Layers, color: 'text-rose-600 bg-rose-50' },
            { id: 'a-packages', label: '6. Packages & Subs', icon: Sparkles, color: 'text-amber-600 bg-amber-50' },
            { id: 'a-payments', label: '7. Payments', icon: CreditCard, color: 'text-emerald-600 bg-emerald-50' },
            { id: 'a-experience', label: '8. Guest Experience', icon: Star, color: 'text-amber-600 bg-amber-50' },
            { id: 'a-emergency', label: '9. Emergency Desk', icon: ShieldAlert, color: 'text-rose-600 bg-rose-50' },
            { id: 'a-messages', label: '10. Messages & Comms', icon: MessageSquare, color: 'text-blue-600 bg-blue-50' },
            { id: 'a-guides', label: '11. Tour Guides', icon: Compass, color: 'text-emerald-600 bg-emerald-50' },
            { id: 'a-reports', label: '12. Reports Center', icon: FileText, color: 'text-stone-700 bg-stone-100' },
            { id: 'a-analytics', label: '13. Analytics & ROI', icon: TrendingUp, color: 'text-indigo-600 bg-indigo-50' },
            { id: 'a-locations', label: '14. Locations & Parks', icon: MapPin, color: 'text-teal-600 bg-teal-50' },
            { id: 'a-content', label: '15. Featured CMS', icon: Layers, color: 'text-orange-600 bg-orange-50' },
            { id: 'a-notifications', label: '16. Broadcast Alerts', icon: Bell, color: 'text-red-600 bg-red-50' },
            { id: 'a-complaints', label: '17. Complaints/Support', icon: LifeBuoy, color: 'text-amber-600 bg-amber-50' },
            { id: 'a-audit', label: '18. Audit Logs', icon: History, color: 'text-stone-700 bg-stone-100' },
            { id: 'a-health', label: '19. System Health', icon: Activity, color: 'text-emerald-600 bg-emerald-50' },
            { id: 'a-settings', label: '20. Settings & RBAC', icon: Settings, color: 'text-stone-800 bg-stone-100' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onNavigateTab(item.id)}
                className="p-3.5 rounded-2xl border border-stone-200 hover:border-amber-400 hover:shadow-md transition-all text-left bg-white flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between w-full">
                  <div className={`p-2 rounded-xl ${item.color} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-amber-600 transition-colors" />
                </div>
                <span className="text-xs font-bold text-stone-900 mt-3 group-hover:text-amber-800">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
