export type UserRole = 'tourist' | 'business' | 'admin';

export type PackageTier = 'Basic' | 'Professional' | 'Enterprise' | 'Free' | 'Standard' | 'Premium';

export type BusinessCategory =
  | 'Safari Camps'
  | 'Lodges'
  | 'Restaurants'
  | 'Travel Tours'
  | 'Aviation Tours'
  | 'Health & Wellness'
  | 'Car Rentals'
  | 'Boat Cruises'
  | 'Camping Sites'
  | 'Cultural Experiences'
  | 'Tour Guides'
  | 'Hotels';

export interface BotswanaLocation {
  district: string;
  townVillage: string;
  areaWard: string;
  settlementSpecialPlace?: string;
  manualAddress?: string;
  lat: number;
  lng: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phoneNumber?: string;
  role: UserRole;
  country?: string;
  preferredCurrency?: 'BWP' | 'USD' | 'EUR';
  createdAt: string;
}

export type MediaCategory =
  | 'Accommodation'
  | 'Rooms'
  | 'Wildlife'
  | 'Safari Experiences'
  | 'Game Drives'
  | 'Walking Safaris'
  | 'Mokoro Excursions'
  | 'Boat Cruises'
  | 'Cultural Experiences'
  | 'Food and Dining'
  | 'Wellness and Spa'
  | 'Camp Activities'
  | 'Tour Guides'
  | 'Scenic Flights'
  | 'Special Events'
  | 'Other';

export interface MediaItem {
  id: string;
  type: 'photo' | 'video';
  url: string;
  thumbnailUrl?: string;
  title?: string;
  description: string; // Required
  category?: MediaCategory;
  visibility?: 'public' | 'private';
  featured?: boolean;
  order?: number;
  format?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface TopManagementContact {
  id: string;
  name: string;
  role: string;
  phoneNumber: string;
  email: string;
}

export interface TourGuideContact {
  id: string;
  name: string;
  certificationId: string;
  phoneNumber: string;
  specialization: string;
}

export interface InternalWhatsAppGroups {
  operationsGroupUrl?: string; // Operations WhatsApp Group URL
  escalationGroup?: string;
  operationsGroup?: string;
  tourGuidesGroup?: string;
  guestServicesGroup?: string;
  campOperationsGroup?: string;
  emergencyResponseGroup?: string;
}

export type WhatsAppNotificationEvent =
  | 'new_booking'
  | 'confirmed_booking'
  | 'rejected_booking'
  | 'guest_message'
  | 'emergency_escalation'
  | 'guest_feedback'
  | 'guide_evaluation'
  | 'media_upload'
  | 'internal_maintenance'
  | 'staff_shift';

export interface WhatsAppNotificationSettings {
  newBookings: boolean;
  confirmedBookings: boolean;
  rejectedBookings: boolean;
  guestMessages: boolean;
  emergencyEscalations: boolean;
  guestFeedback: boolean;
  tourGuideEvaluations: boolean;
  mediaUploads: boolean;
}

export interface WhatsAppNotificationTemplates {
  newBooking: string;
  confirmedBooking: string;
  rejectedBooking: string;
  guestMessage: string;
  emergencyEscalation: string;
  guestFeedback: string;
  guideEvaluation: string;
  mediaUpload: string;
}

export interface OperatorActivityLog {
  id: string;
  businessId: string;
  date: string;
  time: string;
  eventType: WhatsAppNotificationEvent;
  title: string;
  userOrGuest: string;
  details: string;
  status: string;
  deliveryStatus: 'Successfully delivered' | 'Pending' | 'Failed';
  targetGroupUrl?: string;
  createdAt: string;
}

export interface BusinessPrivateData {
  businessId: string;
  managementContacts: TopManagementContact[];
  tourGuides: TourGuideContact[];
  internalWhatsAppGroups: InternalWhatsAppGroups;
  emergencyEscalationWhatsAppGroupUrl?: string;
  operationsWhatsAppGroupUrl?: string;
  notificationSettings?: WhatsAppNotificationSettings;
  notificationTemplates?: WhatsAppNotificationTemplates;
  activityLogs?: OperatorActivityLog[];
  updatedAt: string;
}

export interface BusinessListing {
  id: string;
  ownerUid: string;
  businessName: string;
  category: BusinessCategory;
  bio: string;
  miniBio: string;
  email: string;
  officeLine: string;
  whatsapp: string;
  emergencyContact?: string;
  website?: string;
  pricingAmount?: number;
  pricingCurrency?: 'BWP' | 'USD';
  autoResponseEnabled?: boolean;
  autoResponseMessage?: string;
  autoResponseDelaySeconds?: number;
  mediaItems?: MediaItem[];
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    x?: string;
  };
  packageTier: PackageTier;
  location: BotswanaLocation;
  verified: boolean;
  featured: boolean;
  rating: number;
  reviewCount: number;
  priceRange: 'BWP $' | 'BWP $$' | 'BWP $$$' | 'BWP $$$$';
  coverImage: string;
  logoUrl?: string;
  galleryImages: string[];
  licensesUrls: string[];
  status: 'Pending Approval' | 'Approved' | 'Rejected' | 'Draft';
  createdAt: string;
}

export interface BusinessOnboardingRequest {
  id: string;
  businessId: string;
  businessName: string;
  ownerUid: string;
  ownerEmail: string;
  category: BusinessCategory;
  packageTier: PackageTier;
  paymentMethod: 'FNB' | 'Orange Money' | 'BTC Smega' | 'MyZaka';
  paymentProofUrl?: string;
  locationSummary: string;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  notes?: string;
}

export interface PackageTierFeatures {
  tier: PackageTier;
  name: string;
  badgeLabel: string;
  monthlyCostBWP: number;
  featuredHomeBanner: boolean;
  verifiedBadge: boolean;
  prioritySearchRanking: boolean;
  videoLimit: number;
  photoLimit: number;
  listingLimit: number | 'Unlimited';
  tourGuideLimit: number | 'Unlimited';
  analyticsLevel: 'Basic Analytics' | 'Extended Performance' | 'Advanced ROI & Exports';
  reportingFeatures: 'Standard View' | 'Monthly PDF Reports' | 'Real-time & Custom Exports';
  bookingProcessing: 'Standard Queue' | 'Fast Priority Dispatches' | 'VIP Instant Direct & Direct Escalation';
  messagingLimits: 'Standard In-App' | 'WhatsApp Auto-Redirection' | 'Priority Multi-channel Routing';
  supportLevel: 'Community Support' | 'Priority Business Support' | '24/7 Dedicated Account Manager';
  description: string;
  keyBenefits: string[];
  limitations?: string[];
}

export interface PackageUpgradeRequest {
  id: string;
  businessId: string;
  businessName: string;
  currentPackage: PackageTier;
  requestedPackage: PackageTier;
  monthlyCostBWP?: number;
  paymentMethod: string;
  accountNumberUsed?: string;
  paymentProofUrl?: string;
  proofUrl?: string;
  proofFileName?: string;
  proofFileType?: string;
  proofFileData?: string;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  reviewedAt?: string;
  reviewedByUid?: string;
  rejectionReason?: string;
  notes?: string;
}

export type BookingStatus =
  | 'Pending Review'
  | 'Confirmed'
  | 'Rejected'
  | 'Awaiting Guest Response'
  | 'Completed'
  | 'Cancelled'
  | 'Pending';

export interface Booking {
  id: string;
  touristUid: string;
  touristName: string;
  touristEmail: string;
  touristPhone?: string;
  touristWhatsApp?: string;
  nationality?: string;
  businessId: string;
  businessName: string;
  category: string;
  stayType?: string;
  serviceName: string;
  bookingDate: string;
  arrivalDate?: string;
  departureDate?: string;
  guestsCount: number;
  adultsCount?: number;
  childrenCount?: number;
  durationDays: number;
  totalAmountBWP: number;
  status: BookingStatus;
  createdAt: string;
  updatedAt?: string;
  notes?: string;
  rejectionReason?: string;
  rejectionNotes?: string;
  // Confirmation Metadata
  confirmationDate?: string;
  confirmationTime?: string;
  confirmedAt?: string;
  confirmedByUserId?: string;
  confirmedByUid?: string;
  notificationDeliveredVia?: string;
  // Enhanced Guest Information
  allergies?: string;
  dietaryRequirements?: string;
  tourExperiences?: string[];
  specialOccasion?: string;
  medicalInfo?: string;
  preferredGuideId?: string;
  preferredGuideName?: string;
  specialRequests?: string;
  emergencyContactName?: string;
  emergencyRelationship?: string;
  emergencyContactPhone?: string;
  communicationPreference?: 'WhatsApp' | 'Email' | 'Phone Call' | 'Phone';
}

export interface Review {
  id: string;
  businessId: string;
  touristUid: string;
  touristName: string;
  touristPhoto?: string;
  rating: number;
  comment: string;
  photoUrls?: string[];
  createdAt: string;
  ownerReply?: string;
  ownerReplyAt?: string;
}

export interface Promotion {
  id: string;
  businessId: string;
  businessName: string;
  title: string;
  code: string;
  discountPercent: number;
  description: string;
  validUntil: string;
  active: boolean;
  coverImage?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderUid: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  timestamp: string;
  read: boolean;
}

export interface BroadcastBulletin {
  id: string;
  title: string;
  message: string;
  type: 'Weather Alert' | 'Safari Advisory' | 'Event' | 'System Announcement';
  createdAt: string;
  author: string;
  active: boolean;
}

export interface NotificationItem {
  id: string;
  targetUid: string; // or 'all'
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  type: 'booking' | 'system' | 'approval' | 'promotion' | 'broadcast';
}

export type LikertChoice = 'Definitely' | 'Probably' | 'Not sure' | 'Probably not' | 'Definitely not';

export type MarketingSourceChoice =
  | 'Travel Agent'
  | 'Friends/Family'
  | 'Social Media'
  | 'Website'
  | 'Other';

export interface GuestEvaluation {
  id: string;
  businessId: string;
  businessName: string;
  submittedAt: string;

  // SECTION 1 – CAMP EXPERIENCE (1–10)
  teamServiceRating: number;
  foodQualityRating: number;
  guideKnowledgePassionRating: number;
  recommendToOthersRating: number;
  overallCampExperienceRating: number;

  // SECTION 2 – TOUR GUIDE EVALUATION
  hasGuideEvaluation: boolean;
  tourGuideId?: string;
  tourGuideName?: string;
  guideFriendlinessRating?: number;
  guideKnowledgeRating?: number;
  guideCommunicationRating?: number;
  guideProfessionalismRating?: number;
  guidePassionRating?: number;
  requestGuideAgain?: LikertChoice;

  // SECTION 3 – WHAT WE DID WELL
  whatWeDidWell: string;
  whatWeCouldDoBetter: string;

  // SECTION 4 – MARKETING SOURCE
  marketingSource: MarketingSourceChoice;

  // SECTION 5 – ADDITIONAL IMPORTANT QUESTIONS (1–10)
  accommodationRating: number;
  cleanlinessRating: number;
  activitiesExcursionsRating: number;
  safetyRating: number;
  visitAgain: LikertChoice;

  // OPTIONAL GUEST INFORMATION
  guestName?: string;
  guestCountry?: string;
  guestEmail?: string;
  guestPhone?: string;

  // TESTIMONIAL PERMISSION & WORKFLOW
  testimonialPermission: boolean;
  testimonialStatus?: 'pending_approval' | 'approved' | 'rejected';
  approvedAt?: string;

  // AUTOMATIC FEEDBACK DELIVERY STATUS
  deliveryStatus?: {
    businessEmailSent?: boolean;
    workEmailSent?: boolean;
    whatsappSent?: boolean;
    dashboardDelivered?: boolean;
    managementDelivered?: boolean;
    tourGuideGroupDelivered?: boolean;
  };
}

export interface FeedbackDeliverySettings {
  businessId: string;
  enableBusinessEmail: boolean;
  businessEmailAddress?: string;
  enableWorkEmail: boolean;
  workEmailAddress?: string;
  enableWhatsApp: boolean;
  whatsAppNumber?: string;
  enableInternalDashboard: boolean;
  enableManagementAlerts: boolean;
  enableTourGuideGroupAlerts: boolean;
  updatedAt: string;
}

export type EmergencyEscalationSubject =
  | 'Medical Emergency'
  | 'Safety Concern'
  | 'Accommodation Issue'
  | 'Service Issue'
  | 'Lost Property'
  | 'Tour Guide Issue'
  | 'Urgent Assistance'
  | 'Other';

export interface EmergencyEscalation {
  id: string;
  businessId: string;
  businessName: string;
  subject: EmergencyEscalationSubject;
  message: string;
  guestName?: string;
  lodgeOrRoomNumber?: string;
  callbackNumber?: string;
  guestPhone?: string;
  submittedAt: string;
  createdAt?: string;
  status: 'Unresolved' | 'In Progress' | 'Resolved';
  resolvedAt?: string;
  responseTimeMinutes?: number;
  deliveryMethod: 'whatsapp_group';
  deliveredAt: string;
  notes?: string;
}

export interface EmergencyEscalationAnalytics {
  totalMessages: number;
  unresolvedCount: number;
  resolvedCount: number;
  inProgressCount: number;
  avgResponseTimeMinutes: number;
  categoryBreakdown: {
    subject: EmergencyEscalationSubject;
    count: number;
    percentage: number;
  }[];
}

// ROOMS & SAFARI LISTINGS
export type ListingCategory =
  | 'Room Accommodation'
  | 'Safari Experience'
  | 'Boat Cruise'
  | 'Guided Tour'
  | 'Cultural Tour'
  | 'Day Trip';

export type ListingAvailability =
  | 'All Year'
  | 'High Season (July - Oct)'
  | 'Green Season (Nov - April)'
  | 'On Request'
  | 'Custom Dates';

export type ListingStatus = 'Active' | 'Draft' | 'Paused';

export interface RoomListing {
  id: string;
  businessId: string;
  businessName: string;
  title: string;
  category: ListingCategory;
  description: string;
  startingPrice: number;
  currency: 'BWP' | 'USD';
  photos: string[];
  videos?: string[];
  availability: ListingAvailability;
  experiences: string[];
  roomType?: string;
  maxGuests: number;
  amenities?: string[];
  status: ListingStatus;
  createdAt: string;
  updatedAt?: string;
}

// ADMIN GOVERNANCE & RBAC TYPES
export type AdminRole =
  | 'Super Admin'
  | 'Business Administrator'
  | 'Finance Administrator'
  | 'Tourism Administrator'
  | 'Customer Support'
  | 'Technical Administrator';

export interface AdminUserProfile {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  permissions: string[];
  avatarUrl?: string;
  lastActive: string;
  status: 'Active' | 'Inactive';
}

export type AdminUser = AdminUserProfile;

export interface TourGuide {
  id: string;
  name: string;
  certificationId?: string;
  btoLicenseNumber?: string;
  roleTitle?: string;
  phoneNumber?: string;
  specialization?: string;
  specialties?: string[];
  languages?: string[];
  yearsExperience?: number;
  rating?: number;
  reviewCount?: number;
  bio?: string;
  verifiedBadge?: boolean;
  photoUrl?: string;
}

export interface TouristUser {
  id: string;
  uid: string;
  name: string;
  email: string;
  phone?: string;
  country: string;
  preferredCurrency: 'BWP' | 'USD' | 'EUR';
  joinedDate: string;
  totalBookings: number;
  totalSpentBWP: number;
  status: 'Active' | 'Suspended' | 'Banned';
  notes?: string;
  loyaltyTier?: 'Bronze' | 'Silver' | 'Gold' | 'Diamond';
  emergencyContact?: string;
}

export interface PaymentRecord {
  id: string;
  invoiceNumber: string;
  reference?: string;
  transactionRef?: string;
  entityId: string;
  entityName: string;
  entityType: 'Business' | 'Tourist';
  type: 'Subscription' | 'Booking Deposit' | 'Upgrade Fee' | 'Commission' | 'Listing Promotion';
  paymentType?: 'Subscription' | 'Booking Deposit' | 'Upgrade Fee' | 'Commission' | 'Listing Promotion';
  amountBWP: number;
  paymentMethod: 'FNB' | 'Orange Money' | 'BTC Smega' | 'MyZaka' | 'Credit Card' | 'Bank Transfer';
  status: 'Verified' | 'Pending Verification' | 'Failed' | 'Refunded';
  submittedAt: string;
  createdAt?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  proofUrl?: string;
  notes?: string;
}

export interface SupportTicketReply {
  id: string;
  author: string;
  role: string;
  message: string;
  timestamp: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  reporterName: string;
  reporterEmail: string;
  userName?: string;
  userEmail?: string;
  reporterRole: 'tourist' | 'business';
  businessId?: string;
  businessName?: string;
  category:
    | 'Booking Dispute'
    | 'Payment Issue'
    | 'Service Quality'
    | 'Safety Incident'
    | 'Technical Bug'
    | 'Listing Verification'
    | 'Other';
  priority: 'Urgent' | 'High' | 'Medium' | 'Low' | 'Critical';
  subject: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Pending User' | 'Resolved' | 'Closed';
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  resolutionNotes?: string;
  replies?: SupportTicketReply[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorEmail: string;
  actorRole: AdminRole | 'System';
  actionType:
    | 'APPROVE_BUSINESS'
    | 'REJECT_BUSINESS'
    | 'SUSPEND_BUSINESS'
    | 'REACTIVATE_BUSINESS'
    | 'VERIFY_PAYMENT'
    | 'REJECT_PAYMENT'
    | 'UPGRADE_PACKAGE'
    | 'APPROVE_PACKAGE_UPGRADE'
    | 'REJECT_PACKAGE_UPGRADE'
    | 'REJECT_UPGRADE'
    | 'RESOLVE_EMERGENCY'
    | 'UPDATE_EMERGENCY_STATUS'
    | 'UPDATE_BOOKING_STATUS'
    | 'RESOLVE_TICKET'
    | 'UPDATE_SETTINGS'
    | 'UPDATE_SYSTEM_CONFIG'
    | 'MODERATE_REVIEW'
    | 'MODERATE_TESTIMONIAL'
    | 'BROADCAST_ALERT'
    | 'SEND_BROADCAST'
    | 'UPDATE_LISTING'
    | 'USER_STATUS_CHANGE'
    | 'EXPORT_REPORT'
    | 'SECURITY_RULE_UPDATE'
    | 'TRIGGER_BACKUP'
    | 'UPDATE_GUIDE'
    | 'ADMIN_ROLE_CHANGE'
    | 'ADMIN_LOGIN_SUCCESS'
    | 'ADMIN_LOGIN_REJECTED'
    | 'ADMIN_GOOGLE_LOGIN_SUCCESS'
    | 'ADMIN_SESSION_INITIALIZED'
    | 'ADMIN_LOGOUT';
  targetEntity: string;
  targetId: string;
  details: string;
  ipAddress?: string;
  status: 'Success' | 'Warning' | 'Failed';
}

export interface BotswanaLocationData {
  id: string;
  name: string;
  type: 'National Park' | 'Game Reserve' | 'Town/Village' | 'Airstrip' | 'District' | 'UNESCO World Heritage';
  region: string;
  district: string;
  description: string;
  lat: number;
  lng: number;
  coordinates?: { lat: number; lng: number };
  nearestAirstrip?: string;
  activeConcessionsCount?: number;
  isFeatured: boolean;
  visitorCountEstimate?: number;
  status: 'Active' | 'Seasonal' | 'Advisory';
  highlights?: string[];
  elevationMeters?: number;
  bestVisitingSeason?: string;
  wildlifeHighlights?: string[];
  imageUrl?: string;
}

export interface FeaturedContentItem {
  id: string;
  type: 'lodge' | 'destination' | 'story' | 'banner' | 'guide_spotlight' | 'LodgeSpotlight' | 'CulturalStory';
  title: string;
  subtitle?: string;
  description?: string;
  badgeText?: string;
  actionUrl?: string;
  imageUrl: string;
  linkId?: string;
  tag?: string;
  priority: number;
  active: boolean;
  publishDate: string;
  excerpt?: string;
  author?: string;
  content?: string;
}

export interface SystemHealthStatus {
  service: string;
  status: 'Operational' | 'Degraded' | 'Maintenance' | 'Offline';
  latencyMs: number;
  uptime: string;
  lastChecked: string;
  message: string;
}


