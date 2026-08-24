import React from 'react';
import {
  LayoutDashboard,
  Building2,
  Users,
  Calendar,
  Image,
  Sparkles,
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
  LogOut,
  X,
  Shield,
  ExternalLink,
} from 'lucide-react';
import { AdminRole } from '../../types';

interface AdminSidebarProps {
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  onExitToPublic: () => void;
  adminRole: AdminRole;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
  onLogout,
  onExitToPublic,
  adminRole,
}) => {
  const adminItems = [
    { id: 'a-dashboard', label: '1. Dashboard', icon: LayoutDashboard },
    { id: 'a-businesses', label: '2. Business Management', icon: Building2, badge: 'Live' },
    { id: 'a-tourists', label: '3. Tourist Management', icon: Users },
    { id: 'a-bookings', label: '4. Bookings', icon: Calendar },
    { id: 'a-listings', label: '5. Listings & Media', icon: Image },
    { id: 'a-packages', label: '6. Packages & Subscriptions', icon: Sparkles },
    { id: 'a-payments', label: '7. Payments', icon: CreditCard },
    { id: 'a-experience', label: '8. Guest Experience', icon: Star },
    { id: 'a-emergency', label: '9. Emergency & Escalations', icon: ShieldAlert, highlight: true },
    { id: 'a-messages', label: '10. Messages & Comms', icon: MessageSquare },
    { id: 'a-guides', label: '11. Tour Guides', icon: Compass },
    { id: 'a-reports', label: '12. Reports', icon: FileText },
    { id: 'a-analytics', label: '13. Analytics & Insights', icon: BarChart3 },
    { id: 'a-locations', label: '14. Locations & Tourism Data', icon: MapPin },
    { id: 'a-content', label: '15. Content & Featured Places', icon: Layers },
    { id: 'a-notifications', label: '16. Notifications', icon: Bell },
    { id: 'a-complaints', label: '17. Complaints & Support', icon: LifeBuoy },
    { id: 'a-audit', label: '18. Audit Logs', icon: History },
    { id: 'a-health', label: '19. System Health', icon: Activity },
    { id: 'a-settings', label: '20. Settings & RBAC', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/70 z-40 md:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Left Admin Sidebar Panel */}
      <aside
        className={`fixed md:sticky top-[86px] left-0 h-[calc(100vh-86px)] w-72 bg-stone-900 border-r border-stone-800 z-40 transition-transform duration-300 flex flex-col justify-between shrink-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-4 overflow-y-auto custom-scrollbar flex-1 space-y-1">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-stone-800">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Governance</span>
              </div>
              <h2 className="text-sm font-bold text-stone-200">
                20 Master Modules
              </h2>
            </div>
            <button
              onClick={onClose}
              className="md:hidden p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {adminItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition-all group ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-stone-950 font-bold shadow-md shadow-emerald-950/40'
                    : item.highlight
                    ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? 'text-stone-950'
                        : item.highlight
                        ? 'text-emerald-400'
                        : 'text-stone-400 group-hover:text-emerald-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
                {'badge' in item && item.badge && (
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-500 text-stone-950 uppercase shrink-0">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-stone-800 bg-stone-950/70 space-y-2">
          <button
            onClick={onExitToPublic}
            className="w-full py-2 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
            <span>Open Public Tourist/Biz App</span>
          </button>

          <button
            onClick={onLogout}
            className="w-full py-2 px-3 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors border border-rose-900/50"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out of Admin</span>
          </button>
        </div>
      </aside>
    </>
  );
};
