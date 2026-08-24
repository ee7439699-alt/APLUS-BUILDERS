import React from 'react';
import { Compass, Menu, Bell, UserCheck, Briefcase } from 'lucide-react';
import { UserRole } from '../../types';

interface PublicNavbarProps {
  currentRole: 'tourist' | 'business';
  onSelectRole: (role: 'tourist' | 'business') => void;
  onToggleSidebar: () => void;
  activeModuleTitle: string;
  unreadNotificationsCount?: number;
}

export const PublicNavbar: React.FC<PublicNavbarProps> = ({
  currentRole,
  onSelectRole,
  onToggleSidebar,
  activeModuleTitle,
  unreadNotificationsCount = 2,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-stone-900 text-stone-100 border-b border-stone-800 shadow-sm">
      {/* Top Public Role Switcher Banner */}
      <div className="bg-gradient-to-r from-stone-950 via-stone-900 to-amber-950/40 text-stone-300 text-xs py-1 px-4 flex flex-wrap items-center justify-between gap-2 border-b border-stone-800">
        <div className="flex items-center gap-1.5 font-medium text-amber-200/90 text-[11px]">
          <span>TourBots Botswana Tourism Experience:</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onSelectRole('tourist')}
            className={`px-3 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
              currentRole === 'tourist'
                ? 'bg-amber-500 text-stone-950 shadow font-bold'
                : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Tourist Explorer</span>
          </button>

          <button
            onClick={() => onSelectRole('business')}
            className={`px-3 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
              currentRole === 'business'
                ? 'bg-teal-500 text-stone-950 shadow font-bold'
                : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Business Operator</span>
          </button>
        </div>
      </div>

      {/* Main Bar */}
      <div className="px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-xl bg-stone-800 text-stone-200 hover:bg-stone-700 transition-colors"
            aria-label="Toggle Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <img
              src="/tourbots-emblem.png"
              alt="TourBots Logo"
              className="w-9 h-9 object-contain rounded-xl shadow-md border border-amber-500/30 bg-stone-950/40 p-0.5"
              referrerPolicy="no-referrer"
            />
            <div>
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
                TourBots{' '}
                <span className="text-amber-400 font-normal text-xs uppercase tracking-widest bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
                  Botswana
                </span>
              </h1>
              <p className="text-[10px] text-stone-400 hidden sm:block">Discover Botswana With Ease</p>
            </div>
          </div>
        </div>

        {/* Center Current Module Title */}
        <div className="hidden lg:block text-center">
          <span className="text-xs uppercase font-semibold text-stone-400 tracking-wider">Current View</span>
          <p className="text-sm font-semibold text-amber-200">{activeModuleTitle}</p>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <button className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors relative">
              <Bell className="w-5 h-5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 bg-stone-800/80 border border-stone-700/60 rounded-xl py-1 px-3">
            <div
              className={`w-7 h-7 rounded-full text-stone-950 font-bold flex items-center justify-center text-xs shadow ${
                currentRole === 'tourist' ? 'bg-amber-500' : 'bg-teal-500'
              }`}
            >
              {currentRole === 'tourist' ? 'TM' : 'CL'}
            </div>
            <div className="text-left hidden sm:block text-xs">
              <p className="font-semibold text-stone-100 leading-tight">
                {currentRole === 'tourist' ? 'Teedzani M.' : 'Chobe River Lodge'}
              </p>
              <p className="text-[10px] text-amber-400 capitalize">{currentRole} Portal</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
