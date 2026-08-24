import React from 'react';
import {
  Shield,
  Menu,
  Bell,
  Activity,
  LogOut,
  Sparkles,
  ExternalLink,
  Lock,
} from 'lucide-react';
import { AdminRole, AdminUserProfile } from '../../types';

interface AdminNavbarProps {
  adminProfile: AdminUserProfile | null;
  adminRole: AdminRole;
  activeModuleTitle: string;
  onToggleSidebar: () => void;
  onLogout: () => void;
  onExitToPublic: () => void;
}

export const AdminNavbar: React.FC<AdminNavbarProps> = ({
  adminProfile,
  adminRole,
  activeModuleTitle,
  onToggleSidebar,
  onLogout,
  onExitToPublic,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-stone-900 text-stone-100 border-b border-stone-800 shadow-md">
      {/* Top Operations Header */}
      <div className="bg-gradient-to-r from-emerald-950 via-stone-900 to-teal-950 text-emerald-300 text-xs py-1.5 px-4 flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/20">
        <div className="flex items-center gap-2 font-medium">
          <div className="flex items-center gap-1.5 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
            <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="font-bold text-[11px] uppercase tracking-wider text-emerald-300">
              Private Admin Portal
            </span>
          </div>
          <span className="text-stone-400 hidden sm:inline">•</span>
          <span className="text-stone-300 text-[11px] hidden sm:inline">
            TourBots Platform Governance & Infrastructure
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-semibold bg-emerald-900/40 px-2.5 py-0.5 rounded-md border border-emerald-700/50">
            <Activity className="w-3 h-3 animate-pulse text-emerald-400" />
            <span>All 20 Modules Operational</span>
          </div>

          <button
            onClick={onExitToPublic}
            className="text-stone-400 hover:text-amber-300 text-xs font-semibold flex items-center gap-1 px-2 py-0.5 rounded hover:bg-stone-800 transition-colors"
            title="Open Public Application"
          >
            <span>Public App</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Main Admin Bar */}
      <div className="px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-xl bg-stone-800 text-stone-200 hover:bg-stone-700 transition-colors"
            aria-label="Toggle Admin Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <img
              src="/tourbots-emblem.png"
              alt="TourBots Logo"
              className="w-9 h-9 object-contain rounded-xl shadow-md border border-emerald-500/40 bg-stone-950/60 p-0.5"
              referrerPolicy="no-referrer"
            />
            <div>
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
                TourBots <span className="text-emerald-400 font-bold text-xs uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Administration</span>
              </h1>
              <p className="text-[10px] text-stone-400 hidden sm:block">
                Republic of Botswana National Tourism Platform
              </p>
            </div>
          </div>
        </div>

        {/* Center Current Module Title */}
        <div className="hidden lg:block text-center">
          <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
            Operational Module
          </span>
          <p className="text-sm font-bold text-white">{activeModuleTitle}</p>
        </div>

        {/* Right Admin Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 bg-stone-800/90 border border-emerald-500/20 rounded-xl py-1 px-3">
            <div className="w-7 h-7 rounded-full bg-emerald-600 text-stone-950 font-black flex items-center justify-center text-xs shadow">
              {adminProfile?.name?.charAt(0) || 'A'}
            </div>
            <div className="text-left hidden sm:block text-xs">
              <p className="font-semibold text-stone-100 leading-tight">
                {adminProfile?.name || 'Administrator'}
              </p>
              <p className="text-[10px] text-emerald-400 font-bold">{adminRole}</p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="p-2 rounded-xl bg-stone-800 hover:bg-rose-950 hover:text-rose-300 text-stone-400 transition-colors"
            title="Sign Out of Admin"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
