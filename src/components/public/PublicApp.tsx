import React, { useState, useEffect, useCallback } from 'react';
import {
  BusinessListing,
  Booking,
  Review,
  Promotion,
  BroadcastBulletin,
  BusinessOnboardingRequest,
  PackageUpgradeRequest,
} from '../../types';
import {
  getBusinesses,
  submitBusinessOnboarding,
  createBooking,
  getBookings,
  updateBookingStatus,
  createReview,
  getBroadcasts,
  getPackageUpgradeRequests,
} from '../../services/firestoreService';

import { ErrorBoundary } from '../ErrorBoundary';
import { PublicNavbar } from './PublicNavbar';
import { PublicSidebar } from './PublicSidebar';
import { PublicLoginScreen } from './PublicLoginScreen';
import { InstallAppModal } from '../InstallAppModal';

// Tourist Pages
import { TouristHome } from '../tourist/TouristHome';
import { WildlifeExplorer } from '../tourist/WildlifeExplorer';
import { LodgesGuide } from '../tourist/LodgesGuide';
import { ExploreBusinesses } from '../tourist/ExploreBusinesses';
import { SafariExperiences } from '../tourist/SafariExperiences';
import { InteractiveMap } from '../tourist/InteractiveMap';
import { AITravelAssistant } from '../tourist/AITravelAssistant';
import { MyBookings } from '../tourist/MyBookings';
import { SavedPlaces } from '../tourist/SavedPlaces';
import { MessagesView } from '../tourist/MessagesView';
import { PromotionsDeals } from '../tourist/PromotionsDeals';
import { ReviewsView } from '../tourist/ReviewsView';
import { NotificationsView } from '../tourist/NotificationsView';
import { ProfileSettings } from '../tourist/ProfileSettings';

// Business Pages
import { BusinessDashboard } from '../business/BusinessDashboard';
import { BusinessOnboardingModal } from '../business/BusinessOnboardingModal';
import { CoreAnalytics } from '../business/CoreAnalytics';
import { ManageBookings } from '../business/ManageBookings';
import { RoomsListings } from '../business/RoomsListings';
import { PromotionCreator } from '../business/PromotionCreator';
import { BusinessReportsCenter } from '../business/BusinessReportsCenter';
import { MediaGallery } from '../business/MediaGallery';
import { OperatorPrivateLogs } from '../business/OperatorPrivateLogs';
import { PackageUpgrade } from '../business/PackageUpgrade';
import { BusinessProfile } from '../business/BusinessProfile';
import { PeerNetworking } from '../business/PeerNetworking';

// Evaluation & Booking Modals
import { GuestEvaluationForm } from '../evaluation/GuestEvaluationForm';
import { BusinessExperienceModal } from '../business/BusinessExperienceModal';

export const PublicApp: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [currentRole, setCurrentRole] = useState<'tourist' | 'business'>('tourist');
  const [activeTab, setActiveTab] = useState<string>('t-home');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [dataLoadError, setDataLoadError] = useState<string | null>(null);

  // Data collections
  const [businesses, setBusinesses] = useState<BusinessListing[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [broadcasts, setBroadcasts] = useState<BroadcastBulletin[]>([]);

  // Modals & Booking flow
  const [isOnboardingModalOpen, setIsOnboardingModalOpen] = useState(false);
  const [bookingTargetBiz, setBookingTargetBiz] = useState<BusinessListing | null>(null);
  const [bookingGuests, setBookingGuests] = useState(2);
  const [bookingDate, setBookingDate] = useState('2026-08-20');
  const [messagingTargetBizId, setMessagingTargetBizId] = useState<string | undefined>(undefined);
  const [evaluationTargetBiz, setEvaluationTargetBiz] = useState<BusinessListing | null>(null);

  // Load public data
  const loadPublicData = useCallback(async (retryAttempt = 0) => {
    try {
      setDataLoadError(null);
      const [bizList, bks, broads] = await Promise.all([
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
      ]);

      if (bizList && bizList.length > 0) setBusinesses(bizList);
      if (bks) setBookings(bks);
      if (broads) setBroadcasts(broads);

      // Check URL parameters for QR scan integration: e.g. ?evalBiz=biz-001
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const evalBizId = urlParams.get('evalBiz') || urlParams.get('eval') || urlParams.get('qrBiz');
        if (evalBizId) {
          const target = (bizList || []).find((b) => b.id === evalBizId) || bizList[0];
          if (target) {
            setEvaluationTargetBiz(target);
          }
        }
      } catch (e) {
        console.warn('URL param parse error:', e);
      }
    } catch (error: any) {
      console.error('Fatal data loading exception:', error);
      if (retryAttempt < 2) {
        setTimeout(() => loadPublicData(retryAttempt + 1), 1000);
      } else {
        setDataLoadError('Operating in offline cached mode.');
      }
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  const handleRoleSelect = (role: 'tourist' | 'business') => {
    setCurrentRole(role);
    setIsAuthenticated(true);
    if (role === 'tourist') setActiveTab('t-home');
    if (role === 'business') setActiveTab('b-dashboard');
  };

  // Submit new business onboarding
  const handleSubmitOnboarding = async (reqData: any, fullListing: any) => {
    await submitBusinessOnboarding(reqData, fullListing);
    await loadPublicData();
  };

  // Submit booking
  const handleConfirmBooking = async () => {
    if (!bookingTargetBiz) return;
    await createBooking({
      touristUid: 'tourist-demo-123',
      touristName: 'Teedzani M.',
      touristEmail: 'teedzani@example.com',
      businessId: bookingTargetBiz.id,
      businessName: bookingTargetBiz.businessName,
      category: bookingTargetBiz.category,
      serviceName: `${bookingTargetBiz.category} Reservation`,
      bookingDate,
      guestsCount: bookingGuests,
      durationDays: 2,
      totalAmountBWP: 3200,
      notes: 'Booked via TourBots Botswana Super App',
    });

    setBookingTargetBiz(null);
    await loadPublicData();
    setActiveTab('t-bookings');
  };

  if (!isAuthenticated) {
    return <PublicLoginScreen onLoginAsRole={handleRoleSelect} />;
  }

  // Active module title generator
  const getActiveTitle = () => {
    if (activeTab === 't-home') return 'Home Explorer';
    if (activeTab === 't-wildlife') return 'Wildlife & Big 5 Guide';
    if (activeTab === 't-lodges') return 'Lodges & Camps Guide';
    if (activeTab === 't-explore') return 'Marketplace Directory';
    if (activeTab === 't-safari') return 'Bookable Activities';
    if (activeTab === 't-map') return 'Google Maps & GPS';
    if (activeTab === 't-ai') return 'Gemini Smart AI Tour Guide';
    if (activeTab === 't-bookings') return 'My Safari Bookings';
    if (activeTab === 't-saved') return 'Saved Places';
    if (activeTab === 't-messages') return 'Messages';
    if (activeTab === 't-promos') return 'Promotions & Deals';
    if (activeTab === 't-reviews') return 'Reviews & Ratings';
    if (activeTab === 't-notifications') return 'Notifications & Bulletins';
    if (activeTab === 't-profile') return 'Profile Settings';
    if (activeTab === 'b-dashboard') return 'Business Operator Control';
    if (activeTab === 'b-analytics') return 'Core Analytics';
    if (activeTab === 'b-bookings') return 'Manage Bookings';
    if (activeTab === 'b-listings') return 'Rooms & Safari Listings';
    if (activeTab === 'b-promos') return 'Promotion Creator';
    if (activeTab === 'b-messages') return 'Operator Inquiries & Messages';
    if (activeTab === 'b-reports') return 'Business Reporting Center';
    if (activeTab === 'b-reviews') return 'Reviews & Guest Ratings';
    if (activeTab === 'b-gallery') return 'Media Gallery';
    if (activeTab === 'b-logs') return 'Operator Private Logs';
    if (activeTab === 'b-networking') return 'Peer Networking';
    if (activeTab === 'b-upgrade') return 'Package Upgrade';
    if (activeTab === 'b-profile') return 'Business Profile';
    if (activeTab === 'b-settings') return 'Business Settings';
    return 'TourBots Botswana';
  };

  return (
    <ErrorBoundary sectionName="TourBots Public Application" onReset={() => loadPublicData()}>
      <div className="min-h-screen bg-stone-100 text-stone-900 font-sans flex flex-col">
        {/* PWA Install Popup */}
        <InstallAppModal />

        {/* Public Top Navbar (Tourist & Business Only) */}
        <PublicNavbar
          currentRole={currentRole}
          onSelectRole={handleRoleSelect}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          activeModuleTitle={getActiveTitle()}
        />

        {/* Main Body Area */}
        <div className="flex-1 flex max-w-7xl w-full mx-auto">
          {/* Left Public Sidebar Navigation (Tourist & Business Only) */}
          <PublicSidebar
            currentRole={currentRole}
            activeTab={activeTab}
            onSelectTab={(tabId) => setActiveTab(tabId)}
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            onLogout={() => setIsAuthenticated(false)}
          />

          {/* Main Content Full-Page Module */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 overflow-x-hidden">
            {/* TOURIST DASHBOARD MODULES */}
            {currentRole === 'tourist' && (
              <ErrorBoundary
                sectionName="Tourist Explorer"
                onReset={() => setActiveTab('t-home')}
              >
                {activeTab === 't-home' && (
                  <TouristHome
                    businesses={businesses}
                    promotions={promotions}
                    onNavigateTab={(tab) => setActiveTab(tab)}
                    onSelectBusiness={(biz) => setBookingTargetBiz(biz)}
                  />
                )}

                {activeTab === 't-wildlife' && <WildlifeExplorer />}

                {activeTab === 't-lodges' && (
                  <LodgesGuide
                    businesses={businesses}
                    onBookBusiness={(biz) => setBookingTargetBiz(biz)}
                    onRateExperience={(biz) => setEvaluationTargetBiz(biz)}
                  />
                )}

                {activeTab === 't-explore' && (
                  <ExploreBusinesses
                    businesses={businesses}
                    onBookBusiness={(biz) => setBookingTargetBiz(biz)}
                    onMessageBusiness={(biz) => {
                      setMessagingTargetBizId(biz.id);
                      setActiveTab('t-messages');
                    }}
                    onRateExperience={(biz) => setEvaluationTargetBiz(biz)}
                  />
                )}

                {activeTab === 't-safari' && (
                  <SafariExperiences
                    businesses={businesses}
                    onBookBusiness={(biz) => setBookingTargetBiz(biz)}
                  />
                )}

                {activeTab === 't-map' && (
                  <InteractiveMap
                    businesses={businesses}
                    onSelectBusiness={(biz) => setBookingTargetBiz(biz)}
                  />
                )}

                {activeTab === 't-ai' && <AITravelAssistant />}

                {activeTab === 't-bookings' && (
                  <MyBookings
                    bookings={bookings}
                    onCancelBooking={(id) => alert(`Cancelled booking ${id}`)}
                    onContactOperator={(bizId) => {
                      setMessagingTargetBizId(bizId);
                      setActiveTab('t-messages');
                    }}
                  />
                )}

                {activeTab === 't-saved' && (
                  <SavedPlaces
                    businesses={businesses}
                    onSelectBusiness={(biz) => setBookingTargetBiz(biz)}
                  />
                )}

                {activeTab === 't-messages' && (
                  <MessagesView
                    businesses={businesses}
                    targetBusinessId={messagingTargetBizId}
                  />
                )}

                {activeTab === 't-promos' && <PromotionsDeals promotions={promotions} />}

                {activeTab === 't-reviews' && (
                  <ReviewsView
                    reviews={reviews}
                    businesses={businesses}
                    onAddReview={(r) =>
                      createReview(r).then(() => loadPublicData())
                    }
                  />
                )}

                {activeTab === 't-notifications' && (
                  <NotificationsView broadcasts={broadcasts} />
                )}

                {activeTab === 't-profile' && <ProfileSettings />}

                {/* Fallback for unmapped tourist tab to prevent white screen */}
                {![
                  't-home',
                  't-wildlife',
                  't-lodges',
                  't-explore',
                  't-safari',
                  't-map',
                  't-ai',
                  't-bookings',
                  't-saved',
                  't-messages',
                  't-promos',
                  't-reviews',
                  't-notifications',
                  't-profile',
                ].includes(activeTab) && (
                  <TouristHome
                    businesses={businesses}
                    promotions={promotions}
                    onNavigateTab={(tab) => setActiveTab(tab)}
                    onSelectBusiness={(biz) => setBookingTargetBiz(biz)}
                  />
                )}
              </ErrorBoundary>
            )}

            {/* BUSINESS DASHBOARD MODULES */}
            {currentRole === 'business' && (
              <ErrorBoundary
                sectionName="Business Operator Module"
                onReset={() => setActiveTab('b-dashboard')}
              >
                {activeTab === 'b-dashboard' && (
                  <BusinessDashboard
                    bookings={bookings}
                    reviews={reviews}
                    onOpenOnboarding={() => setIsOnboardingModalOpen(true)}
                    onNavigateTab={(tab) => setActiveTab(tab)}
                  />
                )}

                {activeTab === 'b-analytics' && (
                  <CoreAnalytics
                    bookings={bookings}
                    reviews={reviews}
                    businesses={businesses}
                  />
                )}

                {activeTab === 'b-bookings' && (
                  <ErrorBoundary
                    sectionName="Manage Tourist Bookings"
                    onReset={() => {
                      loadPublicData();
                    }}
                  >
                    <ManageBookings
                      bookings={bookings}
                      onUpdateBooking={async (bookingId, status, reason, notes) => {
                        await updateBookingStatus(bookingId, status, reason, notes);
                        await loadPublicData();
                      }}
                      onMessageCustomer={(booking) => {
                        setMessagingTargetBizId(booking.businessId);
                        setActiveTab('b-messages');
                      }}
                    />
                  </ErrorBoundary>
                )}

                {activeTab === 'b-listings' && <RoomsListings />}

                {activeTab === 'b-promos' && <PromotionCreator />}

                {activeTab === 'b-messages' && (
                  <MessagesView businesses={businesses} />
                )}

                {activeTab === 'b-reports' && (
                  <ErrorBoundary
                    sectionName="Business Reporting Center"
                    onReset={() => loadPublicData()}
                  >
                    <BusinessReportsCenter
                      bookings={bookings}
                      reviews={reviews}
                      businesses={businesses}
                    />
                  </ErrorBoundary>
                )}

                {activeTab === 'b-reviews' && (
                  <BusinessReportsCenter
                    bookings={bookings}
                    reviews={reviews}
                    businesses={businesses}
                  />
                )}

                {activeTab === 'b-gallery' && (
                  <MediaGallery
                    businesses={businesses}
                    onMediaUpdated={() => loadPublicData()}
                  />
                )}

                {activeTab === 'b-logs' && (
                  <OperatorPrivateLogs businesses={businesses} />
                )}

                {activeTab === 'b-networking' && (
                  <PeerNetworking
                    businesses={businesses}
                    onMessageBusiness={(biz) => {
                      setMessagingTargetBizId(biz.id);
                      setActiveTab('b-messages');
                    }}
                  />
                )}

                {activeTab === 'b-upgrade' && (
                  <PackageUpgrade
                    business={businesses.find((b) => b.id === 'biz-001') || businesses[0] || null}
                    onRefresh={() => loadPublicData()}
                  />
                )}

                {(activeTab === 'b-profile' || activeTab === 'b-settings') && (
                  <BusinessProfile onProfileUpdated={() => loadPublicData()} />
                )}

                {activeTab === 'b-notifications' && (
                  <NotificationsView broadcasts={broadcasts} />
                )}

                {activeTab === 'b-explore' && (
                  <ExploreBusinesses
                    businesses={businesses}
                    onBookBusiness={(biz) => setBookingTargetBiz(biz)}
                    onMessageBusiness={(biz) => {
                      setMessagingTargetBizId(biz.id);
                      setActiveTab('b-messages');
                    }}
                  />
                )}

                {/* Fallback for unmapped business tab to prevent white screen */}
                {![
                  'b-dashboard',
                  'b-analytics',
                  'b-bookings',
                  'b-listings',
                  'b-promos',
                  'b-messages',
                  'b-reports',
                  'b-reviews',
                  'b-gallery',
                  'b-logs',
                  'b-networking',
                  'b-upgrade',
                  'b-profile',
                  'b-settings',
                  'b-notifications',
                  'b-explore',
                ].includes(activeTab) && (
                  <BusinessDashboard
                    bookings={bookings}
                    reviews={reviews}
                    onOpenOnboarding={() => setIsOnboardingModalOpen(true)}
                    onNavigateTab={(tab) => setActiveTab(tab)}
                  />
                )}
              </ErrorBoundary>
            )}
          </main>
        </div>

        {/* Business Onboarding Modal */}
        <BusinessOnboardingModal
          isOpen={isOnboardingModalOpen}
          onClose={() => setIsOnboardingModalOpen(false)}
          onSubmitOnboarding={handleSubmitOnboarding}
        />

        {/* Standardized Customer-Facing Business Experience Page */}
        {bookingTargetBiz && (
          <BusinessExperienceModal
            business={bookingTargetBiz}
            onClose={() => setBookingTargetBiz(null)}
            onBookingConfirmed={async () => {
              await loadPublicData();
              setBookingTargetBiz(null);
              setActiveTab('t-bookings');
            }}
          />
        )}

        {/* Guest Experience & Tour Guide Evaluation Unified Form */}
        {evaluationTargetBiz && (
          <GuestEvaluationForm
            business={evaluationTargetBiz}
            onClose={() => setEvaluationTargetBiz(null)}
          />
        )}
      </div>
    </ErrorBoundary>
  );
};
