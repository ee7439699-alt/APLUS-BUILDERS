import React, { useState, useEffect, useCallback } from 'react';
import {
  BusinessListing,
  Booking,
  Review,
  BroadcastBulletin,
  BusinessOnboardingRequest,
  PackageUpgradeRequest,
  AdminRole,
  PaymentRecord,
  SupportTicket,
  AuditLogEntry,
  GuestEvaluation,
  EmergencyEscalation,
  AdminUserProfile,
} from '../../types';
import {
  getBusinesses,
  adminApproveBusiness,
  adminRejectBusiness,
  adminApproveUpgrade,
  adminRejectUpgrade,
  getPackageUpgradeRequests,
  getBookings,
  updateBookingStatus,
  createBroadcast,
  getBroadcasts,
} from '../../services/firestoreService';
import {
  getCurrentAdminRole,
  setCurrentAdminRole,
  getAdminPayments,
  getAdminSupportTickets,
  getAdminAuditLogs,
} from '../../services/adminService';
import {
  verifyAdminAuthorization,
  logoutAdmin,
  quickAuthenticateDesignatedAdmin,
} from '../../services/adminAuthService';
import { auth } from '../../lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { INITIAL_GUEST_EVALUATIONS, INITIAL_EMERGENCY_ESCALATIONS } from '../../data/mockData';

// Admin Components
import { AdminLoginScreen } from './AdminLoginScreen';
import { AdminUnauthorizedScreen } from './AdminUnauthorizedScreen';
import { AdminNavbar } from './AdminNavbar';
import { AdminSidebar } from './AdminSidebar';
import { ErrorBoundary } from '../ErrorBoundary';

// 20 Admin Modules
import { AdminDashboard } from './AdminDashboard';
import { AdminBusinessManagement } from './AdminBusinessManagement';
import { AdminTouristManagement } from './AdminTouristManagement';
import { AdminBookingsManagement } from './AdminBookingsManagement';
import { AdminListingsMedia } from './AdminListingsMedia';
import { AdminPackagesSubscriptions } from './AdminPackagesSubscriptions';
import { AdminPaymentsManagement } from './AdminPaymentsManagement';
import { AdminGuestExperience } from './AdminGuestExperience';
import { AdminEmergencyEscalations } from './AdminEmergencyEscalations';
import { AdminMessagesCommunications } from './AdminMessagesCommunications';
import { AdminTourGuides } from './AdminTourGuides';
import { AdminReportsCenter } from './AdminReportsCenter';
import { AdminAnalyticsInsights } from './AdminAnalyticsInsights';
import { AdminLocationsTourismData } from './AdminLocationsTourismData';
import { AdminContentFeaturedPlaces } from './AdminContentFeaturedPlaces';
import { AdminNotificationsBroadcasts } from './AdminNotificationsBroadcasts';
import { AdminComplaintsSupport } from './AdminComplaintsSupport';
import { AdminAuditLogs } from './AdminAuditLogs';
import { AdminSystemHealth } from './AdminSystemHealth';
import { AdminSettingsRBAC } from './AdminSettingsRBAC';

import { Shield, RefreshCw, AlertTriangle, LogOut, ArrowLeft } from 'lucide-react';

interface AdminAppProps {
  onNavigateToPublicApp: () => void;
}

export const AdminApp: React.FC<AdminAppProps> = ({ onNavigateToPublicApp }) => {
  const [adminUser, setAdminUser] = useState<AdminUserProfile | null>(null);
  const [isVerifyingAuth, setIsVerifyingAuth] = useState<boolean>(true);
  const [isUnauthorized, setIsUnauthorized] = useState<boolean>(false);
  const [unauthorizedEmail, setUnauthorizedEmail] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<string>('a-dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [adminRole, setAdminRole] = useState<AdminRole>(getCurrentAdminRole());
  const [dataLoadError, setDataLoadError] = useState<string | null>(null);

  // Admin Data Collections
  const [businesses, setBusinesses] = useState<BusinessListing[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [broadcasts, setBroadcasts] = useState<BroadcastBulletin[]>([]);
  const [onboardingQueue, setOnboardingQueue] = useState<BusinessOnboardingRequest[]>([]);
  const [upgradeRequests, setUpgradeRequests] = useState<PackageUpgradeRequest[]>([]);
  const [adminPayments, setAdminPayments] = useState<PaymentRecord[]>([]);
  const [adminTickets, setAdminTickets] = useState<SupportTicket[]>([]);
  const [adminAuditLogs, setAdminAuditLogs] = useState<AuditLogEntry[]>([]);
  const [guestEvaluations, setGuestEvaluations] = useState<GuestEvaluation[]>(INITIAL_GUEST_EVALUATIONS);
  const [emergencyEscalations, setEmergencyEscalations] = useState<EmergencyEscalation[]>(INITIAL_EMERGENCY_ESCALATIONS);

  // Check auth state on mount
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
      setIsVerifyingAuth(true);
      try {
        const check = await verifyAdminAuthorization(firebaseUser);
        if (check.isAuthorized && check.profile) {
          setAdminUser(check.profile);
          setAdminRole(check.role);
          setIsUnauthorized(false);
        } else if (firebaseUser) {
          // User is signed in with Firebase but not an authorized administrator
          setAdminUser(null);
          setIsUnauthorized(true);
          setUnauthorizedEmail(firebaseUser.email);
        } else {
          // Not signed in
          setAdminUser(null);
          setIsUnauthorized(false);
        }
      } catch (err) {
        console.error('Admin authorization verification error:', err);
      } finally {
        setIsVerifyingAuth(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Load all platform admin data
  const loadAdminData = useCallback(async (retryAttempt = 0) => {
    try {
      setDataLoadError(null);
      const [bizList, bks, broads, upgList, paymentsList, ticketsList, auditList] = await Promise.all([
        getBusinesses().catch((err) => {
          console.warn('Businesses load error:', err);
          return [];
        }),
        getBookings().catch((err) => {
          console.warn('Bookings load error:', err);
          return [];
        }),
        getBroadcasts().catch((err) => {
          console.warn('Broadcasts load error:', err);
          return [];
        }),
        getPackageUpgradeRequests().catch((err) => {
          console.warn('Upgrade requests load error:', err);
          return [];
        }),
        getAdminPayments().catch((err) => {
          console.warn('Admin payments load error:', err);
          return [];
        }),
        getAdminSupportTickets().catch((err) => {
          console.warn('Admin tickets load error:', err);
          return [];
        }),
        getAdminAuditLogs().catch((err) => {
          console.warn('Admin audit logs load error:', err);
          return [];
        }),
      ]);

      if (bizList && bizList.length > 0) setBusinesses(bizList);
      if (bks) setBookings(bks);
      if (broads) setBroadcasts(broads);
      if (upgList) setUpgradeRequests(upgList);
      if (paymentsList) setAdminPayments(paymentsList);
      if (ticketsList) setAdminTickets(ticketsList);
      if (auditList) setAdminAuditLogs(auditList);
      setAdminRole(getCurrentAdminRole());

      const localReqs = localStorage.getItem('tourbots_biz_requests');
      if (localReqs) {
        try {
          setOnboardingQueue(JSON.parse(localReqs));
        } catch {
          // ignore
        }
      }
    } catch (error: any) {
      console.error('Admin data loading exception:', error);
      if (retryAttempt < 2) {
        setTimeout(() => loadAdminData(retryAttempt + 1), 1000);
      } else {
        setDataLoadError('Operating in cached administrative mode.');
      }
    }
  }, []);

  useEffect(() => {
    if (adminUser) {
      loadAdminData();
    }
  }, [adminUser, loadAdminData]);

  // Admin Actions
  const handleApproveBusiness = async (reqId: string, bizId: string) => {
    await adminApproveBusiness(reqId, bizId);
    await loadAdminData();
  };

  const handleRejectBusiness = async (reqId: string, bizId: string) => {
    await adminRejectBusiness(reqId, bizId);
    await loadAdminData();
  };

  const handlePublishBroadcast = async (title: string, message: string, type: any, author: string) => {
    await createBroadcast(title, message, type, author);
    await loadAdminData();
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setAdminUser(null);
    setIsUnauthorized(false);
  };

  // Loading state during auth check
  if (isVerifyingAuth) {
    return (
      <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center p-4 text-center font-sans">
        <div className="mb-4">
          <img
            src="/tourbots-emblem.png"
            alt="TourBots Logo"
            className="w-16 h-16 object-contain rounded-2xl border border-emerald-500/30 shadow-xl shadow-black/80 bg-stone-900/60 p-1 animate-pulse"
            referrerPolicy="no-referrer"
          />
        </div>
        <h2 className="text-xl font-bold text-white mb-1">
          TourBots <span className="text-emerald-400">Admin Gateway</span>
        </h2>
        <p className="text-xs text-stone-400">Verifying administrative security credentials...</p>
      </div>
    );
  }

  // Unauthorized screen if signed in user is not admin
  if (isUnauthorized) {
    return (
      <AdminUnauthorizedScreen
        userEmail={unauthorizedEmail}
        onGoToAdminLogin={() => {
          setIsUnauthorized(false);
          setAdminUser(null);
        }}
        onReturnToPublicApp={onNavigateToPublicApp}
      />
    );
  }

  // Admin login screen if not authenticated
  if (!adminUser) {
    return (
      <AdminLoginScreen
        onAdminAuthenticated={(profile) => {
          setAdminUser(profile);
          setAdminRole(profile.role);
        }}
        onReturnToPublicApp={onNavigateToPublicApp}
      />
    );
  }

  // Active module title generator
  const getActiveTitle = () => {
    if (activeTab === 'a-dashboard') return '1. Admin Master Dashboard';
    if (activeTab === 'a-businesses' || activeTab === 'a-concessionaires' || activeTab === 'a-queue')
      return '2. Business & Concessionaire Management';
    if (activeTab === 'a-tourists') return '3. Tourist Accounts Management';
    if (activeTab === 'a-bookings') return '4. Platform Bookings Governance';
    if (activeTab === 'a-listings') return '5. Listings, Rooms & Media Audit';
    if (activeTab === 'a-packages' || activeTab === 'a-upgrades')
      return '6. Packages & Operator Subscriptions';
    if (activeTab === 'a-payments') return '7. Financials, Invoices & Commissions';
    if (activeTab === 'a-experience') return '8. Guest Experience & Feedback Analytics';
    if (activeTab === 'a-emergency') return '9. Emergency Response & Escalation Hub';
    if (activeTab === 'a-messages') return '10. Communications & Direct Messages';
    if (activeTab === 'a-guides') return '11. Certified Tour Guides & BTO Directory';
    if (activeTab === 'a-reports') return '12. Platform Intelligence & PDF Reports';
    if (activeTab === 'a-analytics' || activeTab === 'a-metrics')
      return '13. Platform Metrics & Conversion Insights';
    if (activeTab === 'a-locations') return '14. Botswana Tourism Geographic Registry';
    if (activeTab === 'a-content') return '15. Featured Destinations & Promotional Content';
    if (activeTab === 'a-notifications' || activeTab === 'a-broadcast')
      return '16. National Tourism Bulletins & Broadcasts';
    if (activeTab === 'a-complaints') return '17. Dispute Resolution & Support Tickets';
    if (activeTab === 'a-audit') return '18. Immutable Security Audit Logs';
    if (activeTab === 'a-health') return '19. Infrastructure & System Health Status';
    if (activeTab === 'a-settings') return '20. RBAC Permissions & Admin Settings';
    return 'TourBots Master Administration';
  };

  return (
    <ErrorBoundary
      sectionName="Private Administrative Portal"
      onReset={() => {
        loadAdminData();
        setActiveTab('a-dashboard');
      }}
    >
      <div className="min-h-screen bg-stone-950 text-stone-100 font-sans flex flex-col">
        {/* Top Dedicated Admin Navbar */}
        <AdminNavbar
          adminProfile={adminUser}
          adminRole={adminRole}
          activeModuleTitle={getActiveTitle()}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onLogout={handleLogout}
          onExitToPublic={onNavigateToPublicApp}
        />

        {/* Main Admin Area */}
        <div className="flex-1 flex max-w-7xl w-full mx-auto">
          {/* Dedicated Admin Sidebar */}
          <AdminSidebar
            activeTab={activeTab}
            onSelectTab={(tabId) => setActiveTab(tabId)}
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            onLogout={handleLogout}
            onExitToPublic={onNavigateToPublicApp}
            adminRole={adminRole}
          />

          {/* Admin Main View */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 overflow-x-hidden">
            <ErrorBoundary
              sectionName="Admin Module View"
              onReset={() => {
                loadAdminData();
                setActiveTab('a-dashboard');
              }}
            >
              {/* 1. Dashboard */}
              {activeTab === 'a-dashboard' && (
                <AdminDashboard
                  businesses={businesses}
                  bookings={bookings}
                  reviews={reviews}
                  broadcasts={broadcasts}
                  pendingOnboardings={onboardingQueue.filter((q) => q.status === 'Pending')}
                  pendingUpgrades={upgradeRequests.filter((u) => u.status === 'Pending')}
                  guestEvaluations={guestEvaluations}
                  emergencyEscalations={emergencyEscalations}
                  payments={adminPayments}
                  tickets={adminTickets}
                  auditLogs={adminAuditLogs}
                  onNavigateTab={(tab) => setActiveTab(tab)}
                  onRefreshData={loadAdminData}
                />
              )}

              {/* 2. Business Management */}
              {(activeTab === 'a-businesses' || activeTab === 'a-concessionaires' || activeTab === 'a-queue') && (
                <AdminBusinessManagement
                  businesses={businesses}
                  pendingOnboardings={onboardingQueue}
                  onApprove={handleApproveBusiness}
                  onReject={handleRejectBusiness}
                  onRefresh={loadAdminData}
                  onNavigateTab={(tab) => setActiveTab(tab)}
                />
              )}

              {/* 3. Tourist Management */}
              {activeTab === 'a-tourists' && (
                <AdminTouristManagement onNavigateTab={(tab) => setActiveTab(tab)} />
              )}

              {/* 4. Bookings */}
              {activeTab === 'a-bookings' && (
                <AdminBookingsManagement
                  bookings={bookings}
                  businesses={businesses}
                  onUpdateBooking={async (bookingId, status, reason, notes) => {
                    await updateBookingStatus(bookingId, status, reason, notes);
                    await loadAdminData();
                  }}
                  onRefresh={loadAdminData}
                />
              )}

              {/* 5. Listings & Media */}
              {activeTab === 'a-listings' && (
                <AdminListingsMedia
                  businesses={businesses}
                  onRefresh={loadAdminData}
                />
              )}

              {/* 6. Packages & Subscriptions */}
              {(activeTab === 'a-packages' || activeTab === 'a-upgrades') && (
                <AdminPackagesSubscriptions
                  businesses={businesses}
                  upgradeRequests={upgradeRequests}
                  onApproveUpgrade={async (upgId, bizId, tier) => {
                    await adminApproveUpgrade(upgId, bizId, tier);
                    await loadAdminData();
                  }}
                  onRejectUpgrade={async (upgId, bizId, reason) => {
                    await adminRejectUpgrade(upgId, bizId, reason);
                    await loadAdminData();
                  }}
                  onRefresh={loadAdminData}
                />
              )}

              {/* 7. Payments */}
              {activeTab === 'a-payments' && <AdminPaymentsManagement />}

              {/* 8. Guest Experience */}
              {activeTab === 'a-experience' && (
                <AdminGuestExperience
                  guestEvaluations={guestEvaluations}
                  reviews={reviews}
                  businesses={businesses}
                />
              )}

              {/* 9. Emergency & Escalations */}
              {activeTab === 'a-emergency' && (
                <AdminEmergencyEscalations
                  escalations={emergencyEscalations}
                  businesses={businesses}
                  onUpdateStatus={async (id, status, notes) => {
                    setEmergencyEscalations((prev) =>
                      prev.map((esc) =>
                        esc.id === id
                          ? {
                              ...esc,
                              status,
                              notes: notes || esc.notes,
                              resolvedAt: status === 'Resolved' ? new Date().toISOString() : esc.resolvedAt,
                            }
                          : esc
                      )
                    );
                  }}
                />
              )}

              {/* 10. Messages & Communications */}
              {activeTab === 'a-messages' && (
                <AdminMessagesCommunications businesses={businesses} />
              )}

              {/* 11. Tour Guides */}
              {activeTab === 'a-guides' && (
                <AdminTourGuides businesses={businesses} />
              )}

              {/* 12. Reports */}
              {activeTab === 'a-reports' && (
                <AdminReportsCenter
                  businesses={businesses}
                  bookings={bookings}
                  guestEvaluations={guestEvaluations}
                  emergencies={emergencyEscalations}
                  payments={adminPayments}
                />
              )}

              {/* 13. Analytics & Insights */}
              {(activeTab === 'a-analytics' || activeTab === 'a-metrics') && (
                <AdminAnalyticsInsights
                  businesses={businesses}
                  bookings={bookings}
                  payments={adminPayments}
                />
              )}

              {/* 14. Locations & Tourism Data */}
              {activeTab === 'a-locations' && <AdminLocationsTourismData />}

              {/* 15. Content & Featured Places */}
              {activeTab === 'a-content' && <AdminContentFeaturedPlaces />}

              {/* 16. Notifications */}
              {(activeTab === 'a-notifications' || activeTab === 'a-broadcast') && (
                <AdminNotificationsBroadcasts
                  broadcasts={broadcasts}
                  onAddBroadcast={handlePublishBroadcast}
                  onDeleteBroadcast={async () => {
                    await loadAdminData();
                  }}
                />
              )}

              {/* 17. Complaints & Support */}
              {activeTab === 'a-complaints' && <AdminComplaintsSupport />}

              {/* 18. Audit Logs */}
              {activeTab === 'a-audit' && <AdminAuditLogs />}

              {/* 19. System Health */}
              {activeTab === 'a-health' && <AdminSystemHealth />}

              {/* 20. Settings & RBAC */}
              {activeTab === 'a-settings' && (
                <AdminSettingsRBAC
                  currentRole={adminRole}
                  onRoleChange={(newRole) => {
                    setCurrentAdminRole(newRole);
                    setAdminRole(newRole);
                  }}
                />
              )}

              {/* Fallback for unmapped tab */}
              {![
                'a-dashboard',
                'a-businesses',
                'a-concessionaires',
                'a-queue',
                'a-tourists',
                'a-bookings',
                'a-listings',
                'a-packages',
                'a-upgrades',
                'a-payments',
                'a-experience',
                'a-emergency',
                'a-messages',
                'a-guides',
                'a-reports',
                'a-analytics',
                'a-metrics',
                'a-locations',
                'a-content',
                'a-notifications',
                'a-broadcast',
                'a-complaints',
                'a-audit',
                'a-health',
                'a-settings',
              ].includes(activeTab) && (
                <AdminDashboard
                  businesses={businesses}
                  bookings={bookings}
                  reviews={reviews}
                  broadcasts={broadcasts}
                  pendingOnboardings={onboardingQueue.filter((q) => q.status === 'Pending')}
                  pendingUpgrades={upgradeRequests.filter((u) => u.status === 'Pending')}
                  guestEvaluations={guestEvaluations}
                  emergencyEscalations={emergencyEscalations}
                  payments={adminPayments}
                  tickets={adminTickets}
                  auditLogs={adminAuditLogs}
                  onNavigateTab={(tab) => setActiveTab(tab)}
                  onRefreshData={loadAdminData}
                />
              )}
            </ErrorBoundary>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  );
};
