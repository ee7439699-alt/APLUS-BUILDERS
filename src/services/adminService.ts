import {
  AdminUserProfile,
  AdminRole,
  TouristUser,
  PaymentRecord,
  SupportTicket,
  AuditLogEntry,
  BotswanaLocationData,
  FeaturedContentItem,
  SystemHealthStatus,
  BusinessListing,
  Booking,
  GuestEvaluation,
  EmergencyEscalation,
  RoomListing,
} from '../types';
import {
  INITIAL_ADMIN_USERS,
  INITIAL_TOURISTS,
  INITIAL_PAYMENTS,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BOTSWANA_LOCATIONS,
  INITIAL_FEATURED_CONTENT,
  INITIAL_SYSTEM_HEALTH,
} from '../data/adminMockData';

// Local storage keys
const ADMIN_USERS_KEY = 'tourbots_admin_users';
const ADMIN_TOURISTS_KEY = 'tourbots_admin_tourists';
const ADMIN_PAYMENTS_KEY = 'tourbots_admin_payments';
const ADMIN_TICKETS_KEY = 'tourbots_admin_tickets';
const ADMIN_AUDIT_KEY = 'tourbots_admin_audit_logs';
const ADMIN_LOCATIONS_KEY = 'tourbots_admin_locations';
const ADMIN_FEATURED_KEY = 'tourbots_admin_featured';
const ADMIN_HEALTH_KEY = 'tourbots_admin_health';
const CURRENT_ADMIN_ROLE_KEY = 'tourbots_current_admin_role';

// Initialize Admin Storage
export function initAdminLocalStorage() {
  if (!localStorage.getItem(ADMIN_USERS_KEY)) {
    localStorage.setItem(ADMIN_USERS_KEY, JSON.stringify(INITIAL_ADMIN_USERS));
  }
  if (!localStorage.getItem(ADMIN_TOURISTS_KEY)) {
    localStorage.setItem(ADMIN_TOURISTS_KEY, JSON.stringify(INITIAL_TOURISTS));
  }
  if (!localStorage.getItem(ADMIN_PAYMENTS_KEY)) {
    localStorage.setItem(ADMIN_PAYMENTS_KEY, JSON.stringify(INITIAL_PAYMENTS));
  }
  if (!localStorage.getItem(ADMIN_TICKETS_KEY)) {
    localStorage.setItem(ADMIN_TICKETS_KEY, JSON.stringify(INITIAL_SUPPORT_TICKETS));
  }
  if (!localStorage.getItem(ADMIN_AUDIT_KEY)) {
    localStorage.setItem(ADMIN_AUDIT_KEY, JSON.stringify(INITIAL_AUDIT_LOGS));
  }
  if (!localStorage.getItem(ADMIN_LOCATIONS_KEY)) {
    localStorage.setItem(ADMIN_LOCATIONS_KEY, JSON.stringify(INITIAL_BOTSWANA_LOCATIONS));
  }
  if (!localStorage.getItem(ADMIN_FEATURED_KEY)) {
    localStorage.setItem(ADMIN_FEATURED_KEY, JSON.stringify(INITIAL_FEATURED_CONTENT));
  }
  if (!localStorage.getItem(ADMIN_HEALTH_KEY)) {
    localStorage.setItem(ADMIN_HEALTH_KEY, JSON.stringify(INITIAL_SYSTEM_HEALTH));
  }
}

// 1. RBAC & Current Admin Role
export function getCurrentAdminRole(): AdminRole {
  return (localStorage.getItem(CURRENT_ADMIN_ROLE_KEY) as AdminRole) || 'Super Admin';
}

export function setCurrentAdminRole(role: AdminRole): void {
  localStorage.setItem(CURRENT_ADMIN_ROLE_KEY, role);
  logAuditEvent({
    actorName: 'Administrator',
    actorEmail: 'admin@tourbots.com',
    actorRole: role,
    actionType: 'ADMIN_ROLE_CHANGE',
    targetEntity: 'AdminSession',
    targetId: 'session-current',
    details: `Active operational administrative role switched to ${role}.`,
    status: 'Success',
  });
}

// 2. Audit Logging
export function logAuditEvent(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): AuditLogEntry {
  initAdminLocalStorage();
  const raw = localStorage.getItem(ADMIN_AUDIT_KEY);
  const logs: AuditLogEntry[] = raw ? JSON.parse(raw) : INITIAL_AUDIT_LOGS;

  const newEntry: AuditLogEntry = {
    ...entry,
    id: 'aud-' + Date.now(),
    timestamp: new Date().toISOString(),
    ipAddress: '41.190.95.' + Math.floor(Math.random() * 200 + 10),
  };

  logs.unshift(newEntry);
  localStorage.setItem(ADMIN_AUDIT_KEY, JSON.stringify(logs.slice(0, 100)));
  return newEntry;
}

export async function getAdminAuditLogs(): Promise<AuditLogEntry[]> {
  initAdminLocalStorage();
  const raw = localStorage.getItem(ADMIN_AUDIT_KEY);
  return raw ? JSON.parse(raw) : INITIAL_AUDIT_LOGS;
}

// 3. Admin Users Management
export async function getAdminUsers(): Promise<AdminUserProfile[]> {
  initAdminLocalStorage();
  const raw = localStorage.getItem(ADMIN_USERS_KEY);
  return raw ? JSON.parse(raw) : INITIAL_ADMIN_USERS;
}

export async function saveAdminUser(user: AdminUserProfile): Promise<AdminUserProfile[]> {
  initAdminLocalStorage();
  const users = await getAdminUsers();
  const idx = users.findIndex((u) => u.id === user.id);
  if (idx !== -1) {
    users[idx] = user;
  } else {
    users.push({ ...user, id: 'adm-' + Date.now() });
  }
  localStorage.setItem(ADMIN_USERS_KEY, JSON.stringify(users));
  logAuditEvent({
    actorName: 'Super Admin',
    actorEmail: 'admin@tourbots.com',
    actorRole: 'Super Admin',
    actionType: 'ADMIN_ROLE_CHANGE',
    targetEntity: 'AdminUserProfile',
    targetId: user.id,
    details: `Updated administrative profile and permissions for ${user.name} (${user.role}).`,
    status: 'Success',
  });
  return users;
}

// 4. Tourists Management
export async function getAdminTourists(): Promise<TouristUser[]> {
  initAdminLocalStorage();
  const raw = localStorage.getItem(ADMIN_TOURISTS_KEY);
  return raw ? JSON.parse(raw) : INITIAL_TOURISTS;
}

export async function updateTouristStatus(
  touristId: string,
  status: 'Active' | 'Suspended' | 'Banned',
  notes?: string
): Promise<TouristUser[]> {
  initAdminLocalStorage();
  const tourists = await getAdminTourists();
  const idx = tourists.findIndex((t) => t.id === touristId || t.uid === touristId);
  if (idx !== -1) {
    tourists[idx].status = status;
    if (notes) tourists[idx].notes = notes;
    localStorage.setItem(ADMIN_TOURISTS_KEY, JSON.stringify(tourists));

    logAuditEvent({
      actorName: 'Naledi Seretse',
      actorEmail: 'support@tourbots.co.bw',
      actorRole: 'Customer Support',
      actionType: 'USER_STATUS_CHANGE',
      targetEntity: 'TouristUser',
      targetId: touristId,
      details: `Changed tourist account status to ${status} for ${tourists[idx].name}.`,
      status: 'Success',
    });
  }
  return tourists;
}

// 5. Payments Management
export async function getAdminPayments(): Promise<PaymentRecord[]> {
  initAdminLocalStorage();
  const raw = localStorage.getItem(ADMIN_PAYMENTS_KEY);
  return raw ? JSON.parse(raw) : INITIAL_PAYMENTS;
}

export async function verifyPaymentRecord(paymentId: string, notes?: string): Promise<PaymentRecord[]> {
  initAdminLocalStorage();
  const payments = await getAdminPayments();
  const idx = payments.findIndex((p) => p.id === paymentId);
  if (idx !== -1) {
    payments[idx].status = 'Verified';
    payments[idx].verifiedAt = new Date().toISOString();
    payments[idx].verifiedBy = 'Boitumelo Masire (Finance)';
    if (notes) payments[idx].notes = notes;
    localStorage.setItem(ADMIN_PAYMENTS_KEY, JSON.stringify(payments));

    logAuditEvent({
      actorName: 'Boitumelo Masire',
      actorEmail: 'finance@tourbots.co.bw',
      actorRole: 'Finance Administrator',
      actionType: 'VERIFY_PAYMENT',
      targetEntity: 'PaymentRecord',
      targetId: paymentId,
      details: `Verified payment ${payments[idx].invoiceNumber} for ${payments[idx].entityName} (P${payments[idx].amountBWP.toLocaleString()}).`,
      status: 'Success',
    });
  }
  return payments;
}

export async function rejectPaymentRecord(paymentId: string, reason: string): Promise<PaymentRecord[]> {
  initAdminLocalStorage();
  const payments = await getAdminPayments();
  const idx = payments.findIndex((p) => p.id === paymentId);
  if (idx !== -1) {
    payments[idx].status = 'Failed';
    payments[idx].notes = `Rejected: ${reason}`;
    localStorage.setItem(ADMIN_PAYMENTS_KEY, JSON.stringify(payments));

    logAuditEvent({
      actorName: 'Boitumelo Masire',
      actorEmail: 'finance@tourbots.co.bw',
      actorRole: 'Finance Administrator',
      actionType: 'REJECT_PAYMENT',
      targetEntity: 'PaymentRecord',
      targetId: paymentId,
      details: `Rejected payment ${payments[idx].invoiceNumber} for ${payments[idx].entityName}: ${reason}`,
      status: 'Warning',
    });
  }
  return payments;
}

// 6. Support Tickets / Complaints
export async function getAdminSupportTickets(): Promise<SupportTicket[]> {
  initAdminLocalStorage();
  const raw = localStorage.getItem(ADMIN_TICKETS_KEY);
  return raw ? JSON.parse(raw) : INITIAL_SUPPORT_TICKETS;
}

export async function updateSupportTicketStatus(
  ticketId: string,
  status: SupportTicket['status'],
  resolutionNotes?: string
): Promise<SupportTicket[]> {
  initAdminLocalStorage();
  const tickets = await getAdminSupportTickets();
  const idx = tickets.findIndex((t) => t.id === ticketId);
  if (idx !== -1) {
    tickets[idx].status = status;
    tickets[idx].updatedAt = new Date().toISOString();
    if (resolutionNotes) tickets[idx].resolutionNotes = resolutionNotes;
    localStorage.setItem(ADMIN_TICKETS_KEY, JSON.stringify(tickets));
  }
  return tickets;
}

export async function replyToSupportTicket(
  ticketId: string,
  message: string,
  authorName = 'Naledi Seretse (Support)'
): Promise<SupportTicket[]> {
  initAdminLocalStorage();
  const tickets = await getAdminSupportTickets();
  const idx = tickets.findIndex((t) => t.id === ticketId);
  if (idx !== -1) {
    if (!tickets[idx].replies) tickets[idx].replies = [];
    tickets[idx].replies.push({
      id: 'rep-' + Date.now(),
      author: authorName,
      role: 'Admin Support',
      message,
      timestamp: new Date().toISOString(),
    });
    tickets[idx].updatedAt = new Date().toISOString();
    if (tickets[idx].status === 'Open') tickets[idx].status = 'In Progress';
    localStorage.setItem(ADMIN_TICKETS_KEY, JSON.stringify(tickets));
  }
  return tickets;
}

// 7. Botswana Locations
export async function getAdminLocations(): Promise<BotswanaLocationData[]> {
  initAdminLocalStorage();
  const raw = localStorage.getItem(ADMIN_LOCATIONS_KEY);
  return raw ? JSON.parse(raw) : INITIAL_BOTSWANA_LOCATIONS;
}

export const getBotswanaLocations = getAdminLocations;

export async function saveBotswanaLocation(location: BotswanaLocationData): Promise<BotswanaLocationData[]> {
  initAdminLocalStorage();
  const locations = await getAdminLocations();
  const idx = locations.findIndex((l) => l.id === location.id);
  if (idx !== -1) {
    locations[idx] = location;
  } else {
    locations.unshift({ ...location, id: 'loc-' + Date.now() });
  }
  localStorage.setItem(ADMIN_LOCATIONS_KEY, JSON.stringify(locations));
  return locations;
}

// 8. Featured Homepage Content
export async function getAdminFeaturedContent(): Promise<FeaturedContentItem[]> {
  initAdminLocalStorage();
  const raw = localStorage.getItem(ADMIN_FEATURED_KEY);
  return raw ? JSON.parse(raw) : INITIAL_FEATURED_CONTENT;
}

export async function saveFeaturedContentItem(item: FeaturedContentItem): Promise<FeaturedContentItem[]> {
  initAdminLocalStorage();
  const list = await getAdminFeaturedContent();
  const idx = list.findIndex((i) => i.id === item.id);
  if (idx !== -1) {
    list[idx] = item;
  } else {
    list.unshift({ ...item, id: 'feat-' + Date.now() });
  }
  localStorage.setItem(ADMIN_FEATURED_KEY, JSON.stringify(list));
  return list;
}

export async function deleteFeaturedContentItem(id: string): Promise<FeaturedContentItem[]> {
  initAdminLocalStorage();
  const list = await getAdminFeaturedContent();
  const filtered = list.filter((i) => i.id !== id);
  localStorage.setItem(ADMIN_FEATURED_KEY, JSON.stringify(filtered));
  return filtered;
}

// 9. System Health
export async function getSystemHealthStatus(): Promise<SystemHealthStatus[]> {
  initAdminLocalStorage();
  const raw = localStorage.getItem(ADMIN_HEALTH_KEY);
  return raw ? JSON.parse(raw) : INITIAL_SYSTEM_HEALTH;
}

export async function runSystemDiagnosticPing(): Promise<SystemHealthStatus[]> {
  const current = await getSystemHealthStatus();
  const updated = current.map((s) => ({
    ...s,
    latencyMs: Math.floor(Math.random() * 40 + (s.service.includes('AI') ? 220 : 20)),
    lastChecked: 'Just now (Diagnostic ping verified)',
  }));
  localStorage.setItem(ADMIN_HEALTH_KEY, JSON.stringify(updated));
  return updated;
}

// 10. System Configuration & RBAC Settings
const ADMIN_CONFIG_KEY = 'tourbots_admin_system_config';

export async function getAdminSystemConfig(): Promise<any> {
  const raw = localStorage.getItem(ADMIN_CONFIG_KEY);
  return raw
    ? JSON.parse(raw)
    : {
        platformName: 'TourBots Botswana',
        currency: 'BWP',
        vatRate: 14,
        emergencyPhone: '+267 71 000 000',
        btoStrictComplianceEnforced: true,
        autoApproveReviews: false,
        paymentGatewaySandbox: false,
        maintenanceMode: false,
      };
}

export async function saveAdminSystemConfig(config: any): Promise<any> {
  localStorage.setItem(ADMIN_CONFIG_KEY, JSON.stringify(config));
  return config;
}

