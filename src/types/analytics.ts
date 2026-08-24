export type DateRangePreset = 'today' | '7d' | '30d' | '3m' | '6m' | '1y' | 'custom';

export interface DateFilter {
  preset: DateRangePreset;
  startDate?: string;
  endDate?: string;
}

export interface KPICardMetric {
  id: string;
  label: string;
  value: string | number;
  rawNumeric: number;
  changePercent: number; // e.g. +12.5 or -3.2
  isUp: boolean;
  unit?: string;
  category: 'overview' | 'leads' | 'engagement' | 'revenue' | 'feedback';
  iconName: string;
}

export type PerformanceMetricType =
  | 'views'
  | 'visitors'
  | 'leads'
  | 'bookings'
  | 'favorites'
  | 'shares';

export interface TimeSeriesDataPoint {
  date: string;
  timestamp: number;
  views: number;
  visitors: number;
  leads: number;
  bookings: number;
  favorites: number;
  shares: number;
  revenueBWP: number;
  satisfactionScore: number;
}

export interface FunnelStage {
  stage: string;
  count: number;
  percentageOfPrevious: number;
  percentageOfTotal: number;
  dropoffRate: number;
  color: string;
}

export interface LeadSourceData {
  source: 'WhatsApp' | 'Phone' | 'Email' | 'Website' | 'TourBots Enquiry' | 'Map/Navigation' | 'Other';
  count: number;
  percentage: number;
  color: string;
}

export interface LeadSourceSummary {
  sources: LeadSourceData[];
  totalLeads: number;
  responseRatePercent: number;
  avgResponseTimeMins: number;
  unansweredEnquiries: number;
}

export interface TouristOriginData {
  country: string;
  visitors: number;
  percentage: number;
  flag?: string;
}

export interface LocalVsInternationalData {
  localCount: number;
  internationalCount: number;
  localPercent: number;
  internationalPercent: number;
  totalVisitors: number;
}

export interface GroupTypeData {
  groupType: 'Solo' | 'Couple' | 'Family' | 'Group' | 'Corporate/Business' | 'Other';
  count: number;
  percentage: number;
}

export interface VisitorLoyaltyData {
  newVisitors: number;
  returningVisitors: number;
  newPercentage: number;
  returningPercentage: number;
  total: number;
}

export interface TouristLocationItem {
  id: string;
  name: string;
  district: string;
  townVillage: string;
  lat: number;
  lng: number;
  visitorCount: number;
  percentage: number;
}

export type ServiceMetricType =
  | 'views'
  | 'favorites'
  | 'shares'
  | 'enquiries'
  | 'bookings'
  | 'conversionRate'
  | 'revenue';

export interface ServicePerformanceItem {
  id: string;
  name: string;
  category: string;
  views: number;
  favorites: number;
  shares: number;
  enquiries: number;
  bookings: number;
  conversionRate: number; // %
  revenueBWP: number;
}

export interface SearchTermItem {
  term: string;
  searchCount: number;
  percentage: number;
}

export interface TrafficSourceItem {
  source: 'TourBots Search' | 'Category' | 'Near You' | 'Map' | 'Featured Listing' | 'Shared Link' | 'External Referral' | 'Other';
  count: number;
  percentage: number;
  color: string;
}

export type HeatmapMetricType = 'views' | 'enquiries' | 'bookings';

export interface HeatmapCell {
  dayIndex: number; // 0 = Mon, 6 = Sun
  dayName: string; // "Mon", "Tue"...
  timeSlotIndex: number; // 0..5
  timeSlotLabel: string; // "06:00 - 09:00", "09:00 - 12:00", etc.
  intensityValue: number;
}

export interface GuestExperienceMetric {
  criterion:
    | 'Food'
    | 'Accommodation'
    | 'Staff'
    | 'Cleanliness'
    | 'Service'
    | 'Activities'
    | 'Guides'
    | 'Transport'
    | 'Facilities'
    | 'Value for Money'
    | 'Overall Experience';
  score: number; // Out of 5.0
  reviewCount: number;
}

export interface BenchmarkComparisonItem {
  metricLabel: string;
  yourBusinessValue: number;
  categoryAverageValue: number;
  unit: string;
  isBetter: boolean;
}

export interface HealthScoreComponent {
  label: string;
  score: number; // 0 to 100
  weight: number;
  status: 'excellent' | 'good' | 'warning' | 'needs_attention';
  suggestion: string;
}

export interface BusinessHealthScore {
  totalScore: number; // 0 to 100
  ratingTier: 'Exceptional' | 'Strong' | 'Good' | 'Requires Attention';
  components: HealthScoreComponent[];
  recommendedActions: string[];
}

export interface BusinessAnalyticsBundle {
  businessId: string;
  businessName: string;
  dateFilter: DateFilter;
  kpis: KPICardMetric[];
  timeSeries: TimeSeriesDataPoint[];
  funnel: FunnelStage[];
  leadSources: LeadSourceSummary;
  touristOrigin: TouristOriginData[];
  localVsInternational: LocalVsInternationalData;
  groupTypes: GroupTypeData[];
  visitorLoyalty: VisitorLoyaltyData;
  locations: TouristLocationItem[];
  services: ServicePerformanceItem[];
  searchTerms: SearchTermItem[];
  trafficSources: TrafficSourceItem[];
  heatmap: HeatmapCell[];
  peakPeriodText: string;
  lowestPeriodText: string;
  guestExperience: GuestExperienceMetric[];
  overallGuestSatisfaction: number;
  satisfactionTrend: { date: string; score: number }[];
  revenue: {
    hasRevenueData: boolean;
    totalRevenueBWP: number;
    avgBookingValueBWP: number;
    timeSeriesRevenue: { date: string; revenueBWP: number }[];
    revenueByService: { name: string; revenueBWP: number }[];
    revenueBySource: { source: string; revenueBWP: number }[];
    revenueByOrigin: { origin: string; revenueBWP: number }[];
  };
  benchmark: BenchmarkComparisonItem[];
  healthScore: BusinessHealthScore;
}
