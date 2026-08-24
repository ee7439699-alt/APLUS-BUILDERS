import React, { useState, useEffect } from 'react';
import {
  Settings,
  Shield,
  UserCheck,
  Key,
  Database,
  Save,
  CheckCircle2,
  Lock,
  Globe,
  Sliders,
  Phone,
  DollarSign,
  FileCheck,
} from 'lucide-react';
import { AdminRole, AdminUser } from '../../types';
import {
  getAdminSystemConfig,
  saveAdminSystemConfig,
  getAdminUsers,
  logAuditEvent,
} from '../../services/adminService';

interface AdminSettingsRBACProps {
  currentRole: AdminRole;
  onRoleChange: (newRole: AdminRole) => void;
}

export const AdminSettingsRBAC: React.FC<AdminSettingsRBACProps> = ({
  currentRole,
  onRoleChange,
}) => {
  const [config, setConfig] = useState<any>({
    platformName: 'TourBots Botswana',
    currency: 'BWP',
    vatRate: 14,
    emergencyPhone: '+267 71 000 000',
    btoStrictComplianceEnforced: true,
    autoApproveReviews: false,
    maintenanceMode: false,
  });

  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    getAdminSystemConfig().then(setConfig);
    getAdminUsers().then(setAdminUsers);
  }, []);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveAdminSystemConfig(config);
    logAuditEvent({
      actorName: 'Super Admin Operator',
      actorEmail: 'admin@tourbots.com',
      actorRole: currentRole,
      actionType: 'UPDATE_SYSTEM_CONFIG',
      targetEntity: 'SystemConfig',
      targetId: 'sys-config',
      details: `Updated platform settings (Emergency Hotline: ${config.emergencyPhone}, VAT: ${config.vatRate}%, BTO strict: ${config.btoStrictComplianceEnforced})`,
      status: 'Success',
    });
    setToastMessage('Platform system settings saved successfully.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const roleDefinitions: { role: AdminRole; title: string; desc: string; access: string }[] = [
    {
      role: 'Super Admin',
      title: 'Super Administrator',
      desc: 'Unrestricted master governance across all 20 modules, security policies, and administrative keys.',
      access: 'All 20 Admin Modules • Master Override Authority',
    },
    {
      role: 'Business Administrator',
      title: 'Business & Concession Admin',
      desc: 'Manages lodge onboarding, concession vetting, listings inventory, and chalet media.',
      access: 'Business Management, Listings, Packages, Guides',
    },
    {
      role: 'Finance Administrator',
      title: 'Finance & Treasury Admin',
      desc: 'Oversees BWP transaction ledgers, subscription tier upgrades, and proof of payment approvals.',
      access: 'Payments, Subscriptions, Financial Reports',
    },
    {
      role: 'Tourism Administrator',
      title: 'Tourism & BTO Liaison',
      desc: 'Controls national parks data, tour guide licensure, BTO compliance, and curated safari content.',
      access: 'Locations, Tour Guides, Content CMS, Tourism Reports',
    },
    {
      role: 'Customer Support',
      title: 'Guest Experience & Support Agent',
      desc: 'Handles helpdesk conflict tickets, emergency escalation dispatches, and guest reviews.',
      access: 'Emergencies, Messages, Complaints, Guest Experience',
    },
    {
      role: 'Technical Administrator',
      title: 'Technical Systems Admin',
      desc: 'Monitors microservice heartbeats, Firestore latencies, and forensic governance audit trails.',
      access: 'System Health, Audit Logs, Diagnostics, System Settings',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5" />
              Module 20
            </span>
            <span className="text-xs text-stone-500 font-semibold">• Security & Platform Administration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Settings & Role-Based Access Control (RBAC)
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Configure system variables, Botswana tax rates, emergency hotline numbers, and assign administrative roles.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-stone-900 text-white p-3 rounded-2xl">
          <Shield className="w-5 h-5 text-amber-400" />
          <div>
            <p className="text-[10px] text-amber-400 font-bold uppercase">Active RBAC Persona</p>
            <p className="text-xs font-black">{currentRole}</p>
          </div>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* Role Switcher & RBAC Matrix */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-6">
        <div>
          <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-600" />
            Active Administrator Persona (RBAC Simulation)
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Switch administrative persona to verify module access privileges and governance rules.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {roleDefinitions.map((def) => {
            const isSelected = currentRole === def.role;
            return (
              <div
                key={def.role}
                onClick={() => onRoleChange(def.role)}
                className={`p-5 rounded-3xl border cursor-pointer transition-all flex flex-col justify-between space-y-3 ${
                  isSelected
                    ? 'bg-amber-50/70 border-amber-500 ring-2 ring-amber-400/40 shadow-sm'
                    : 'bg-stone-50 border-stone-200 hover:border-stone-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-900 text-sm">{def.title}</span>
                    {isSelected && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500 text-stone-950 font-black text-[10px]">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-500 mt-2 leading-relaxed">{def.desc}</p>
                </div>

                <div className="pt-2 border-t border-stone-200/60">
                  <span className="text-[10px] text-stone-400 font-bold uppercase block">Access Scope:</span>
                  <span className="text-xs font-semibold text-stone-800">{def.access}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Platform Global Settings Form */}
      <form onSubmit={handleSaveConfig} className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-6">
        <div>
          <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
            <Sliders className="w-4 h-4 text-stone-700" />
            Platform Parameters & Botswana Operations Config
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Operational variables, dispatch hotlines, currency defaults, and automated compliance toggles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="font-bold text-stone-800 block mb-1">Platform Name:</label>
            <input
              type="text"
              value={config.platformName || ''}
              onChange={(e) => setConfig({ ...config, platformName: e.target.value })}
              className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="font-bold text-stone-800 block mb-1">National Base Currency:</label>
            <input
              type="text"
              disabled
              value="BWP (Botswana Pula)"
              className="w-full p-2.5 bg-stone-100 border border-stone-200 rounded-xl text-xs font-medium text-stone-500"
            />
          </div>

          <div>
            <label className="font-bold text-stone-800 block mb-1">Botswana VAT Rate (%):</label>
            <input
              type="number"
              value={config.vatRate || 14}
              onChange={(e) => setConfig({ ...config, vatRate: Number(e.target.value) })}
              className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="font-bold text-stone-800 block mb-1">Emergency Medevac Hotline Number:</label>
            <input
              type="text"
              value={config.emergencyPhone || '+267 71 000 000'}
              onChange={(e) => setConfig({ ...config, emergencyPhone: e.target.value })}
              className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        <div className="space-y-3 pt-3 border-t border-stone-100 text-xs">
          <label className="flex items-center gap-3 p-3 bg-stone-50 rounded-2xl border border-stone-200 cursor-pointer">
            <input
              type="checkbox"
              checked={config.btoStrictComplianceEnforced}
              onChange={(e) => setConfig({ ...config, btoStrictComplianceEnforced: e.target.checked })}
              className="w-4 h-4 accent-amber-600 rounded"
            />
            <div>
              <p className="font-bold text-stone-900">Enforce Strict BTO License Verification</p>
              <p className="text-[11px] text-stone-500">Require manual or automated BTO license validation before publishing concession listings.</p>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 bg-stone-50 rounded-2xl border border-stone-200 cursor-pointer">
            <input
              type="checkbox"
              checked={config.autoApproveReviews}
              onChange={(e) => setConfig({ ...config, autoApproveReviews: e.target.checked })}
              className="w-4 h-4 accent-amber-600 rounded"
            />
            <div>
              <p className="font-bold text-stone-900">Auto-Approve Verified Guest Reviews</p>
              <p className="text-[11px] text-stone-500">Automatically display reviews from guests with confirmed reservation history.</p>
            </div>
          </label>
        </div>

        <div className="flex items-center justify-end pt-4 border-t border-stone-100">
          <button
            type="submit"
            className="py-2.5 px-5 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <Save className="w-3.5 h-3.5" /> Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
};
