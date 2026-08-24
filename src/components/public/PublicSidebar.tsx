import React from 'react';
import {
  Home,
  Compass,
  MapPin,
  Bot,
  Calendar,
  Bookmark,
  MessageSquare,
  Tag,
  Star,
  Bell,
  Settings,
  X,
  LayoutDashboard,
  BarChart3,
  Building2,
  Image,
  FileText,
  Users,
  Sparkles,
  TreePine,
  Luggage,
  LogOut,
} from 'lucide-react';
import { UserRole } from '../../types';

interface PublicSidebarProps {
  currentRole: 'tourist' | 'business';
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export const PublicSidebar: React.FC<PublicSidebarProps> = ({
  currentRole,
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
  onLogout,
}) => {
  const touristItems = [
    { id: 't-home', label: 'Home', icon: Home },
    { id: 't-wildlife', label: 'Wildlife Explorer', icon: TreePine },
    { id: 't-lodges', label: 'Lodges Guide', icon: Building2 },
    { id: 't-explore', label: 'Explore Businesses', icon: Compass },
    { id: 't-safari', label: 'Safari Experiences', icon: Luggage },
    { id: 't-map', label: 'Interactive Maps', icon: MapPin },
    { id: 't-ai', label: 'AI Travel Assistant', icon: Bot, highlight: true },
    { id: 't-bookings', label: 'My Bookings', icon: Calendar },
    { id: 't-saved', label: 'Saved Places', icon: Bookmark },
    { id: 't-messages', label: 'Messages', icon: MessageSquare },
    { id: 't-promos', label: 'Promotions & Deals', icon: Tag },
    { id: 't-reviews', label: 'Reviews', icon: Star },
    { id: 't-notifications', label: 'Notifications', icon: Bell },
    { id: 't-profile', label: 'Profile Settings', icon: Settings },
  ];

  const businessItems = [
    { id: 'b-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'b-analytics', label: 'Core Analytics', icon: BarChart3 },
    { id: 'b-bookings', label: 'Bookings', icon: Calendar },
    { id: 'b-listings', label: 'Rooms & Listings', icon: Building2 },
    { id: 'b-promos', label: 'Promotion Creator', icon: Tag },
    { id: 'b-messages', label: 'Messages', icon: MessageSquare },
    { id: 'b-reports', label: 'Reports', icon: FileText, highlight: true },
    { id: 'b-gallery', label: 'Media Gallery', icon: Image },
    { id: 'b-explore', label: 'Explore Businesses', icon: Compass },
    { id: 'b-logs', label: 'Operator Private Logs', icon: FileText },
    { id: 'b-networking', label: 'Peer Networking', icon: Users },
    { id: 'b-upgrade', label: 'Package Upgrade', icon: Sparkles, highlight: true },
    { id: 'b-profile', label: 'Business Profile', icon: Building2 },
    { id: 'b-notifications', label: 'Notifications', icon: Bell },
    { id: 'b-settings', label: 'Settings', icon: Settings },
  ];

  const items = currentRole === 'tourist' ? touristItems : businessItems;

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Left Sidebar Panel */}
      <aside
        className={`fixed md:sticky top-[86px] left-0 h-[calc(100vh-86px)] w-72 bg-stone-900 border-r border-stone-800 z-40 transition-transform duration-300 flex flex-col justify-between shrink-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-4 overflow-y-auto custom-scrollbar flex-1 space-y-1">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-stone-800">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
                {currentRole === 'tourist' ? 'Tourist Explorer' : 'Business Operator'}
              </p>
              <h2 className="text-sm font-bold text-stone-200">
                {currentRole === 'tourist' ? 'Discover Botswana' : 'Operator Management'}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="md:hidden p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all group ${
                  isActive
                    ? currentRole === 'tourist'
                      ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-stone-950 font-bold shadow-md shadow-amber-900/20'
                      : 'bg-gradient-to-r from-teal-600 to-teal-700 text-white font-bold shadow-md shadow-teal-900/20'
                    : item.highlight
                    ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? currentRole === 'tourist'
                          ? 'text-stone-950'
                          : 'text-white'
                        : item.highlight
                        ? 'text-amber-400'
                        : 'text-stone-400 group-hover:text-amber-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom User Quick Card */}
        <div className="p-4 border-t border-stone-800 bg-stone-950/60">
          <button
            onClick={onLogout}
            className="w-full py-2 px-3 rounded-xl bg-stone-800/80 hover:bg-stone-700 text-stone-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out / Switch Role</span>
          </button>
        </div>
      </aside>
    </>
  );
};
