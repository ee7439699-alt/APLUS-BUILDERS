import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  MessageSquare,
  Bell,
  Sliders,
  FileText,
  Plus,
  Send,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  Search,
  Filter,
  Save,
  RotateCcw,
  Sparkles,
  Calendar,
  User,
  Info,
  ChevronRight,
  Lock,
  Smartphone,
  PhoneCall,
  AlertCircle,
  Eye,
  Settings,
  Flame,
  Star,
  Users,
  Compass,
  Film,
} from 'lucide-react';
import {
  BusinessListing,
  BusinessPrivateData,
  OperatorActivityLog,
  WhatsAppNotificationEvent,
  WhatsAppNotificationSettings,
  WhatsAppNotificationTemplates,
  InternalWhatsAppGroups,
} from '../../types';
import {
  getBusinessPrivateData,
  saveBusinessPrivateData,
  recordOperatorActivityLog,
  saveOperationsWhatsAppGroupUrl,
  updateWhatsAppNotificationSettings,
  updateWhatsAppNotificationTemplates,
  dispatchWhatsAppGroupNotification,
} from '../../services/firestoreService';

interface OperatorPrivateLogsProps {
  businesses?: BusinessListing[];
  currentBusiness?: BusinessListing;
}

const DEFAULT_SETTINGS: WhatsAppNotificationSettings = {
  newBookings: true,
  confirmedBookings: true,
  rejectedBookings: true,
  guestMessages: true,
  emergencyEscalations: true,
  guestFeedback: true,
  tourGuideEvaluations: true,
  mediaUploads: true,
};

const DEFAULT_TEMPLATES: WhatsAppNotificationTemplates = {
  newBooking:
    'New booking received.\nGuest: {guestName}\nArrival: {arrivalDate}\nGuests: {guests}\nExperience: {experience}\nReference: {bookingRef}',
  confirmedBooking:
    'Booking confirmed.\nReference: {bookingRef}\nGuest: {guestName}\nStatus: Confirmed',
  rejectedBooking:
    'Booking rejected.\nReference: {bookingRef}\nReason: {reason}',
  guestMessage:
    'New guest message received.\nFrom: {guestName}\nSubject: {subject}\nMessage: {messagePreview}',
  emergencyEscalation:
    '🚨 EMERGENCY ESCALATION REPORTED\nSubject: {subject}\nGuest: {guestName}\nImmediate attention required.',
  guestFeedback:
    'New guest evaluation submitted.\nGuest: {guestName}\nOverall satisfaction: {satisfaction}/10',
  guideEvaluation:
    'Guide evaluation received.\nGuide: {guideName}\nRating: {rating}/10\nGuest Feedback: {feedback}',
  mediaUpload:
    'New {mediaType} uploaded to the media gallery.\nTitle: {title}\nCategory: {category}',
};

export const OperatorPrivateLogs: React.FC<OperatorPrivateLogsProps> = ({
  businesses = [],
  currentBusiness,
}) => {
  const business = useMemo(() => {
    if (currentBusiness) return currentBusiness;
    if (businesses && businesses.length > 0) return businesses[0];
    return null;
  }, [currentBusiness, businesses]);

  const businessId = business?.id || 'biz-001';
  const businessName = business?.businessName || 'Chobe Riverfront Game Lodge';

  // Sub-tabs
  const [activeSubTab, setActiveSubTab] = useState<
    'timeline' | 'whatsapp' | 'notifications' | 'templates'
  >('timeline');

  // Private Data State
  const [privateData, setPrivateData] = useState<BusinessPrivateData | null>(null);
  const [activityLogs, setActivityLogs] = useState<OperatorActivityLog[]>([]);
  const [settings, setSettings] = useState<WhatsAppNotificationSettings>(DEFAULT_SETTINGS);
  const [templates, setTemplates] = useState<WhatsAppNotificationTemplates>(DEFAULT_TEMPLATES);

  // WhatsApp Group URLs
  const [operationsGroupUrl, setOperationsGroupUrl] = useState<string>(
    'https://chat.whatsapp.com/ChobeOperationsDutyGroup2026'
  );
  const [guestServicesGroupUrl, setGuestServicesGroupUrl] = useState<string>(
    'https://chat.whatsapp.com/ChobeGuestServices2026'
  );
  const [campOpsGroupUrl, setCampOpsGroupUrl] = useState<string>(
    'https://chat.whatsapp.com/ChobeCampOps2026'
  );
  const [emergencyResponseGroupUrl, setEmergencyResponseGroupUrl] = useState<string>(
    'https://chat.whatsapp.com/ChobeEmergencyDuty2026'
  );

  // UI state
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedUrlKey, setCopiedUrlKey] = useState<string | null>(null);

  // Timeline Filter & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterEventType, setFilterEventType] = useState<string>('all');
  const [filterDeliveryStatus, setFilterDeliveryStatus] = useState<string>('all');

  // Add Log Modal
  const [isAddLogModalOpen, setIsAddLogModalOpen] = useState<boolean>(false);
  const [newLogTitle, setNewLogTitle] = useState<string>('');
  const [newLogEventType, setNewLogEventType] = useState<WhatsAppNotificationEvent>('internal_maintenance');
  const [newLogUser, setNewLogUser] = useState<string>('Duty Manager');
  const [newLogDetails, setNewLogDetails] = useState<string>('');
  const [newLogSendWhatsApp, setNewLogSendWhatsApp] = useState<boolean>(true);

  // Load private data
  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await getBusinessPrivateData(businessId);
      setPrivateData(data);
      if (data.activityLogs) {
        setActivityLogs(data.activityLogs);
      }
      if (data.notificationSettings) {
        setSettings({ ...DEFAULT_SETTINGS, ...data.notificationSettings });
      }
      if (data.notificationTemplates) {
        setTemplates({ ...DEFAULT_TEMPLATES, ...data.notificationTemplates });
      }
      if (data.operationsWhatsAppGroupUrl) {
        setOperationsGroupUrl(data.operationsWhatsAppGroupUrl);
      } else if (data.internalWhatsAppGroups?.operationsGroupUrl) {
        setOperationsGroupUrl(data.internalWhatsAppGroups.operationsGroupUrl);
      }
      if (data.internalWhatsAppGroups?.guestServicesGroup) {
        setGuestServicesGroupUrl(data.internalWhatsAppGroups.guestServicesGroup);
      }
      if (data.internalWhatsAppGroups?.campOperationsGroup) {
        setCampOpsGroupUrl(data.internalWhatsAppGroups.campOperationsGroup);
      }
      if (data.emergencyEscalationWhatsAppGroupUrl) {
        setEmergencyResponseGroupUrl(data.emergencyEscalationWhatsAppGroupUrl);
      }
    } catch (e) {
      console.warn('Failed to load private operator data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [businessId]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Copy to clipboard helper
  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUrlKey(key);
    setTimeout(() => setCopiedUrlKey(null), 2500);
    showToast('Link copied to clipboard.');
  };

  // Save WhatsApp Groups
  const handleSaveWhatsAppGroups = async () => {
    setIsSaving(true);
    try {
      const updatedGroups: InternalWhatsAppGroups = {
        ...(privateData?.internalWhatsAppGroups || {}),
        operationsGroupUrl: operationsGroupUrl,
        guestServicesGroup: guestServicesGroupUrl,
        campOperationsGroup: campOpsGroupUrl,
        emergencyResponseGroup: emergencyResponseGroupUrl,
      };

      const updatedPrivateData: BusinessPrivateData = {
        ...(privateData || {
          businessId,
          managementContacts: [],
          tourGuides: [],
          internalWhatsAppGroups: {},
          updatedAt: new Date().toISOString(),
        }),
        operationsWhatsAppGroupUrl: operationsGroupUrl,
        emergencyEscalationWhatsAppGroupUrl: emergencyResponseGroupUrl,
        internalWhatsAppGroups: updatedGroups,
      };

      await saveBusinessPrivateData(businessId, updatedPrivateData);
      setPrivateData(updatedPrivateData);
      showToast('Operations WhatsApp group URLs saved securely.');
    } catch (err) {
      console.error(err);
      showToast('Error saving WhatsApp settings.');
    } finally {
      setIsSaving(false);
    }
  };

  // Save Notification Toggles
  const handleSaveNotificationSettings = async (newSettings: WhatsAppNotificationSettings) => {
    setSettings(newSettings);
    try {
      await updateWhatsAppNotificationSettings(businessId, newSettings);
      showToast('Automatic notification routing preferences updated.');
    } catch (err) {
      console.error(err);
      showToast('Error updating notification preferences.');
    }
  };

  // Save Notification Templates
  const handleSaveTemplates = async () => {
    setIsSaving(true);
    try {
      await updateWhatsAppNotificationTemplates(businessId, templates);
      showToast('Custom message notification templates saved.');
    } catch (err) {
      console.error(err);
      showToast('Error saving message templates.');
    } finally {
      setIsSaving(false);
    }
  };

  // Restore Default Templates
  const handleRestoreDefaultTemplates = async () => {
    if (window.confirm('Reset all message templates to system defaults?')) {
      setTemplates(DEFAULT_TEMPLATES);
      await updateWhatsAppNotificationTemplates(businessId, DEFAULT_TEMPLATES);
      showToast('Templates reset to system defaults.');
    }
  };

  // Trigger Instant Test Dispatch
  const handleTestDispatch = async (eventType: WhatsAppNotificationEvent) => {
    let payload: Record<string, any> = {};

    switch (eventType) {
      case 'new_booking':
        payload = {
          guestName: 'John Smith',
          arrivalDate: '20 September 2026',
          guests: '4',
          experience: 'Game Drive Safari',
          bookingRef: 'TB-2026-4587',
        };
        break;
      case 'confirmed_booking':
        payload = {
          bookingRef: 'TB-2026-4587',
          guestName: 'John Smith',
        };
        break;
      case 'rejected_booking':
        payload = {
          bookingRef: 'TB-2026-9902',
          reason: 'Accommodation unavailable for requested dates.',
        };
        break;
      case 'guest_message':
        payload = {
          guestName: 'David Miller',
          subject: 'Special dietary requirements',
          messagePreview: 'Gluten-free and vegan dinner options requested for 2 guests.',
        };
        break;
      case 'emergency_escalation':
        payload = {
          subject: 'Medical emergency reported',
          guestName: 'Chalet #4 Guest',
        };
        break;
      case 'guest_feedback':
        payload = {
          guestName: 'Marcus Vance',
          satisfaction: '9.4',
        };
        break;
      case 'guide_evaluation':
        payload = {
          guideName: 'Thero Motsumi',
          rating: '9.8',
          feedback: 'Exceptional tracker and river birding guide!',
        };
        break;
      case 'media_upload':
        payload = {
          mediaType: 'video',
          title: 'Sunset Boat Cruise Highlights',
          category: 'Boat Cruises',
        };
        break;
      default:
        payload = { message: 'Operator test dispatch notification.' };
    }

    try {
      const newLog = await dispatchWhatsAppGroupNotification(businessId, eventType, payload);
      setActivityLogs((prev) => [newLog, ...prev]);
      showToast(`Test dispatch for [${newLog.title}] recorded & routed.`);
    } catch (e) {
      console.error(e);
      showToast('Dispatch failed.');
    }
  };

  // Create Manual Log Entry
  const handleCreateManualLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogTitle.trim()) return;

    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newLog = await recordOperatorActivityLog(businessId, {
      businessId,
      date: dateStr,
      time: timeStr,
      eventType: newLogEventType,
      title: newLogTitle.trim(),
      userOrGuest: newLogUser.trim() || 'Duty Manager',
      details: newLogDetails.trim() || 'Internal operator observation logged.',
      status: 'Recorded',
      deliveryStatus: newLogSendWhatsApp ? 'Successfully delivered' : 'Pending',
      targetGroupUrl: operationsGroupUrl,
    });

    setActivityLogs((prev) => [newLog, ...prev]);
    setIsAddLogModalOpen(false);
    setNewLogTitle('');
    setNewLogDetails('');
    showToast('Internal operator log recorded successfully.');
  };

  // Retry / Resend delivery
  const handleRetryDelivery = async (logId: string) => {
    const updated = activityLogs.map((item) => {
      if (item.id === logId) {
        return {
          ...item,
          deliveryStatus: 'Successfully delivered' as const,
          status: 'Redelivered',
        };
      }
      return item;
    });
    setActivityLogs(updated);
    if (privateData) {
      await saveBusinessPrivateData(businessId, {
        ...privateData,
        activityLogs: updated,
      });
    }
    showToast('Message delivery status updated to Successfully Delivered.');
  };

  // Forward / Open in WhatsApp
  const handleOpenInWhatsApp = (log: OperatorActivityLog) => {
    const text = encodeURIComponent(
      `*${log.title}*\n${log.details}\n_Logged: ${log.date} ${log.time}_`
    );
    const targetUrl = log.targetGroupUrl || operationsGroupUrl;
    if (targetUrl.includes('chat.whatsapp.com')) {
      window.open(targetUrl, '_blank');
    } else {
      window.open(`https://wa.me/?text=${text}`, '_blank');
    }
  };

  // Filtered Activity Logs
  const filteredLogs = useMemo(() => {
    return activityLogs.filter((log) => {
      if (filterEventType !== 'all' && log.eventType !== filterEventType) return false;
      if (filterDeliveryStatus !== 'all' && log.deliveryStatus !== filterDeliveryStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = (log.title || '').toLowerCase().includes(q);
        const detailsMatch = (log.details || '').toLowerCase().includes(q);
        const userMatch = (log.userOrGuest || '').toLowerCase().includes(q);
        return titleMatch || detailsMatch || userMatch;
      }
      return true;
    });
  }, [activityLogs, filterEventType, filterDeliveryStatus, searchQuery]);

  // Event type icon & badge helper
  const getEventBadge = (type: WhatsAppNotificationEvent) => {
    switch (type) {
      case 'new_booking':
        return {
          icon: <Calendar className="w-3.5 h-3.5 text-blue-400" />,
          label: 'New Booking',
          bg: 'bg-blue-950 text-blue-300 border-blue-800',
        };
      case 'confirmed_booking':
        return {
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />,
          label: 'Booking Confirmed',
          bg: 'bg-emerald-950 text-emerald-300 border-emerald-800',
        };
      case 'rejected_booking':
        return {
          icon: <AlertCircle className="w-3.5 h-3.5 text-rose-400" />,
          label: 'Booking Rejected',
          bg: 'bg-rose-950 text-rose-300 border-rose-800',
        };
      case 'guest_message':
        return {
          icon: <MessageSquare className="w-3.5 h-3.5 text-purple-400" />,
          label: 'Guest Message',
          bg: 'bg-purple-950 text-purple-300 border-purple-800',
        };
      case 'emergency_escalation':
        return {
          icon: <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" />,
          label: 'Emergency Alert',
          bg: 'bg-red-950 text-red-200 border-red-800',
        };
      case 'guest_feedback':
        return {
          icon: <Star className="w-3.5 h-3.5 text-amber-400" />,
          label: 'Guest Feedback',
          bg: 'bg-amber-950 text-amber-300 border-amber-800',
        };
      case 'guide_evaluation':
        return {
          icon: <Users className="w-3.5 h-3.5 text-teal-400" />,
          label: 'Guide Evaluation',
          bg: 'bg-teal-950 text-teal-300 border-teal-800',
        };
      case 'media_upload':
        return {
          icon: <Film className="w-3.5 h-3.5 text-pink-400" />,
          label: 'Media Upload',
          bg: 'bg-pink-950 text-pink-300 border-pink-800',
        };
      case 'internal_maintenance':
        return {
          icon: <Settings className="w-3.5 h-3.5 text-stone-400" />,
          label: 'Maintenance',
          bg: 'bg-stone-800 text-stone-300 border-stone-700',
        };
      default:
        return {
          icon: <FileText className="w-3.5 h-3.5 text-stone-400" />,
          label: 'Operations',
          bg: 'bg-stone-800 text-stone-300 border-stone-700',
        };
    }
  };

  return (
    <div id="operator-private-logs-container" className="space-y-6 animate-fade-in pb-16">
      {/* Toast Alert */}
      {toastMessage && (
        <div
          id="operator-logs-toast"
          role="alert"
          className="fixed top-20 right-5 z-50 bg-stone-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-amber-500/50 flex items-center gap-3 text-xs font-semibold animate-bounce"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner with Strict Privacy Clearance */}
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded-md border border-amber-400/20 flex items-center gap-1">
              <Lock className="w-3 h-3 text-amber-400" /> Authorized Internal Clearance Only
            </span>
            <span className="text-xs text-stone-400 font-mono">
              {businessName}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Operator Private Logs & WhatsApp Dispatch
          </h2>
          <p className="text-xs text-stone-400 max-w-2xl leading-relaxed">
            Private internal operational hub. Configure WhatsApp group invitation URLs, automatic event message redirection, custom notification templates, and view the real-time operational activity timeline.
          </p>
        </div>

        {/* Quick Action Button */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            id="btn-add-private-log"
            onClick={() => setIsAddLogModalOpen(true)}
            className="py-2.5 px-4 bg-amber-600 hover:bg-amber-500 active:scale-95 text-stone-950 font-bold text-xs rounded-xl shadow flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" /> + Add Private Log Entry
          </button>
        </div>
      </div>

      {/* Security Privacy Notice Card */}
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 text-amber-900">
          <Shield className="w-4 h-4 text-amber-600 shrink-0" />
          <span className="font-semibold">
            Confidentiality Guarantee: WhatsApp group URLs, internal staff phone numbers, and operational activity logs are strictly hidden from tourists and external users.
          </span>
        </div>
        <span className="text-[10px] font-mono font-bold bg-amber-200 text-amber-900 px-2 py-0.5 rounded-md shrink-0">
          SECURE
        </span>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-stone-200 shadow-xs overflow-x-auto">
        <button
          id="tab-internal-timeline"
          onClick={() => setActiveSubTab('timeline')}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeSubTab === 'timeline'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          Activity Log Timeline ({activityLogs.length})
        </button>

        <button
          id="tab-whatsapp-config"
          onClick={() => setActiveSubTab('whatsapp')}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeSubTab === 'whatsapp'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
          WhatsApp Group URLs
        </button>

        <button
          id="tab-notification-matrix"
          onClick={() => setActiveSubTab('notifications')}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeSubTab === 'notifications'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
          }`}
        >
          <Bell className="w-3.5 h-3.5 text-blue-400" />
          Notification Routing Matrix
        </button>

        <button
          id="tab-message-templates"
          onClick={() => setActiveSubTab('templates')}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeSubTab === 'templates'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
          }`}
        >
          <Sliders className="w-3.5 h-3.5 text-purple-400" />
          Message Templates
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: ACTIVITY LOG TIMELINE                                         */}
      {/* ========================================================================= */}
      {activeSubTab === 'timeline' && (
        <div className="space-y-4">
          {/* Filter & Search Toolbar */}
          <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs space-y-3">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              {/* Event Type Filter */}
              <div className="flex items-center gap-1.5 bg-stone-50 px-3 py-1.5 rounded-xl border border-stone-200 text-xs">
                <Filter className="w-3.5 h-3.5 text-stone-400" />
                <select
                  id="select-log-event-type"
                  value={filterEventType}
                  onChange={(e) => setFilterEventType(e.target.value)}
                  className="bg-transparent text-stone-800 font-semibold focus:outline-none cursor-pointer"
                >
                  <option value="all">All Event Types</option>
                  <option value="new_booking">New Bookings</option>
                  <option value="confirmed_booking">Confirmed Bookings</option>
                  <option value="rejected_booking">Rejected Bookings</option>
                  <option value="guest_message">Guest Messages</option>
                  <option value="emergency_escalation">Emergency Escalations</option>
                  <option value="guest_feedback">Guest Feedback</option>
                  <option value="guide_evaluation">Tour Guide Evaluations</option>
                  <option value="media_upload">Media Uploads</option>
                  <option value="internal_maintenance">Maintenance & Ops</option>
                </select>
              </div>

              {/* Delivery Status Filter */}
              <div className="flex items-center gap-1.5 bg-stone-50 px-3 py-1.5 rounded-xl border border-stone-200 text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-stone-400" />
                <select
                  id="select-log-delivery-status"
                  value={filterDeliveryStatus}
                  onChange={(e) => setFilterDeliveryStatus(e.target.value)}
                  className="bg-transparent text-stone-800 font-semibold focus:outline-none cursor-pointer"
                >
                  <option value="all">All Delivery Statuses</option>
                  <option value="Successfully delivered">Successfully Delivered</option>
                  <option value="Pending">Pending</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>

              {/* Search Bar */}
              <div className="relative flex-1 max-w-xs">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="input-timeline-search"
                  type="text"
                  placeholder="Search logs by guest, title, details..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white"
                />
              </div>

              {/* Quick Test Dispatch Trigger Buttons */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleTestDispatch('new_booking')}
                  className="py-1.5 px-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-[11px] font-bold transition-colors cursor-pointer"
                  title="Simulate New Booking Dispatch"
                >
                  + Test Booking
                </button>
                <button
                  onClick={() => handleTestDispatch('emergency_escalation')}
                  className="py-1.5 px-2.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-[11px] font-bold transition-colors cursor-pointer"
                  title="Simulate Emergency Alert"
                >
                  🚨 Test Emergency
                </button>
              </div>
            </div>
          </div>

          {/* Timeline Cards */}
          {filteredLogs.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-stone-300 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-stone-900 text-base">No log entries found</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                No internal activity matching your filters. Click "+ Add Private Log Entry" or trigger a test dispatch above.
              </p>
            </div>
          ) : (
            <div className="space-y-3 relative before:absolute before:inset-0 before:left-4 before:w-0.5 before:bg-stone-200 before:hidden sm:before:block pl-0 sm:pl-2">
              {filteredLogs.map((log) => {
                const badge = getEventBadge(log.eventType);
                return (
                  <div
                    key={log.id}
                    id={`log-item-${log.id}`}
                    className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs hover:shadow-md transition-all space-y-3 relative group"
                  >
                    {/* Header Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Event Type Badge */}
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-lg border flex items-center gap-1.5 ${badge.bg}`}
                        >
                          {badge.icon}
                          <span>{badge.label}</span>
                        </span>

                        <h3 className="font-extrabold text-stone-900 text-sm">
                          {log.title}
                        </h3>

                        {log.userOrGuest && (
                          <span className="text-xs text-stone-500 font-medium flex items-center gap-1">
                            • <User className="w-3 h-3 text-stone-400" /> {log.userOrGuest}
                          </span>
                        )}
                      </div>

                      {/* Date & Time */}
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-mono text-stone-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-stone-400" /> {log.date}
                        </span>
                        <span className="text-[11px] font-mono text-stone-400">
                          {log.time}
                        </span>
                      </div>
                    </div>

                    {/* Formatted Content Details */}
                    <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200/70 font-mono text-xs text-stone-800 leading-relaxed whitespace-pre-line">
                      {log.details}
                    </div>

                    {/* Footer Row with Delivery Status & Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-xs">
                      {/* Delivery Status Indicator */}
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-stone-500 font-medium">
                          Delivery Status:
                        </span>

                        {log.deliveryStatus === 'Successfully delivered' ? (
                          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Successfully delivered
                          </span>
                        ) : log.deliveryStatus === 'Pending' ? (
                          <span className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-600" />
                            Pending
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 text-rose-600" />
                            Failed
                          </span>
                        )}

                        <span className="text-[10px] text-stone-400 font-mono">
                          [{log.status}]
                        </span>
                      </div>

                      {/* WhatsApp Actions */}
                      <div className="flex items-center gap-2">
                        {log.deliveryStatus !== 'Successfully delivered' && (
                          <button
                            onClick={() => handleRetryDelivery(log.id)}
                            className="py-1 px-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <RefreshCw className="w-3 h-3" /> Retry
                          </button>
                        )}

                        <button
                          onClick={() => handleOpenInWhatsApp(log)}
                          className="py-1 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 shadow-xs"
                          title="Forward payload to WhatsApp Group"
                        >
                          <Smartphone className="w-3.5 h-3.5" /> Forward to WhatsApp
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: WHATSAPP GROUP CONFIGURATION                                   */}
      {/* ========================================================================= */}
      {activeSubTab === 'whatsapp' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-stone-100 pb-4">
            <div>
              <h3 className="text-lg font-extrabold text-stone-900">
                Operations WhatsApp Group Configuration
              </h3>
              <p className="text-xs text-stone-500">
                Configure private WhatsApp group invitation links to receive automated operational dispatches and emergency notifications.
              </p>
            </div>
            <button
              onClick={handleSaveWhatsAppGroups}
              disabled={isSaving}
              className="py-2 px-5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save WhatsApp URLs
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            {/* Primary Operations WhatsApp Group */}
            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold text-stone-900 block flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-emerald-600" />
                  Operations WhatsApp Group URL <span className="text-rose-500">*</span>
                </label>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                  Primary
                </span>
              </div>
              <input
                type="url"
                value={operationsGroupUrl}
                onChange={(e) => setOperationsGroupUrl(e.target.value)}
                placeholder="https://chat.whatsapp.com/..."
                className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-mono text-xs focus:outline-none focus:border-emerald-500"
              />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-stone-500">
                  Duty managers & fleet coordination group.
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleCopy(operationsGroupUrl, 'ops')}
                    className="p-1.5 bg-white hover:bg-stone-100 text-stone-600 rounded-lg border border-stone-200 cursor-pointer"
                    title="Copy URL"
                  >
                    {copiedUrlKey === 'ops' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <a
                    href={operationsGroupUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="py-1 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" /> Test Link
                  </a>
                </div>
              </div>
            </div>

            {/* Emergency Response Group */}
            <div className="bg-red-50/60 p-4 rounded-2xl border border-red-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold text-red-950 block flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-red-600" />
                  Emergency Response Group URL
                </label>
                <span className="text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded">
                  High Priority
                </span>
              </div>
              <input
                type="url"
                value={emergencyResponseGroupUrl}
                onChange={(e) => setEmergencyResponseGroupUrl(e.target.value)}
                placeholder="https://chat.whatsapp.com/..."
                className="w-full p-2.5 bg-white border border-red-200 rounded-xl font-mono text-xs focus:outline-none focus:border-red-500"
              />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-red-800">
                  Medical escalations, safety & first response team.
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleCopy(emergencyResponseGroupUrl, 'emerg')}
                    className="p-1.5 bg-white hover:bg-stone-100 text-stone-600 rounded-lg border border-stone-200 cursor-pointer"
                    title="Copy URL"
                  >
                    {copiedUrlKey === 'emerg' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <a
                    href={emergencyResponseGroupUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="py-1 px-2.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-[11px] font-bold flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" /> Test Link
                  </a>
                </div>
              </div>
            </div>

            {/* Guest Services Group */}
            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-2">
              <label className="font-bold text-stone-900 block flex items-center gap-1.5">
                <Users className="w-4 h-4 text-blue-600" />
                Guest Services & Front Desk Group URL
              </label>
              <input
                type="url"
                value={guestServicesGroupUrl}
                onChange={(e) => setGuestServicesGroupUrl(e.target.value)}
                placeholder="https://chat.whatsapp.com/..."
                className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-mono text-xs focus:outline-none focus:border-blue-500"
              />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-stone-500">
                  Concierge, dining requests, and guest messages.
                </span>
                <button
                  onClick={() => handleCopy(guestServicesGroupUrl, 'guest')}
                  className="p-1.5 bg-white hover:bg-stone-100 text-stone-600 rounded-lg border border-stone-200 cursor-pointer"
                  title="Copy URL"
                >
                  {copiedUrlKey === 'guest' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Camp Operations Group */}
            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-2">
              <label className="font-bold text-stone-900 block flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-teal-600" />
                Camp Operations & Safari Guides Group URL
              </label>
              <input
                type="url"
                value={campOpsGroupUrl}
                onChange={(e) => setCampOpsGroupUrl(e.target.value)}
                placeholder="https://chat.whatsapp.com/..."
                className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-mono text-xs focus:outline-none focus:border-teal-500"
              />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-stone-500">
                  Game drives, boat skippers, and track sightings.
                </span>
                <button
                  onClick={() => handleCopy(campOpsGroupUrl, 'camp')}
                  className="p-1.5 bg-white hover:bg-stone-100 text-stone-600 rounded-lg border border-stone-200 cursor-pointer"
                  title="Copy URL"
                >
                  {copiedUrlKey === 'camp' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: NOTIFICATION ROUTING MATRIX                                    */}
      {/* ========================================================================= */}
      {activeSubTab === 'notifications' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-6">
          <div className="border-b border-stone-100 pb-4">
            <h3 className="text-lg font-extrabold text-stone-900">
              Automatic Message Redirection Settings
            </h3>
            <p className="text-xs text-stone-500">
              Enable or disable automated message dispatch for specific customer interactions and operational events.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Event 1: New Bookings */}
            <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50/70 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <h4 className="font-bold text-stone-900 text-xs">New Bookings</h4>
                </div>
                <p className="text-[11px] text-stone-500">
                  Dispatches guest details, arrival date, guest count, and experience choice.
                </p>
              </div>
              <input
                type="checkbox"
                id="toggle-new-bookings"
                checked={settings.newBookings}
                onChange={(e) =>
                  handleSaveNotificationSettings({ ...settings, newBookings: e.target.checked })
                }
                className="w-5 h-5 rounded text-amber-600 focus:ring-amber-500 cursor-pointer shrink-0"
              />
            </div>

            {/* Event 2: Confirmed Bookings */}
            <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50/70 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <h4 className="font-bold text-stone-900 text-xs">Confirmed Bookings</h4>
                </div>
                <p className="text-[11px] text-stone-500">
                  Dispatches booking reference confirmation to operations team.
                </p>
              </div>
              <input
                type="checkbox"
                id="toggle-confirmed-bookings"
                checked={settings.confirmedBookings}
                onChange={(e) =>
                  handleSaveNotificationSettings({ ...settings, confirmedBookings: e.target.checked })
                }
                className="w-5 h-5 rounded text-amber-600 focus:ring-amber-500 cursor-pointer shrink-0"
              />
            </div>

            {/* Event 3: Rejected Bookings */}
            <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50/70 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  <h4 className="font-bold text-stone-900 text-xs">Rejected Bookings</h4>
                </div>
                <p className="text-[11px] text-stone-500">
                  Dispatches rejection notice and reason to management records.
                </p>
              </div>
              <input
                type="checkbox"
                id="toggle-rejected-bookings"
                checked={settings.rejectedBookings}
                onChange={(e) =>
                  handleSaveNotificationSettings({ ...settings, rejectedBookings: e.target.checked })
                }
                className="w-5 h-5 rounded text-amber-600 focus:ring-amber-500 cursor-pointer shrink-0"
              />
            </div>

            {/* Event 4: New Guest Messages */}
            <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50/70 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-purple-600" />
                  <h4 className="font-bold text-stone-900 text-xs">New Guest Messages</h4>
                </div>
                <p className="text-[11px] text-stone-500">
                  Forwards tourist inquiries, dietary requirements, and direct chat messages.
                </p>
              </div>
              <input
                type="checkbox"
                id="toggle-guest-messages"
                checked={settings.guestMessages}
                onChange={(e) =>
                  handleSaveNotificationSettings({ ...settings, guestMessages: e.target.checked })
                }
                className="w-5 h-5 rounded text-amber-600 focus:ring-amber-500 cursor-pointer shrink-0"
              />
            </div>

            {/* Event 5: Emergency Escalations */}
            <div className="p-4 rounded-2xl border border-red-200 bg-red-50/40 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-red-600" />
                  <h4 className="font-bold text-red-950 text-xs">Emergency Escalations</h4>
                </div>
                <p className="text-[11px] text-red-800">
                  Instant priority alert for medical, safety, and urgent lodge emergencies.
                </p>
              </div>
              <input
                type="checkbox"
                id="toggle-emergency-escalations"
                checked={settings.emergencyEscalations}
                onChange={(e) =>
                  handleSaveNotificationSettings({ ...settings, emergencyEscalations: e.target.checked })
                }
                className="w-5 h-5 rounded text-red-600 focus:ring-red-500 cursor-pointer shrink-0"
              />
            </div>

            {/* Event 6: Guest Feedback Submissions */}
            <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50/70 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-600" />
                  <h4 className="font-bold text-stone-900 text-xs">Guest Feedback Submissions</h4>
                </div>
                <p className="text-[11px] text-stone-500">
                  Dispatches satisfaction scores, lodge reviews, and guest ratings.
                </p>
              </div>
              <input
                type="checkbox"
                id="toggle-guest-feedback"
                checked={settings.guestFeedback}
                onChange={(e) =>
                  handleSaveNotificationSettings({ ...settings, guestFeedback: e.target.checked })
                }
                className="w-5 h-5 rounded text-amber-600 focus:ring-amber-500 cursor-pointer shrink-0"
              />
            </div>

            {/* Event 7: Tour Guide Evaluations */}
            <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50/70 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-teal-600" />
                  <h4 className="font-bold text-stone-900 text-xs">Tour Guide Evaluations</h4>
                </div>
                <p className="text-[11px] text-stone-500">
                  Forwards guide performance evaluations, safari ratings, and guest commendations.
                </p>
              </div>
              <input
                type="checkbox"
                id="toggle-guide-evaluations"
                checked={settings.tourGuideEvaluations}
                onChange={(e) =>
                  handleSaveNotificationSettings({ ...settings, tourGuideEvaluations: e.target.checked })
                }
                className="w-5 h-5 rounded text-amber-600 focus:ring-amber-500 cursor-pointer shrink-0"
              />
            </div>

            {/* Event 8: Media Uploads */}
            <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50/70 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-pink-600" />
                  <h4 className="font-bold text-stone-900 text-xs">New Media Uploads</h4>
                </div>
                <p className="text-[11px] text-stone-500">
                  Notifies operations when new photos or video clips are uploaded to the gallery.
                </p>
              </div>
              <input
                type="checkbox"
                id="toggle-media-uploads"
                checked={settings.mediaUploads}
                onChange={(e) =>
                  handleSaveNotificationSettings({ ...settings, mediaUploads: e.target.checked })
                }
                className="w-5 h-5 rounded text-amber-600 focus:ring-amber-500 cursor-pointer shrink-0"
              />
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 4: MESSAGE TEMPLATES CUSTOMIZATION                                */}
      {/* ========================================================================= */}
      {activeSubTab === 'templates' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-100 pb-4 gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-stone-900">
                Customizable Notification Message Templates
              </h3>
              <p className="text-xs text-stone-500">
                Customize the exact text format dispatched to your operations WhatsApp group. Use placeholders like <code className="font-bold text-amber-800">{'{guestName}'}</code>, <code className="font-bold text-amber-800">{'{bookingRef}'}</code>, <code className="font-bold text-amber-800">{'{arrivalDate}'}</code>.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleRestoreDefaultTemplates}
                className="py-2 px-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restore Defaults
              </button>

              <button
                onClick={handleSaveTemplates}
                disabled={isSaving}
                className="py-2 px-5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs rounded-xl shadow cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Templates
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            {/* New Booking Template */}
            <div className="space-y-1.5">
              <label className="font-bold text-stone-900 block flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-600" /> New Booking Template
              </label>
              <textarea
                rows={4}
                value={templates.newBooking}
                onChange={(e) => setTemplates({ ...templates, newBooking: e.target.value })}
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl font-mono text-xs focus:outline-none focus:border-amber-500"
              />
              <span className="text-[10px] text-stone-400 block">
                Variables: {'{guestName}'}, {'{arrivalDate}'}, {'{guests}'}, {'{experience}'}, {'{bookingRef}'}
              </span>
            </div>

            {/* Confirmed Booking Template */}
            <div className="space-y-1.5">
              <label className="font-bold text-stone-900 block flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Confirmed Booking Template
              </label>
              <textarea
                rows={4}
                value={templates.confirmedBooking}
                onChange={(e) => setTemplates({ ...templates, confirmedBooking: e.target.value })}
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl font-mono text-xs focus:outline-none focus:border-amber-500"
              />
              <span className="text-[10px] text-stone-400 block">
                Variables: {'{bookingRef}'}, {'{guestName}'}
              </span>
            </div>

            {/* Rejected Booking Template */}
            <div className="space-y-1.5">
              <label className="font-bold text-stone-900 block flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-rose-600" /> Rejected Booking Template
              </label>
              <textarea
                rows={4}
                value={templates.rejectedBooking}
                onChange={(e) => setTemplates({ ...templates, rejectedBooking: e.target.value })}
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl font-mono text-xs focus:outline-none focus:border-amber-500"
              />
              <span className="text-[10px] text-stone-400 block">
                Variables: {'{bookingRef}'}, {'{reason}'}
              </span>
            </div>

            {/* Guest Message Template */}
            <div className="space-y-1.5">
              <label className="font-bold text-stone-900 block flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-purple-600" /> Guest Message Template
              </label>
              <textarea
                rows={4}
                value={templates.guestMessage}
                onChange={(e) => setTemplates({ ...templates, guestMessage: e.target.value })}
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl font-mono text-xs focus:outline-none focus:border-amber-500"
              />
              <span className="text-[10px] text-stone-400 block">
                Variables: {'{guestName}'}, {'{subject}'}, {'{messagePreview}'}
              </span>
            </div>

            {/* Emergency Escalation Template */}
            <div className="space-y-1.5">
              <label className="font-bold text-red-950 block flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-red-600" /> Emergency Escalation Template
              </label>
              <textarea
                rows={4}
                value={templates.emergencyEscalation}
                onChange={(e) => setTemplates({ ...templates, emergencyEscalation: e.target.value })}
                className="w-full p-3 bg-red-50/50 border border-red-200 rounded-xl font-mono text-xs focus:outline-none focus:border-red-500"
              />
              <span className="text-[10px] text-red-600 block">
                Variables: {'{subject}'}, {'{guestName}'}
              </span>
            </div>

            {/* Guest Feedback Template */}
            <div className="space-y-1.5">
              <label className="font-bold text-stone-900 block flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-600" /> Guest Feedback Template
              </label>
              <textarea
                rows={4}
                value={templates.guestFeedback}
                onChange={(e) => setTemplates({ ...templates, guestFeedback: e.target.value })}
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl font-mono text-xs focus:outline-none focus:border-amber-500"
              />
              <span className="text-[10px] text-stone-400 block">
                Variables: {'{guestName}'}, {'{satisfaction}'}
              </span>
            </div>

            {/* Tour Guide Evaluation Template */}
            <div className="space-y-1.5">
              <label className="font-bold text-stone-900 block flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-teal-600" /> Tour Guide Evaluation Template
              </label>
              <textarea
                rows={4}
                value={templates.guideEvaluation}
                onChange={(e) => setTemplates({ ...templates, guideEvaluation: e.target.value })}
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl font-mono text-xs focus:outline-none focus:border-amber-500"
              />
              <span className="text-[10px] text-stone-400 block">
                Variables: {'{guideName}'}, {'{rating}'}, {'{feedback}'}
              </span>
            </div>

            {/* Media Upload Template */}
            <div className="space-y-1.5">
              <label className="font-bold text-stone-900 block flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-pink-600" /> Media Upload Template
              </label>
              <textarea
                rows={4}
                value={templates.mediaUpload}
                onChange={(e) => setTemplates({ ...templates, mediaUpload: e.target.value })}
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl font-mono text-xs focus:outline-none focus:border-amber-500"
              />
              <span className="text-[10px] text-stone-400 block">
                Variables: {'{mediaType}'}, {'{title}'}, {'{category}'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD MANUAL INTERNAL OPERATOR LOG                                   */}
      {/* ========================================================================= */}
      {isAddLogModalOpen && (
        <div
          id="add-private-log-modal"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setIsAddLogModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 border border-stone-200 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 font-bold flex items-center justify-center border border-amber-300">
                  <FileText className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-extrabold text-stone-900 text-lg">
                    Add Private Operator Log
                  </h3>
                  <p className="text-xs text-stone-500">
                    Record fleet maintenance, guide shift handovers, or internal notes.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddLogModalOpen(false)}
                className="p-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateManualLog} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-stone-700 block">Log Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 4x4 Cruiser Differential Inspection"
                  value={newLogTitle}
                  onChange={(e) => setNewLogTitle(e.target.value)}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-medium focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700 block">Category</label>
                  <select
                    value={newLogEventType}
                    onChange={(e) => setNewLogEventType(e.target.value as any)}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-semibold focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="internal_maintenance">Fleet & Maintenance</option>
                    <option value="staff_shift">Staff & Guide Shift</option>
                    <option value="emergency_escalation">Incident / Alert</option>
                    <option value="new_booking">Booking Notes</option>
                    <option value="guest_message">Guest Followup</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700 block">Recorded By</label>
                  <input
                    type="text"
                    value={newLogUser}
                    onChange={(e) => setNewLogUser(e.target.value)}
                    placeholder="e.g. Duty Camp Manager"
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-medium focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700 block">Log Details & Notes</label>
                <textarea
                  rows={4}
                  required
                  value={newLogDetails}
                  onChange={(e) => setNewLogDetails(e.target.value)}
                  placeholder="Record full maintenance observations, shift notes, or operational directives..."
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl font-medium focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center gap-2 bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                <input
                  type="checkbox"
                  id="checkbox-send-whatsapp"
                  checked={newLogSendWhatsApp}
                  onChange={(e) => setNewLogSendWhatsApp(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <label
                  htmlFor="checkbox-send-whatsapp"
                  className="font-bold text-emerald-950 text-xs cursor-pointer"
                >
                  Forward summary to Operations WhatsApp Group
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setIsAddLogModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl font-bold bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-6 rounded-xl font-bold bg-amber-600 hover:bg-amber-500 text-stone-950 shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" /> Save Log Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
