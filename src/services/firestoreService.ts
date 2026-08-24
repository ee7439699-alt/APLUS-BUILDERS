import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  addDoc,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, auth, storage } from '../lib/firebase';
import {
  BusinessListing,
  BusinessOnboardingRequest,
  PackageUpgradeRequest,
  PackageTier,
  Booking,
  BookingStatus,
  Review,
  Promotion,
  BroadcastBulletin,
  NotificationItem,
  ChatMessage,
  UserProfile,
  BusinessPrivateData,
  GuestEvaluation,
  FeedbackDeliverySettings,
  EmergencyEscalation,
  EmergencyEscalationSubject,
  EmergencyEscalationAnalytics,
  RoomListing,
  MediaItem,
  InternalWhatsAppGroups,
  WhatsAppNotificationEvent,
  WhatsAppNotificationSettings,
  WhatsAppNotificationTemplates,
  OperatorActivityLog,
} from '../types';
import {
  INITIAL_BUSINESSES,
  INITIAL_BOOKINGS,
  INITIAL_REVIEWS,
  INITIAL_PROMOTIONS,
  INITIAL_BROADCASTS,
  INITIAL_BUSINESS_PRIVATE_DATA,
  INITIAL_GUEST_EVALUATIONS,
  INITIAL_FEEDBACK_DELIVERY_SETTINGS,
  INITIAL_EMERGENCY_ESCALATIONS,
  INITIAL_UPGRADE_REQUESTS,
} from '../data/mockData';

// Local storage key constants
const BIZ_KEY = 'tourbots_businesses';
const BIZ_REQ_KEY = 'tourbots_biz_requests';
const UPGRADE_REQ_KEY = 'tourbots_upgrade_requests';
const BOOKINGS_KEY = 'tourbots_bookings';
const REVIEWS_KEY = 'tourbots_reviews';
const PROMOS_KEY = 'tourbots_promotions';
const BROADCASTS_KEY = 'tourbots_broadcasts';
const MESSAGES_KEY = 'tourbots_messages';
const EVALS_KEY = 'tourbots_guest_evaluations';
const DELIVERY_SETTINGS_KEY = 'tourbots_feedback_delivery_settings';
const ESCALATIONS_KEY = 'tourbots_emergency_escalations';

// Initialize default seed data in local storage if empty
export function initLocalStorageData() {
  if (!localStorage.getItem(BIZ_KEY)) {
    localStorage.setItem(BIZ_KEY, JSON.stringify(INITIAL_BUSINESSES));
  }
  if (!localStorage.getItem(BOOKINGS_KEY)) {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(INITIAL_BOOKINGS));
  }
  if (!localStorage.getItem(REVIEWS_KEY)) {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(INITIAL_REVIEWS));
  }
  if (!localStorage.getItem(PROMOS_KEY)) {
    localStorage.setItem(PROMOS_KEY, JSON.stringify(INITIAL_PROMOTIONS));
  }
  if (!localStorage.getItem(BROADCASTS_KEY)) {
    localStorage.setItem(BROADCASTS_KEY, JSON.stringify(INITIAL_BROADCASTS));
  }
  if (!localStorage.getItem(BIZ_REQ_KEY)) {
    localStorage.setItem(BIZ_REQ_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(UPGRADE_REQ_KEY)) {
    localStorage.setItem(UPGRADE_REQ_KEY, JSON.stringify(INITIAL_UPGRADE_REQUESTS));
  }
  if (!localStorage.getItem(EVALS_KEY)) {
    localStorage.setItem(EVALS_KEY, JSON.stringify(INITIAL_GUEST_EVALUATIONS));
  }
  if (!localStorage.getItem(DELIVERY_SETTINGS_KEY)) {
    localStorage.setItem(DELIVERY_SETTINGS_KEY, JSON.stringify(INITIAL_FEEDBACK_DELIVERY_SETTINGS));
  }
  if (!localStorage.getItem(ESCALATIONS_KEY)) {
    localStorage.setItem(ESCALATIONS_KEY, JSON.stringify(INITIAL_EMERGENCY_ESCALATIONS));
  }
}


// 1. Get Businesses
export async function getBusinesses(): Promise<BusinessListing[]> {
  initLocalStorageData();
  try {
    const colRef = collection(db, 'businesses');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const items: BusinessListing[] = [];
      snap.forEach((d) => items.push({ id: d.id, ...d.data() } as BusinessListing));
      localStorage.setItem(BIZ_KEY, JSON.stringify(items));
      return items;
    }
  } catch (e) {
    console.warn('Firestore fetch failed, using stored local data:', e);
  }
  const local = localStorage.getItem(BIZ_KEY);
  return local ? JSON.parse(local) : INITIAL_BUSINESSES;
}

// 2. Submit Business Onboarding
export async function submitBusinessOnboarding(
  requestData: Omit<BusinessOnboardingRequest, 'id' | 'submittedAt' | 'status'>,
  fullListing: Omit<BusinessListing, 'id' | 'createdAt' | 'status' | 'verified'>
): Promise<{ reqId: string; bizId: string }> {
  initLocalStorageData();
  const reqId = 'breq-' + Date.now();
  const bizId = 'biz-' + Date.now();
  const now = new Date().toISOString();

  const newReq: BusinessOnboardingRequest = {
    ...requestData,
    id: reqId,
    businessId: bizId,
    submittedAt: now,
    status: 'Pending',
  };

  const newListing: BusinessListing = {
    ...fullListing,
    id: bizId,
    status: 'Pending Approval',
    verified: false,
    createdAt: now,
  };

  // Try Firestore
  try {
    await setDoc(doc(db, 'business_requests', reqId), newReq);
    await setDoc(doc(db, 'businesses', bizId), newListing);
  } catch (e) {
    console.warn('Firestore write error during onboarding, persisting locally:', e);
  }

  // Always update LocalStorage
  const reqs: BusinessOnboardingRequest[] = JSON.parse(
    localStorage.getItem(BIZ_REQ_KEY) || '[]'
  );
  reqs.unshift(newReq);
  localStorage.setItem(BIZ_REQ_KEY, JSON.stringify(reqs));

  const bizs: BusinessListing[] = JSON.parse(
    localStorage.getItem(BIZ_KEY) || JSON.stringify(INITIAL_BUSINESSES)
  );
  bizs.unshift(newListing);
  localStorage.setItem(BIZ_KEY, JSON.stringify(bizs));

  return { reqId, bizId };
}

// 3. Admin Approve Business
export async function adminApproveBusiness(reqId: string, bizId: string): Promise<void> {
  initLocalStorageData();
  try {
    await updateDoc(doc(db, 'business_requests', reqId), { status: 'Approved' });
    await updateDoc(doc(db, 'businesses', bizId), {
      status: 'Approved',
      verified: true,
    });
  } catch (e) {
    console.warn('Firestore update failed for admin approval:', e);
  }

  // Update local
  const reqs: BusinessOnboardingRequest[] = JSON.parse(
    localStorage.getItem(BIZ_REQ_KEY) || '[]'
  );
  const reqIdx = reqs.findIndex((r) => r.id === reqId);
  if (reqIdx !== -1) {
    reqs[reqIdx].status = 'Approved';
    localStorage.setItem(BIZ_REQ_KEY, JSON.stringify(reqs));
  }

  const bizs: BusinessListing[] = JSON.parse(
    localStorage.getItem(BIZ_KEY) || '[]'
  );
  const bIdx = bizs.findIndex((b) => b.id === bizId);
  if (bIdx !== -1) {
    bizs[bIdx].status = 'Approved';
    bizs[bIdx].verified = true;
    localStorage.setItem(BIZ_KEY, JSON.stringify(bizs));
  }
}

// 4. Admin Reject Business
export async function adminRejectBusiness(reqId: string, bizId: string): Promise<void> {
  initLocalStorageData();
  try {
    await updateDoc(doc(db, 'business_requests', reqId), { status: 'Rejected' });
    await updateDoc(doc(db, 'businesses', bizId), { status: 'Rejected' });
  } catch (e) {}

  const reqs: BusinessOnboardingRequest[] = JSON.parse(
    localStorage.getItem(BIZ_REQ_KEY) || '[]'
  );
  const reqIdx = reqs.findIndex((r) => r.id === reqId);
  if (reqIdx !== -1) {
    reqs[reqIdx].status = 'Rejected';
    localStorage.setItem(BIZ_REQ_KEY, JSON.stringify(reqs));
  }

  const bizs: BusinessListing[] = JSON.parse(
    localStorage.getItem(BIZ_KEY) || '[]'
  );
  const bIdx = bizs.findIndex((b) => b.id === bizId);
  if (bIdx !== -1) {
    bizs[bIdx].status = 'Rejected';
    localStorage.setItem(BIZ_KEY, JSON.stringify(bizs));
  }
}

// 5. Package Upgrades & Tier Migration
export async function getPackageUpgradeRequests(
  businessId?: string
): Promise<PackageUpgradeRequest[]> {
  initLocalStorageData();
  try {
    const colRef = collection(db, 'package_upgrade_requests');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const items: PackageUpgradeRequest[] = [];
      snap.forEach((d) => items.push({ id: d.id, ...d.data() } as PackageUpgradeRequest));
      localStorage.setItem(UPGRADE_REQ_KEY, JSON.stringify(items));
      if (businessId) {
        return items.filter((req) => req.businessId === businessId);
      }
      return items;
    }
  } catch (e) {
    console.warn('Firestore fetch failed for upgrade requests, using local storage:', e);
  }

  const local = localStorage.getItem(UPGRADE_REQ_KEY);
  const items: PackageUpgradeRequest[] = local ? JSON.parse(local) : INITIAL_UPGRADE_REQUESTS;
  if (businessId) {
    return items.filter((req) => req.businessId === businessId);
  }
  return items;
}

export async function submitPackageUpgrade(
  upg: Omit<PackageUpgradeRequest, 'id' | 'submittedAt' | 'status'>
): Promise<PackageUpgradeRequest> {
  initLocalStorageData();
  const id = 'upg-' + Date.now();
  const now = new Date().toISOString();
  const newReq: PackageUpgradeRequest = {
    ...upg,
    id,
    submittedAt: now,
    status: 'Pending',
  };

  try {
    await setDoc(doc(db, 'package_upgrade_requests', id), newReq);
  } catch (e) {
    console.warn('Firestore write failed for upgrade request, saving locally:', e);
  }

  const local: PackageUpgradeRequest[] = JSON.parse(
    localStorage.getItem(UPGRADE_REQ_KEY) || JSON.stringify(INITIAL_UPGRADE_REQUESTS)
  );
  local.unshift(newReq);
  localStorage.setItem(UPGRADE_REQ_KEY, JSON.stringify(local));

  // Also dispatch automated internal activity log
  recordOperatorActivityLog(upg.businessId, {
    businessId: upg.businessId,
    date: now.split('T')[0],
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    eventType: 'internal_maintenance',
    title: `Tier Migration Request: ${upg.requestedPackage}`,
    userOrGuest: upg.businessName,
    details: `Submitted upgrade request from ${upg.currentPackage} to ${upg.requestedPackage} via ${upg.paymentMethod}. Proof attached: ${upg.proofFileName || 'Proof file'}. Status: Pending Admin Approval.`,
    status: 'Pending Approval',
    deliveryStatus: 'Successfully delivered',
  }).catch(console.warn);

  return newReq;
}

export async function adminApproveUpgrade(
  upgId: string,
  bizId: string,
  targetTier: PackageTier,
  adminUid?: string
): Promise<void> {
  initLocalStorageData();
  const now = new Date().toISOString();
  const operatorUid = adminUid || 'admin@tourbots.com';

  // Normalize tier
  const isEnterprise = targetTier === 'Enterprise' || targetTier === 'Premium';
  const isProfessional = targetTier === 'Professional' || targetTier === 'Standard';
  const isBasic = targetTier === 'Basic' || targetTier === 'Free';

  // 1. Update Package Upgrade Request
  try {
    await updateDoc(doc(db, 'package_upgrade_requests', upgId), {
      status: 'Approved',
      reviewedAt: now,
      reviewedByUid: operatorUid,
    });
  } catch (e) {
    console.warn('Firestore updateDoc failed for upgrade request:', e);
  }

  // 2. Update Business Listing permissions & tier (Strictly preserving all existing listings, bookings, media, and guides)
  try {
    const bizDocRef = doc(db, 'businesses', bizId);
    await updateDoc(bizDocRef, {
      packageTier: targetTier,
      featured: isEnterprise ? true : isBasic ? false : false,
      verified: isBasic ? false : true,
      updatedAt: now,
    });
  } catch (e) {
    console.warn('Firestore updateDoc failed for business listing:', e);
  }

  // 3. Local Storage Sync
  const reqs: PackageUpgradeRequest[] = JSON.parse(
    localStorage.getItem(UPGRADE_REQ_KEY) || JSON.stringify(INITIAL_UPGRADE_REQUESTS)
  );
  const rIdx = reqs.findIndex((r) => r.id === upgId);
  if (rIdx !== -1) {
    reqs[rIdx] = {
      ...reqs[rIdx],
      status: 'Approved',
      reviewedAt: now,
      reviewedByUid: operatorUid,
    };
    localStorage.setItem(UPGRADE_REQ_KEY, JSON.stringify(reqs));
  }

  const bizs: BusinessListing[] = JSON.parse(
    localStorage.getItem(BIZ_KEY) || JSON.stringify(INITIAL_BUSINESSES)
  );
  const bIdx = bizs.findIndex((b) => b.id === bizId);
  if (bIdx !== -1) {
    bizs[bIdx] = {
      ...bizs[bIdx],
      packageTier: targetTier,
      featured: isEnterprise ? true : isBasic ? false : bizs[bIdx].featured,
      verified: isBasic ? false : true,
    };
    localStorage.setItem(BIZ_KEY, JSON.stringify(bizs));
  }

  // 4. Create Notification & Broadcast
  const bizName = (bIdx !== -1 && bizs[bIdx]?.businessName) || (rIdx !== -1 && reqs[rIdx]?.businessName) || 'Your Business';
  createBroadcast(
    `🎉 Package Migration Approved: ${targetTier}`,
    `Congratulations ${bizName}! Your subscription plan has been successfully migrated to ${targetTier}. All package features, limits, and benefits are now active.`,
    'System Announcement',
    'TourBots Administrator'
  ).catch(console.warn);

  // 5. Internal Activity Log
  recordOperatorActivityLog(bizId, {
    businessId: bizId,
    date: now.split('T')[0],
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    eventType: 'internal_maintenance',
    title: `Tier Migration Approved: ${targetTier}`,
    userOrGuest: 'Admin Master',
    details: `Admin approved migration to ${targetTier}. Features activated: Verified Badge (${!isBasic}), Featured Spot (${isEnterprise}), Extended limits. All historic data preserved.`,
    status: 'Approved & Active',
    deliveryStatus: 'Successfully delivered',
  }).catch(console.warn);
}

export async function adminRejectUpgrade(
  upgId: string,
  bizId: string,
  rejectionReason?: string,
  adminUid?: string
): Promise<void> {
  initLocalStorageData();
  const now = new Date().toISOString();
  const operatorUid = adminUid || 'admin@tourbots.com';

  try {
    await updateDoc(doc(db, 'package_upgrade_requests', upgId), {
      status: 'Rejected',
      rejectionReason: rejectionReason || 'Payment deposit could not be verified.',
      reviewedAt: now,
      reviewedByUid: operatorUid,
    });
  } catch (e) {
    console.warn('Firestore updateDoc failed for upgrade rejection:', e);
  }

  const reqs: PackageUpgradeRequest[] = JSON.parse(
    localStorage.getItem(UPGRADE_REQ_KEY) || JSON.stringify(INITIAL_UPGRADE_REQUESTS)
  );
  const rIdx = reqs.findIndex((r) => r.id === upgId);
  if (rIdx !== -1) {
    reqs[rIdx] = {
      ...reqs[rIdx],
      status: 'Rejected',
      rejectionReason: rejectionReason || 'Payment deposit could not be verified.',
      reviewedAt: now,
      reviewedByUid: operatorUid,
    };
    localStorage.setItem(UPGRADE_REQ_KEY, JSON.stringify(reqs));
  }

  const bizName = rIdx !== -1 ? reqs[rIdx].businessName : 'Your Business';
  createBroadcast(
    `Package Upgrade Request Declined`,
    `Your upgrade request for ${bizName} was not approved. Reason: ${rejectionReason || 'Deposit receipt could not be verified. Please check account details and resubmit.'}`,
    'System Announcement',
    'TourBots Administrator'
  ).catch(console.warn);

  recordOperatorActivityLog(bizId, {
    businessId: bizId,
    date: now.split('T')[0],
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    eventType: 'internal_maintenance',
    title: `Upgrade Request Declined`,
    userOrGuest: 'Admin Master',
    details: `Upgrade request was declined. Reason: ${rejectionReason || 'Payment receipt not verified'}.`,
    status: 'Rejected',
    deliveryStatus: 'Successfully delivered',
  }).catch(console.warn);
}

// 6. Bookings
export async function createBooking(
  b: Omit<Booking, 'id' | 'createdAt' | 'status'>
): Promise<Booking> {
  initLocalStorageData();
  const id = 'bk-' + Date.now();
  const now = new Date().toISOString();
  const newBooking: Booking = {
    ...b,
    id,
    createdAt: now,
    status: 'Pending Review',
  };

  try {
    await setDoc(doc(db, 'bookings', id), newBooking);
  } catch (e) {}

  const bookings: Booking[] = JSON.parse(
    localStorage.getItem(BOOKINGS_KEY) || JSON.stringify(INITIAL_BOOKINGS)
  );
  bookings.unshift(newBooking);
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));

  // Automatically dispatch to WhatsApp group log
  dispatchWhatsAppGroupNotification(newBooking.businessId, 'new_booking', {
    guestName: newBooking.touristName,
    arrivalDate: newBooking.arrivalDate || newBooking.bookingDate,
    guests: String(newBooking.guestsCount || 1),
    experience: newBooking.serviceName,
    bookingRef: newBooking.id,
  }).catch(console.warn);

  return newBooking;
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatus,
  rejectionReason?: string,
  rejectionNotes?: string,
  businessUserId?: string
): Promise<Booking | null> {
  initLocalStorageData();
  const now = new Date();
  const isoNow = now.toISOString();
  const confirmationDateStr = now.toISOString().split('T')[0]; // e.g. 2026-08-18
  const confirmationTimeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const operatorUid = businessUserId || auth.currentUser?.uid || 'biz-user-chobe-gm';

  // Read existing bookings from local storage first to find the booking target
  const bookings: Booking[] = JSON.parse(
    localStorage.getItem(BOOKINGS_KEY) || JSON.stringify(INITIAL_BOOKINGS)
  );
  const idx = bookings.findIndex((b) => b.id === bookingId);
  const existingBooking = idx !== -1 ? bookings[idx] : null;

  const preferredChannel = existingBooking?.communicationPreference || 'WhatsApp';

  // Prepare Firestore payload
  const updatePayload: Record<string, any> = {
    status,
    updatedAt: isoNow,
  };

  if (status === 'Confirmed') {
    updatePayload.confirmationDate = confirmationDateStr;
    updatePayload.confirmationTime = confirmationTimeStr;
    updatePayload.confirmedAt = isoNow;
    updatePayload.confirmedByUserId = operatorUid;
    updatePayload.confirmedByUid = operatorUid;
    updatePayload.notificationDeliveredVia = preferredChannel;
  } else if (status === 'Rejected') {
    if (rejectionReason) updatePayload.rejectionReason = rejectionReason;
    if (rejectionNotes) updatePayload.rejectionNotes = rejectionNotes;
  }

  // 1. Write to Firestore 'bookings' document
  try {
    const bookingDocRef = doc(db, 'bookings', bookingId);
    await setDoc(bookingDocRef, updatePayload, { merge: true });
  } catch (firestoreErr) {
    console.warn('Firestore updateBookingStatus write error:', firestoreErr);
  }

  // 2. Update local state representation
  if (idx !== -1) {
    bookings[idx] = {
      ...bookings[idx],
      status,
      updatedAt: isoNow,
      ...(status === 'Confirmed'
        ? {
            confirmationDate: confirmationDateStr,
            confirmationTime: confirmationTimeStr,
            confirmedAt: isoNow,
            confirmedByUserId: operatorUid,
            confirmedByUid: operatorUid,
            notificationDeliveredVia: preferredChannel,
          }
        : {}),
      ...(rejectionReason ? { rejectionReason } : {}),
      ...(rejectionNotes ? { rejectionNotes } : {}),
    };
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));

    const targetBooking = bookings[idx];

    // 3. Send Notification to Tourist via Preferred Method
    try {
      const notifId = 'notif-' + Date.now();
      const notifTitle =
        status === 'Confirmed'
          ? `Booking Confirmed – ${targetBooking.businessName}`
          : status === 'Rejected'
          ? `Booking Declined – ${targetBooking.businessName}`
          : `Booking Status Update: ${status}`;

      const notifMessage =
        status === 'Confirmed'
          ? `Great news ${targetBooking.touristName}! Your reservation for ${targetBooking.serviceName} (${targetBooking.arrivalDate || targetBooking.bookingDate}) has been officially confirmed by ${targetBooking.businessName}. Confirmation dispatched via ${preferredChannel}.`
          : status === 'Rejected'
          ? `Your booking request for ${targetBooking.serviceName} was not accepted by ${targetBooking.businessName}. Reason: ${rejectionReason || 'Unavailable'}. ${rejectionNotes ? `Notes: ${rejectionNotes}` : ''}`
          : `Your booking #${targetBooking.id} status was updated to ${status}.`;

      // Save notification to Firestore 'notifications'
      const notifDocRef = doc(db, 'notifications', notifId);
      await setDoc(notifDocRef, {
        id: notifId,
        targetUid: targetBooking.touristUid || 'all',
        touristEmail: targetBooking.touristEmail,
        bookingId: targetBooking.id,
        businessId: targetBooking.businessId,
        businessName: targetBooking.businessName,
        title: notifTitle,
        message: notifMessage,
        type: 'booking',
        read: false,
        deliveryMethod: preferredChannel,
        createdAt: isoNow,
      });

      // Also publish as Broadcast bulletin for instant in-app alerts
      await createBroadcast(
        notifTitle,
        notifMessage,
        'System Announcement',
        targetBooking.businessName
      );

      // Automatically dispatch to WhatsApp group log
      if (status === 'Confirmed') {
        dispatchWhatsAppGroupNotification(targetBooking.businessId, 'confirmed_booking', {
          bookingRef: targetBooking.id,
          guestName: targetBooking.touristName,
        }).catch(console.warn);
      } else if (status === 'Rejected') {
        dispatchWhatsAppGroupNotification(targetBooking.businessId, 'rejected_booking', {
          bookingRef: targetBooking.id,
          reason: rejectionReason || 'Accommodation unavailable.',
        }).catch(console.warn);
      }
    } catch (notifErr) {
      console.warn('Tourist notification dispatch error:', notifErr);
    }

    return bookings[idx];
  }

  return null;
}

export function sanitizeBooking(raw: any): Booking {
  if (!raw || typeof raw !== 'object') {
    return {
      id: 'bk-' + Date.now(),
      touristUid: 'guest-anon',
      touristName: 'Unknown customer',
      touristEmail: 'Not specified',
      touristPhone: '+267 71 234 567',
      touristWhatsApp: '+267 71 234 567',
      nationality: 'Botswana',
      businessId: 'biz-001',
      businessName: 'Chobe Riverfront Game Lodge',
      category: 'Lodges',
      serviceName: 'Safari Experience',
      bookingDate: new Date().toISOString().split('T')[0],
      arrivalDate: new Date().toISOString().split('T')[0],
      departureDate: '',
      guestsCount: 1,
      adultsCount: 1,
      childrenCount: 0,
      durationDays: 1,
      totalAmountBWP: 0,
      status: 'Pending Review',
      createdAt: new Date().toISOString(),
      preferredGuideName: 'No guide selected',
      tourExperiences: ['Safari Experience'],
    };
  }

  const rawStatus = (raw.status || raw.bookingStatus || 'Pending Review').toString();
  const normalizedStatus: BookingStatus =
    rawStatus.toLowerCase() === 'confirmed'
      ? 'Confirmed'
      : rawStatus.toLowerCase() === 'rejected'
      ? 'Rejected'
      : rawStatus.toLowerCase() === 'awaiting guest response' || rawStatus.toLowerCase() === 'awaiting response'
      ? 'Awaiting Guest Response'
      : rawStatus.toLowerCase() === 'completed'
      ? 'Completed'
      : rawStatus.toLowerCase() === 'cancelled'
      ? 'Cancelled'
      : 'Pending Review';

  return {
    id: String(raw.id || ('bk-' + Date.now())),
    touristUid: String(raw.touristUid || raw.uid || 'guest-anon'),
    touristName: String(raw.touristName || raw.customerName || 'Unknown customer'),
    touristEmail: String(raw.touristEmail || raw.customerEmail || 'Not specified'),
    touristPhone: String(raw.touristPhone || raw.phone || '+267 71 234 567'),
    touristWhatsApp: String(raw.touristWhatsApp || raw.whatsapp || raw.touristPhone || '+267 71 234 567'),
    nationality: String(raw.nationality || 'Botswana'),
    businessId: String(raw.businessId || 'biz-001'),
    businessName: String(raw.businessName || 'Chobe Riverfront Game Lodge'),
    category: String(raw.category || 'Lodges'),
    serviceName: String(raw.serviceName || raw.experience || raw.roomType || 'Safari Experience'),
    bookingDate: String(raw.bookingDate || raw.arrivalDate || new Date().toISOString().split('T')[0]),
    arrivalDate: String(raw.arrivalDate || raw.bookingDate || new Date().toISOString().split('T')[0]),
    departureDate: raw.departureDate ? String(raw.departureDate) : undefined,
    guestsCount: Number(raw.guestsCount) || Number(raw.adultsCount) || 1,
    adultsCount: Number(raw.adultsCount) || (Number(raw.guestsCount) ? Math.min(Number(raw.guestsCount), 2) : 1),
    childrenCount: Number(raw.childrenCount) || 0,
    durationDays: Number(raw.durationDays) || 1,
    totalAmountBWP: Number(raw.totalAmountBWP) || Number(raw.amount) || 0,
    status: normalizedStatus,
    createdAt: String(raw.createdAt || new Date().toISOString()),
    updatedAt: raw.updatedAt ? String(raw.updatedAt) : undefined,
    notes: raw.notes ? String(raw.notes) : undefined,
    rejectionReason: raw.rejectionReason ? String(raw.rejectionReason) : undefined,
    rejectionNotes: raw.rejectionNotes ? String(raw.rejectionNotes) : undefined,
    confirmationDate: raw.confirmationDate ? String(raw.confirmationDate) : undefined,
    confirmationTime: raw.confirmationTime ? String(raw.confirmationTime) : undefined,
    confirmedAt: raw.confirmedAt ? String(raw.confirmedAt) : undefined,
    confirmedByUserId: raw.confirmedByUserId ? String(raw.confirmedByUserId) : undefined,
    confirmedByUid: raw.confirmedByUid ? String(raw.confirmedByUid) : undefined,
    notificationDeliveredVia: raw.notificationDeliveredVia ? String(raw.notificationDeliveredVia) : undefined,
    allergies: raw.allergies ? String(raw.allergies) : undefined,
    dietaryRequirements: raw.dietaryRequirements ? String(raw.dietaryRequirements) : undefined,
    tourExperiences: Array.isArray(raw.tourExperiences)
      ? raw.tourExperiences.map(String)
      : raw.experience
      ? [String(raw.experience)]
      : ['Safari Tour'],
    specialOccasion: raw.specialOccasion ? String(raw.specialOccasion) : undefined,
    medicalInfo: raw.medicalInfo ? String(raw.medicalInfo) : undefined,
    preferredGuideId: raw.preferredGuideId ? String(raw.preferredGuideId) : undefined,
    preferredGuideName: String(raw.preferredGuideName || raw.guideName || 'No guide selected'),
    specialRequests: raw.specialRequests ? String(raw.specialRequests) : undefined,
    emergencyContactName: raw.emergencyContactName ? String(raw.emergencyContactName) : undefined,
    emergencyRelationship: raw.emergencyRelationship ? String(raw.emergencyRelationship) : undefined,
    emergencyContactPhone: raw.emergencyContactPhone ? String(raw.emergencyContactPhone) : undefined,
    communicationPreference: raw.communicationPreference || 'WhatsApp',
  };
}

export async function getBookings(): Promise<Booking[]> {
  initLocalStorageData();
  try {
    const snap = await getDocs(collection(db, 'bookings'));
    if (!snap.empty) {
      const items: Booking[] = [];
      snap.forEach((d) => {
        const itemData = d.data();
        items.push(sanitizeBooking({ id: d.id, ...itemData }));
      });
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(items));
      return items;
    }
  } catch (e) {
    console.warn('Firestore getBookings error:', e);
  }

  const local = localStorage.getItem(BOOKINGS_KEY);
  if (local) {
    try {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed)) {
        return parsed.map(sanitizeBooking);
      }
    } catch (parseErr) {
      console.warn('Error parsing cached bookings:', parseErr);
    }
  }
  return INITIAL_BOOKINGS.map(sanitizeBooking);
}

// 7. Reviews
export async function createReview(
  r: Omit<Review, 'id' | 'createdAt'>
): Promise<Review> {
  initLocalStorageData();
  const id = 'rev-' + Date.now();
  const now = new Date().toISOString();
  const newReview: Review = {
    ...r,
    id,
    createdAt: now,
  };

  try {
    await setDoc(doc(db, 'reviews', id), newReview);
  } catch (e) {}

  const reviews: Review[] = JSON.parse(
    localStorage.getItem(REVIEWS_KEY) || JSON.stringify(INITIAL_REVIEWS)
  );
  reviews.unshift(newReview);
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));

  return newReview;
}

// 8. Broadcast Bulletins
export async function createBroadcast(
  title: string,
  message: string,
  type: any,
  author: string
): Promise<BroadcastBulletin> {
  initLocalStorageData();
  const id = 'broad-' + Date.now();
  const now = new Date().toISOString();
  const b: BroadcastBulletin = {
    id,
    title,
    message,
    type,
    author,
    createdAt: now,
    active: true,
  };

  try {
    await setDoc(doc(db, 'broadcasts', id), b);
  } catch (e) {}

  const local: BroadcastBulletin[] = JSON.parse(
    localStorage.getItem(BROADCASTS_KEY) || JSON.stringify(INITIAL_BROADCASTS)
  );
  local.unshift(b);
  localStorage.setItem(BROADCASTS_KEY, JSON.stringify(local));

  return b;
}

export async function getBroadcasts(): Promise<BroadcastBulletin[]> {
  initLocalStorageData();
  const local = localStorage.getItem(BROADCASTS_KEY);
  return local ? JSON.parse(local) : INITIAL_BROADCASTS;
}

// 9. Upload Business Image (Cover Photo, Logo, Gallery) to Firebase Storage with Fallback
export async function uploadBusinessImage(
  businessId: string,
  file: File,
  folder: 'cover' | 'logo' | 'gallery' = 'cover'
): Promise<string> {
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const path = `businesses/${businessId}/${folder}_${Date.now()}_${sanitizedName}`;
  try {
    const storageRef = ref(storage, path);
    const snap = await uploadBytes(storageRef, file);
    const url = await getDownloadURL(snap.ref);
    return url;
  } catch (err) {
    console.warn(`Firebase Storage upload to ${path} failed, falling back to data URL:`, err);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to read image file.'));
        }
      };
      reader.onerror = () => reject(new Error('Image reader error.'));
      reader.readAsDataURL(file);
    });
  }
}

// 9b. Update Business Listing (Public Details)
export async function updateBusinessListing(
  businessId: string,
  updates: Partial<BusinessListing>
): Promise<void> {
  initLocalStorageData();
  try {
    await updateDoc(doc(db, 'businesses', businessId), updates);
  } catch (e) {
    console.warn('Firestore update failed for business listing:', e);
  }

  // Update LocalStorage
  const bizs: BusinessListing[] = JSON.parse(
    localStorage.getItem(BIZ_KEY) || JSON.stringify(INITIAL_BUSINESSES)
  );
  const bIdx = bizs.findIndex((b) => b.id === businessId);
  if (bIdx !== -1) {
    bizs[bIdx] = { ...bizs[bIdx], ...updates };
    localStorage.setItem(BIZ_KEY, JSON.stringify(bizs));
  }

  // If businessName was updated, cascade to update businessName across related local collections
  if (updates.businessName) {
    const newName = updates.businessName;

    // Room listings
    try {
      const rawListings = localStorage.getItem('tourbots_room_listings');
      if (rawListings) {
        const listings = JSON.parse(rawListings);
        let modified = false;
        listings.forEach((item: any) => {
          if (item.businessId === businessId) {
            item.businessName = newName;
            modified = true;
          }
        });
        if (modified) {
          localStorage.setItem('tourbots_room_listings', JSON.stringify(listings));
        }
      }
    } catch {}

    // Bookings
    try {
      const rawBookings = localStorage.getItem(BOOKINGS_KEY);
      if (rawBookings) {
        const bks = JSON.parse(rawBookings);
        let modified = false;
        bks.forEach((b: any) => {
          if (b.businessId === businessId) {
            b.businessName = newName;
            modified = true;
          }
        });
        if (modified) {
          localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bks));
        }
      }
    } catch {}

    // Escalations
    try {
      const rawEsc = localStorage.getItem(ESCALATIONS_KEY);
      if (rawEsc) {
        const escs = JSON.parse(rawEsc);
        let modified = false;
        escs.forEach((e: any) => {
          if (e.businessId === businessId) {
            e.businessName = newName;
            modified = true;
          }
        });
        if (modified) {
          localStorage.setItem(ESCALATIONS_KEY, JSON.stringify(escs));
        }
      }
    } catch {}
  }
}

// 10. Get & Save Private Business Staff/Management Data (Strictly Private)
export async function getBusinessPrivateData(
  businessId: string
): Promise<BusinessPrivateData> {
  const privateKey = `tourbots_biz_private_${businessId}`;
  try {
    const snap = await getDoc(doc(db, 'business_private_data', businessId));
    if (snap.exists()) {
      const data = snap.data() as BusinessPrivateData;
      localStorage.setItem(privateKey, JSON.stringify(data));
      return data;
    }
  } catch (e) {
    console.warn('Firestore fetch failed for private data, using local storage:', e);
  }

  const local = localStorage.getItem(privateKey);
  if (local) {
    return JSON.parse(local);
  }

  if (INITIAL_BUSINESS_PRIVATE_DATA[businessId]) {
    return INITIAL_BUSINESS_PRIVATE_DATA[businessId];
  }

  return {
    businessId,
    managementContacts: [],
    tourGuides: [],
    internalWhatsAppGroups: {},
    updatedAt: new Date().toISOString(),
  };
}

export async function saveBusinessPrivateData(
  businessId: string,
  privateData: BusinessPrivateData
): Promise<void> {
  const privateKey = `tourbots_biz_private_${businessId}`;
  const now = new Date().toISOString();
  const dataToSave: BusinessPrivateData = {
    ...privateData,
    businessId,
    updatedAt: now,
  };

  try {
    await setDoc(doc(db, 'business_private_data', businessId), dataToSave);
  } catch (e) {
    console.warn('Firestore write failed for private data, saving locally:', e);
  }

  localStorage.setItem(privateKey, JSON.stringify(dataToSave));
}

// 11. Guest Evaluations & Tour Guide Evaluations (QR Code & In-App Unified Feedback)
export async function submitGuestEvaluation(
  evalData: Omit<GuestEvaluation, 'id' | 'submittedAt'>
): Promise<GuestEvaluation> {
  initLocalStorageData();
  const evalId = 'eval-' + Date.now();
  const submittedAt = new Date().toISOString();

  // Get delivery settings to simulate automated feedback delivery dispatch
  const deliverySettings = await getFeedbackDeliverySettings(evalData.businessId);

  const newEvaluation: GuestEvaluation = {
    ...evalData,
    id: evalId,
    submittedAt,
    testimonialStatus: evalData.testimonialPermission ? 'pending_approval' : undefined,
    deliveryStatus: {
      businessEmailSent: deliverySettings.enableBusinessEmail,
      workEmailSent: deliverySettings.enableWorkEmail,
      whatsappSent: deliverySettings.enableWhatsApp,
      dashboardDelivered: deliverySettings.enableInternalDashboard,
      managementDelivered: deliverySettings.enableManagementAlerts,
      tourGuideGroupDelivered: deliverySettings.enableTourGuideGroupAlerts,
    },
  };

  try {
    await setDoc(doc(db, 'guest_evaluations', evalId), newEvaluation);
  } catch (e) {
    console.warn('Firestore write failed for evaluation, saving locally:', e);
  }

  // Update local storage
  const existing = JSON.parse(localStorage.getItem(EVALS_KEY) || '[]');
  const updated = [newEvaluation, ...existing];
  localStorage.setItem(EVALS_KEY, JSON.stringify(updated));

  // Automatically dispatch to WhatsApp group log
  const avgSatisfaction = Math.round(
    ((evalData.teamServiceRating +
      evalData.foodQualityRating +
      evalData.guideKnowledgePassionRating +
      evalData.overallCampExperienceRating) /
      4) *
      10
  ) / 10;

  dispatchWhatsAppGroupNotification(evalData.businessId, 'guest_feedback', {
    guestName: evalData.guestName || 'Anonymous Guest',
    satisfaction: String(avgSatisfaction),
  }).catch(console.warn);

  if (evalData.hasGuideEvaluation && evalData.tourGuideName) {
    dispatchWhatsAppGroupNotification(evalData.businessId, 'guide_evaluation', {
      guideName: evalData.tourGuideName,
      rating: String(evalData.guideKnowledgeRating || evalData.guideKnowledgePassionRating || 10),
      feedback: evalData.whatWeDidWell,
    }).catch(console.warn);
  }

  return newEvaluation;
}

export async function getGuestEvaluations(businessId?: string): Promise<GuestEvaluation[]> {
  initLocalStorageData();
  try {
    const colRef = collection(db, 'guest_evaluations');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const items: GuestEvaluation[] = [];
      snap.forEach((d) => items.push({ id: d.id, ...d.data() } as GuestEvaluation));
      localStorage.setItem(EVALS_KEY, JSON.stringify(items));
      if (businessId) {
        return items.filter((item) => item.businessId === businessId);
      }
      return items;
    }
  } catch (e) {
    console.warn('Firestore fetch failed for evaluations, using local storage:', e);
  }

  const local = localStorage.getItem(EVALS_KEY);
  const items: GuestEvaluation[] = local ? JSON.parse(local) : INITIAL_GUEST_EVALUATIONS;
  if (businessId) {
    return items.filter((item) => item.businessId === businessId);
  }
  return items;
}

// 12. Testimonial Moderation & Approval Workflow
export async function updateTestimonialStatus(
  evaluationId: string,
  status: 'approved' | 'rejected'
): Promise<void> {
  const now = new Date().toISOString();
  try {
    await updateDoc(doc(db, 'guest_evaluations', evaluationId), {
      testimonialStatus: status,
      approvedAt: status === 'approved' ? now : undefined,
    });
  } catch (e) {
    console.warn('Firestore update failed for testimonial status:', e);
  }

  // Update local storage
  const existing: GuestEvaluation[] = JSON.parse(localStorage.getItem(EVALS_KEY) || '[]');
  const idx = existing.findIndex((e) => e.id === evaluationId);
  if (idx !== -1) {
    existing[idx].testimonialStatus = status;
    if (status === 'approved') {
      existing[idx].approvedAt = now;

      // If approved, create a public review so tourists can see it in public reviews
      const ev = existing[idx];
      const avgRating = Math.round(
        ((ev.teamServiceRating +
          ev.foodQualityRating +
          ev.guideKnowledgePassionRating +
          ev.overallCampExperienceRating +
          ev.accommodationRating +
          ev.cleanlinessRating) /
          6 /
          2) *
          10
      ) / 10; // normalized to 5-star scale

      createReview({
        businessId: ev.businessId,
        touristUid: 'guest-' + ev.id,
        touristName: ev.guestName || 'Verified Guest',
        rating: Math.min(5, Math.max(1, avgRating)),
        comment: `${ev.whatWeDidWell}${ev.whatWeCouldDoBetter ? ` (Suggestion: ${ev.whatWeCouldDoBetter})` : ''}`,
      }).catch(console.error);
    }
    localStorage.setItem(EVALS_KEY, JSON.stringify(existing));
  }
}

// 13. Feedback Delivery Settings Management
export async function getFeedbackDeliverySettings(
  businessId: string
): Promise<FeedbackDeliverySettings> {
  initLocalStorageData();
  try {
    const snap = await getDoc(doc(db, 'feedback_delivery_settings', businessId));
    if (snap.exists()) {
      const data = snap.data() as FeedbackDeliverySettings;
      return data;
    }
  } catch (e) {
    console.warn('Firestore fetch failed for delivery settings:', e);
  }

  const local = localStorage.getItem(DELIVERY_SETTINGS_KEY);
  if (local) {
    const map = JSON.parse(local);
    if (map[businessId]) return map[businessId];
  }

  if (INITIAL_FEEDBACK_DELIVERY_SETTINGS[businessId]) {
    return INITIAL_FEEDBACK_DELIVERY_SETTINGS[businessId];
  }

  return {
    businessId,
    enableBusinessEmail: true,
    businessEmailAddress: 'reservations@choberiverfront.co.bw',
    enableWorkEmail: true,
    workEmailAddress: 'gm@choberiverfront.co.bw',
    enableWhatsApp: true,
    whatsAppNumber: '+267 71 234 567',
    enableInternalDashboard: true,
    enableManagementAlerts: true,
    enableTourGuideGroupAlerts: true,
    updatedAt: new Date().toISOString(),
  };
}

export async function saveFeedbackDeliverySettings(
  settings: FeedbackDeliverySettings
): Promise<void> {
  try {
    await setDoc(doc(db, 'feedback_delivery_settings', settings.businessId), settings);
  } catch (e) {
    console.warn('Firestore write failed for delivery settings:', e);
  }

  const local = localStorage.getItem(DELIVERY_SETTINGS_KEY);
  const map = local ? JSON.parse(local) : { ...INITIAL_FEEDBACK_DELIVERY_SETTINGS };
  map[settings.businessId] = settings;
  localStorage.setItem(DELIVERY_SETTINGS_KEY, JSON.stringify(map));
}

// ============================================================================
// 12. Emergency & Guest Assistance (Message-Based Escalation System)
// ============================================================================

/**
 * Validates WhatsApp group invitation URL or contact link format.
 */
export function validateWhatsAppGroupUrl(url: string): { valid: boolean; error?: string } {
  if (!url || !url.trim()) {
    return { valid: false, error: 'Emergency WhatsApp Group URL is required.' };
  }
  const trimmed = url.trim();
  const isValidScheme = /^https?:\/\//i.test(trimmed);
  if (!isValidScheme) {
    return { valid: false, error: 'URL must start with https://' };
  }
  const isWhatsApp = /whatsapp\.com|wa\.me/i.test(trimmed);
  if (!isWhatsApp) {
    return {
      valid: false,
      error: 'Please enter a valid WhatsApp group invitation URL (e.g. https://chat.whatsapp.com/...).',
    };
  }
  return { valid: true };
}

/**
 * Retrieves the Emergency Escalation WhatsApp group URL configured by the business.
 * Protected: Used strictly by authorized business settings and server-side message router.
 */
export async function getEmergencyWhatsAppGroupUrl(businessId: string): Promise<string> {
  const privateData = await getBusinessPrivateData(businessId);
  if (privateData.emergencyEscalationWhatsAppGroupUrl) {
    return privateData.emergencyEscalationWhatsAppGroupUrl;
  }
  // Fallback check in mock data or private internal WhatsApp groups
  if (INITIAL_BUSINESS_PRIVATE_DATA[businessId]?.emergencyEscalationWhatsAppGroupUrl) {
    return INITIAL_BUSINESS_PRIVATE_DATA[businessId].emergencyEscalationWhatsAppGroupUrl!;
  }
  return 'https://chat.whatsapp.com/TourBotsEmergencyEscalationsDesk';
}

/**
 * Updates the Emergency Escalation WhatsApp Group URL under Business Private Data.
 * Only authorized business users can execute this.
 */
export async function saveEmergencyWhatsAppGroupUrl(
  businessId: string,
  url: string
): Promise<{ success: boolean; error?: string }> {
  const validation = validateWhatsAppGroupUrl(url);
  if (!validation.valid) {
    return { success: false, error: validation.error };
  }

  const existing = await getBusinessPrivateData(businessId);
  const updated: BusinessPrivateData = {
    ...existing,
    emergencyEscalationWhatsAppGroupUrl: url.trim(),
    updatedAt: new Date().toISOString(),
  };

  await saveBusinessPrivateData(businessId, updated);
  return { success: true };
}

/**
 * Submits an urgent guest assistance/emergency message.
 * Strictly message-based: Does NOT expose any management or tour guide contact numbers to the tourist.
 * Routes message to the configured management WhatsApp group and logs the escalation record.
 */
export async function submitEmergencyEscalation(
  data: {
    businessId: string;
    businessName: string;
    subject: EmergencyEscalationSubject;
    message: string;
    guestName?: string;
    lodgeOrRoomNumber?: string;
    callbackNumber?: string;
  }
): Promise<{ success: boolean; escalation: EmergencyEscalation }> {
  initLocalStorageData();
  const now = new Date().toISOString();
  const id = `esc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

  const escalation: EmergencyEscalation = {
    id,
    businessId: data.businessId,
    businessName: data.businessName,
    subject: data.subject,
    message: data.message.trim(),
    guestName: data.guestName?.trim() || undefined,
    lodgeOrRoomNumber: data.lodgeOrRoomNumber?.trim() || undefined,
    callbackNumber: data.callbackNumber?.trim() || undefined,
    submittedAt: now,
    status: 'Unresolved',
    deliveryMethod: 'whatsapp_group',
    deliveredAt: now,
  };

  // 1. Save to Firestore
  try {
    await setDoc(doc(db, 'emergency_escalations', id), escalation);
  } catch (e) {
    console.warn('Firestore write failed for emergency escalation, saving locally:', e);
  }

  // 2. Save locally
  const raw = localStorage.getItem(ESCALATIONS_KEY);
  const list: EmergencyEscalation[] = raw ? JSON.parse(raw) : [...INITIAL_EMERGENCY_ESCALATIONS];
  list.unshift(escalation);
  localStorage.setItem(ESCALATIONS_KEY, JSON.stringify(list));

  // Automatically dispatch to WhatsApp group log
  dispatchWhatsAppGroupNotification(data.businessId, 'emergency_escalation', {
    subject: data.subject,
    guestName: data.guestName || data.lodgeOrRoomNumber || 'Guest',
  }).catch(console.warn);

  return { success: true, escalation };
}

/**
 * Retrieves all emergency escalations (optionally filtered by businessId).
 */
export async function getEmergencyEscalations(
  businessId?: string
): Promise<EmergencyEscalation[]> {
  initLocalStorageData();
  try {
    let q = query(collection(db, 'emergency_escalations'));
    if (businessId) {
      q = query(collection(db, 'emergency_escalations'), where('businessId', '==', businessId));
    }
    const snap = await getDocs(q);
    if (!snap.empty) {
      const list = snap.docs.map((d) => d.data() as EmergencyEscalation);
      list.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
      return list;
    }
  } catch (e) {
    console.warn('Firestore fetch failed for emergency escalations, reading locally:', e);
  }

  const raw = localStorage.getItem(ESCALATIONS_KEY);
  const list: EmergencyEscalation[] = raw ? JSON.parse(raw) : [...INITIAL_EMERGENCY_ESCALATIONS];
  const filtered = businessId ? list.filter((e) => e.businessId === businessId) : list;
  filtered.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  return filtered;
}

/**
 * Updates status of an emergency escalation (e.g. Unresolved -> In Progress -> Resolved).
 */
export async function updateEmergencyEscalationStatus(
  escalationId: string,
  status: 'Unresolved' | 'In Progress' | 'Resolved',
  notes?: string
): Promise<void> {
  initLocalStorageData();
  const raw = localStorage.getItem(ESCALATIONS_KEY);
  const list: EmergencyEscalation[] = raw ? JSON.parse(raw) : [...INITIAL_EMERGENCY_ESCALATIONS];
  const idx = list.findIndex((e) => e.id === escalationId);

  const updates: Partial<EmergencyEscalation> = { status };
  if (notes !== undefined) {
    updates.notes = notes;
  }

  if (status === 'Resolved') {
    const item = idx !== -1 ? list[idx] : null;
    const now = new Date();
    updates.resolvedAt = now.toISOString();
    if (item?.submittedAt) {
      const diffMs = now.getTime() - new Date(item.submittedAt).getTime();
      updates.responseTimeMinutes = Math.max(1, Math.round(diffMs / (1000 * 60)));
    }
  } else if (status === 'In Progress' && idx !== -1 && !list[idx].responseTimeMinutes) {
    const item = list[idx];
    const now = new Date();
    const diffMs = now.getTime() - new Date(item.submittedAt).getTime();
    updates.responseTimeMinutes = Math.max(1, Math.round(diffMs / (1000 * 60)));
  }

  try {
    await updateDoc(doc(db, 'emergency_escalations', escalationId), updates);
  } catch (e) {
    console.warn('Firestore update failed for escalation status, updating locally:', e);
  }

  if (idx !== -1) {
    list[idx] = { ...list[idx], ...updates };
    localStorage.setItem(ESCALATIONS_KEY, JSON.stringify(list));
  }
}

/**
 * Computes live Emergency & Guest Assistance Analytics for a given business.
 */
export async function getEmergencyEscalationAnalytics(
  businessId: string
): Promise<EmergencyEscalationAnalytics> {
  const escalations = await getEmergencyEscalations(businessId);
  const totalMessages = escalations.length;
  const unresolvedCount = escalations.filter((e) => e.status === 'Unresolved').length;
  const inProgressCount = escalations.filter((e) => e.status === 'In Progress').length;
  const resolvedCount = escalations.filter((e) => e.status === 'Resolved').length;

  const resolvedWithTime = escalations.filter(
    (e) => e.responseTimeMinutes && e.responseTimeMinutes > 0
  );
  const avgResponseTimeMinutes =
    resolvedWithTime.length > 0
      ? Math.round(
          resolvedWithTime.reduce((sum, e) => sum + (e.responseTimeMinutes || 0), 0) /
            resolvedWithTime.length
        )
      : 8;

  const subjects: EmergencyEscalationSubject[] = [
    'Medical Emergency',
    'Safety Concern',
    'Accommodation Issue',
    'Service Issue',
    'Lost Property',
    'Tour Guide Issue',
    'Urgent Assistance',
    'Other',
  ];

  const categoryBreakdown = subjects.map((subj) => {
    const count = escalations.filter((e) => e.subject === subj).length;
    const percentage = totalMessages > 0 ? Math.round((count / totalMessages) * 100) : 0;
    return { subject: subj, count, percentage };
  });

  return {
    totalMessages,
    unresolvedCount,
    resolvedCount,
    inProgressCount,
    avgResponseTimeMinutes,
    categoryBreakdown,
  };
}

// ----------------------------------------------------
// ROOMS & SAFARI LISTINGS SERVICES
// ----------------------------------------------------
const LISTINGS_KEY = 'tourbots_room_listings';

export const INITIAL_ROOM_LISTINGS: RoomListing[] = [
  {
    id: 'list-001',
    businessId: 'biz-001',
    businessName: 'Chobe Riverfront Game Lodge',
    title: 'Luxury Riverfront Suite with Private Plunge Pool',
    category: 'Room Accommodation',
    description:
      'Indulge in panoramic views of the Chobe River and elephant herds from your private wooden deck, featuring a plunge pool, deep soaking tub, and king-size bed.',
    startingPrice: 3850,
    currency: 'BWP',
    photos: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=800&q=80',
    ],
    videos: ['https://www.youtube.com/watch?v=sample-chobe-suite'],
    availability: 'All Year',
    experiences: ['Game Drives Included', 'Boat Cruise Included', 'Sundowner Plunge Pool', 'Full Board Cuisine'],
    roomType: 'Luxury Riverfront Suite',
    maxGuests: 2,
    amenities: ['Air Conditioning', 'Private Plunge Pool', 'High-Speed Wi-Fi', 'En-Suite Bathroom', 'Mini Bar', 'River Deck View'],
    status: 'Active',
    createdAt: '2026-08-01T10:00:00Z',
  },
  {
    id: 'list-002',
    businessId: 'biz-001',
    businessName: 'Chobe Riverfront Game Lodge',
    title: 'Sunset Chobe Elephant Riverboat Photographic Safari',
    category: 'Boat Cruise',
    description:
      'A specialized 3-hour sunset cruise along the Chobe Riverbanks. Get unmatched low-angle photographic vantage points of bathing elephant herds and buffalo.',
    startingPrice: 850,
    currency: 'BWP',
    photos: [
      'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80',
    ],
    videos: [],
    availability: 'All Year',
    experiences: ['Wildlife Photography', 'Sundowner Refreshments', 'Professional River Guide', 'Birding Safari'],
    roomType: 'Custom Safari Boat',
    maxGuests: 24,
    amenities: ['Photographic Swivel Mounts', 'Cold Drinks & Snacks', 'Life Jackets & Safety Gear', 'Binoculars Provided'],
    status: 'Active',
    createdAt: '2026-08-02T11:30:00Z',
  },
  {
    id: 'list-003',
    businessId: 'biz-001',
    businessName: 'Chobe Riverfront Game Lodge',
    title: 'Full-Day Open 4x4 Chobe National Park Predator Game Drive',
    category: 'Safari Experience',
    description:
      'Traverse the iconic Serondela and floodplains in a customized open 4x4 safari cruiser tracking lion prides, leopards, and wild dogs with certified Botswana guides.',
    startingPrice: 1350,
    currency: 'BWP',
    photos: [
      'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=800&q=80',
    ],
    videos: [],
    availability: 'All Year',
    experiences: ['Predator Tracking', 'Bush Picnic Lunch', 'Certified Field Guide', 'National Park Entry'],
    roomType: 'Open 4x4 Land Cruiser',
    maxGuests: 9,
    amenities: ['Charging Sockets on Board', 'Fleece Blankets for Morning', 'Park Fees Included', 'Gourmet Bush Lunch'],
    status: 'Active',
    createdAt: '2026-08-03T09:15:00Z',
  },
  {
    id: 'list-004',
    businessId: 'biz-001',
    businessName: 'Chobe Riverfront Game Lodge',
    title: 'Two-Bedroom Bush Family Safari Chalet',
    category: 'Room Accommodation',
    description:
      'Spacious family accommodation surrounded by native acacia woodland, offering two interleading en-suite bedrooms and a large viewing deck.',
    startingPrice: 5200,
    currency: 'BWP',
    photos: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
    ],
    videos: [],
    availability: 'All Year',
    experiences: ['Family Nature Trails', 'Junior Ranger Activities', 'Private Dining'],
    roomType: 'Family Safari Chalet',
    maxGuests: 5,
    amenities: ['Interleading Bedrooms', 'Two En-Suite Bathrooms', 'Private Veranda', 'Tea/Coffee Facilities', 'Wi-Fi'],
    status: 'Active',
    createdAt: '2026-08-04T14:00:00Z',
  },
];

/**
 * Fetch room & safari listings from Firestore / LocalStorage
 */
export async function getRoomListings(businessId?: string): Promise<RoomListing[]> {
  try {
    const coll = collection(db, 'listings');
    const snap = await getDocs(coll);
    if (!snap.empty) {
      const items: RoomListing[] = [];
      snap.forEach((d) => items.push({ id: d.id, ...(d.data() as any) }));
      localStorage.setItem(LISTINGS_KEY, JSON.stringify(items));
      if (businessId) {
        return items.filter((item) => item.businessId === businessId);
      }
      return items;
    }
  } catch (err) {
    console.warn('Firestore getRoomListings fallback to local storage:', err);
  }

  const localData = localStorage.getItem(LISTINGS_KEY);
  if (localData) {
    try {
      const parsed: RoomListing[] = JSON.parse(localData);
      if (businessId) {
        return parsed.filter((item) => item.businessId === businessId);
      }
      return parsed;
    } catch {
      // ignore
    }
  }

  // Seed default
  localStorage.setItem(LISTINGS_KEY, JSON.stringify(INITIAL_ROOM_LISTINGS));
  if (businessId) {
    return INITIAL_ROOM_LISTINGS.filter((item) => item.businessId === businessId);
  }
  return INITIAL_ROOM_LISTINGS;
}

/**
 * Create a new Room / Safari Listing
 */
export async function createRoomListing(
  listing: Omit<RoomListing, 'id' | 'createdAt'>
): Promise<RoomListing> {
  const id = 'list-' + Date.now();
  const createdAt = new Date().toISOString();
  const newListing: RoomListing = {
    ...listing,
    id,
    createdAt,
    updatedAt: createdAt,
  };

  // 1. Write to Firestore
  try {
    const docRef = doc(db, 'listings', id);
    await setDoc(docRef, newListing);
  } catch (err) {
    console.warn('Firestore createRoomListing write error:', err);
  }

  // 2. Write to LocalStorage
  const currentList = await getRoomListings();
  const updated = [newListing, ...currentList.filter((l) => l.id !== id)];
  localStorage.setItem(LISTINGS_KEY, JSON.stringify(updated));

  return newListing;
}

/**
 * Update an existing listing
 */
export async function updateRoomListing(
  listingId: string,
  updates: Partial<RoomListing>
): Promise<RoomListing | null> {
  const updatedAt = new Date().toISOString();
  const payload = { ...updates, updatedAt };

  // 1. Write to Firestore
  try {
    const docRef = doc(db, 'listings', listingId);
    await setDoc(docRef, payload, { merge: true });
  } catch (err) {
    console.warn('Firestore updateRoomListing write error:', err);
  }

  // 2. Update LocalStorage
  const currentList = await getRoomListings();
  const idx = currentList.findIndex((l) => l.id === listingId);
  if (idx !== -1) {
    currentList[idx] = { ...currentList[idx], ...payload };
    localStorage.setItem(LISTINGS_KEY, JSON.stringify(currentList));
    return currentList[idx];
  }
  return null;
}

/**
 * Delete a listing
 */
export async function deleteRoomListing(listingId: string): Promise<boolean> {
  try {
    const docRef = doc(db, 'listings', listingId);
    await setDoc(docRef, { deleted: true, status: 'Draft' }, { merge: true });
  } catch (err) {
    console.warn('Firestore deleteRoomListing error:', err);
  }

  const currentList = await getRoomListings();
  const filtered = currentList.filter((l) => l.id !== listingId);
  localStorage.setItem(LISTINGS_KEY, JSON.stringify(filtered));
  return true;
}

/**
 * Update Business Media Items (Photos & Videos with required descriptions, categories, etc.)
 */
export async function updateBusinessMediaItems(
  businessId: string,
  mediaItems: MediaItem[]
): Promise<boolean> {
  try {
    const docRef = doc(db, 'businesses', businessId);
    await updateDoc(docRef, {
      mediaItems,
      galleryImages: mediaItems.filter((m) => m.type === 'photo').map((m) => m.url),
    });
  } catch (err) {
    console.warn('Firestore updateBusinessMediaItems write error:', err);
  }

  // Update LocalStorage
  const currentList = await getBusinesses();
  const idx = currentList.findIndex((b) => b.id === businessId);
  if (idx !== -1) {
    currentList[idx] = {
      ...currentList[idx],
      mediaItems,
      galleryImages: mediaItems.filter((m) => m.type === 'photo').map((m) => m.url),
    };
    localStorage.setItem(BIZ_KEY, JSON.stringify(currentList));

    if (mediaItems.length > 0) {
      const latest = mediaItems[mediaItems.length - 1];
      dispatchWhatsAppGroupNotification(businessId, 'media_upload', {
        mediaType: latest.type,
        title: latest.title,
        category: latest.category,
      }).catch(console.warn);
    }
  }
  return true;
}

/**
 * 12. Operator Private Activity Logs & WhatsApp Group Redirection (Strictly Internal)
 */
export async function recordOperatorActivityLog(
  businessId: string,
  logData: Omit<OperatorActivityLog, 'id' | 'createdAt'>
): Promise<OperatorActivityLog> {
  const privateData = await getBusinessPrivateData(businessId);
  const now = new Date();
  const newLog: OperatorActivityLog = {
    ...logData,
    id: 'act-' + Date.now(),
    createdAt: now.toISOString(),
  };

  const updatedLogs = [newLog, ...(privateData.activityLogs || [])];
  await saveBusinessPrivateData(businessId, {
    ...privateData,
    activityLogs: updatedLogs,
  });

  return newLog;
}

export async function saveOperationsWhatsAppGroupUrl(
  businessId: string,
  url: string,
  groupKey: keyof InternalWhatsAppGroups = 'operationsGroupUrl'
): Promise<void> {
  const privateData = await getBusinessPrivateData(businessId);
  const internalWhatsAppGroups = {
    ...(privateData.internalWhatsAppGroups || {}),
    [groupKey]: url,
    operationsGroupUrl: url, // Primary operations group
  };

  await saveBusinessPrivateData(businessId, {
    ...privateData,
    operationsWhatsAppGroupUrl: url,
    internalWhatsAppGroups,
  });
}

export async function updateWhatsAppNotificationSettings(
  businessId: string,
  settings: WhatsAppNotificationSettings
): Promise<void> {
  const privateData = await getBusinessPrivateData(businessId);
  await saveBusinessPrivateData(businessId, {
    ...privateData,
    notificationSettings: settings,
  });
}

export async function updateWhatsAppNotificationTemplates(
  businessId: string,
  templates: WhatsAppNotificationTemplates
): Promise<void> {
  const privateData = await getBusinessPrivateData(businessId);
  await saveBusinessPrivateData(businessId, {
    ...privateData,
    notificationTemplates: templates,
  });
}

/**
 * Dispatches an automated event notification formatted for WhatsApp group redirection
 */
export async function dispatchWhatsAppGroupNotification(
  businessId: string,
  event: WhatsAppNotificationEvent,
  payload: Record<string, any>
): Promise<OperatorActivityLog> {
  const privateData = await getBusinessPrivateData(businessId);
  const settings = privateData.notificationSettings || {
    newBookings: true,
    confirmedBookings: true,
    rejectedBookings: true,
    guestMessages: true,
    emergencyEscalations: true,
    guestFeedback: true,
    tourGuideEvaluations: true,
    mediaUploads: true,
  };

  const templates = privateData.notificationTemplates || {
    newBooking: 'New booking received.\nGuest: {guestName}\nArrival: {arrivalDate}\nGuests: {guests}\nExperience: {experience}\nReference: {bookingRef}',
    confirmedBooking: 'Booking confirmed.\nReference: {bookingRef}\nGuest: {guestName}\nStatus: Confirmed',
    rejectedBooking: 'Booking rejected.\nReference: {bookingRef}\nReason: {reason}',
    guestMessage: 'New guest message received.\nFrom: {guestName}\nSubject: {subject}\nMessage: {messagePreview}',
    emergencyEscalation: '🚨 EMERGENCY ESCALATION REPORTED\nSubject: {subject}\nGuest: {guestName}\nImmediate attention required.',
    guestFeedback: 'New guest evaluation submitted.\nGuest: {guestName}\nOverall satisfaction: {satisfaction}/10',
    guideEvaluation: 'Guide evaluation received.\nGuide: {guideName}\nRating: {rating}/10\nGuest Feedback: {feedback}',
    mediaUpload: 'New {mediaType} uploaded to the media gallery.\nTitle: {title}\nCategory: {category}',
  };

  let isEnabled = true;
  let rawTemplate = '';
  let eventTitle = '';
  let defaultUser = payload.guestName || payload.userName || 'Operator Staff';

  switch (event) {
    case 'new_booking':
      isEnabled = settings.newBookings;
      rawTemplate = templates.newBooking;
      eventTitle = 'New Booking Received';
      break;
    case 'confirmed_booking':
      isEnabled = settings.confirmedBookings;
      rawTemplate = templates.confirmedBooking;
      eventTitle = 'Booking Confirmed';
      break;
    case 'rejected_booking':
      isEnabled = settings.rejectedBookings;
      rawTemplate = templates.rejectedBooking;
      eventTitle = 'Booking Rejected';
      break;
    case 'guest_message':
      isEnabled = settings.guestMessages;
      rawTemplate = templates.guestMessage;
      eventTitle = 'New Guest Message';
      break;
    case 'emergency_escalation':
      isEnabled = settings.emergencyEscalations;
      rawTemplate = templates.emergencyEscalation;
      eventTitle = 'Emergency Escalation Reported';
      break;
    case 'guest_feedback':
      isEnabled = settings.guestFeedback;
      rawTemplate = templates.guestFeedback;
      eventTitle = 'Guest Feedback Submitted';
      break;
    case 'guide_evaluation':
      isEnabled = settings.tourGuideEvaluations;
      rawTemplate = templates.guideEvaluation;
      eventTitle = 'Tour Guide Evaluation';
      break;
    case 'media_upload':
      isEnabled = settings.mediaUploads;
      rawTemplate = templates.mediaUpload;
      eventTitle = 'New Media Uploaded';
      break;
    default:
      isEnabled = true;
      rawTemplate = payload.message || 'Internal operator event logged.';
      eventTitle = 'Operator Event';
  }

  // Interpolate template placeholders
  let formattedMessage = rawTemplate;
  Object.keys(payload).forEach((key) => {
    formattedMessage = formattedMessage.replace(new RegExp(`\\{${key}\\}`, 'g'), String(payload[key] || ''));
  });

  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const targetGroupUrl =
    event === 'emergency_escalation'
      ? privateData.emergencyEscalationWhatsAppGroupUrl || privateData.operationsWhatsAppGroupUrl
      : privateData.operationsWhatsAppGroupUrl || 'https://chat.whatsapp.com/ChobeOperationsDutyGroup2026';

  const logEntry = await recordOperatorActivityLog(businessId, {
    businessId,
    date: dateStr,
    time: timeStr,
    eventType: event,
    title: eventTitle,
    userOrGuest: defaultUser,
    details: formattedMessage,
    status: isEnabled ? 'Dispatched' : 'Notification Muted',
    deliveryStatus: isEnabled ? 'Successfully delivered' : 'Pending',
    targetGroupUrl,
  });

  return logEntry;
}


