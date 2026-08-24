import React, { useState, useEffect } from 'react';
import { BarChart3, Building2, RefreshCw } from 'lucide-react';
import { Booking, Review, BusinessListing } from '../../types';
import { DateFilter } from '../../types/analytics';
import { getBusinessAnalyticsBundle, seedAnalyticsEventsIfEmpty } from '../../services/analyticsService';
import { getBusinesses, getBookings } from '../../services/firestoreService';

import { DateRangeSelector } from './analytics/DateRangeSelector';
import { KPICardGrid } from './analytics/KPICardGrid';
import { BusinessPerformanceLineChart } from './analytics/BusinessPerformanceLineChart';
import { BookingConversionFunnel } from './analytics/BookingConversionFunnel';
import { LeadSourcesSection } from './analytics/LeadSourcesSection';
import { TouristInsightsSection } from './analytics/TouristInsightsSection';
import { TouristLocationsSection } from './analytics/TouristLocationsSection';
import { ServicePerformanceSection } from './analytics/ServicePerformanceSection';
import { SearchAnalyticsSection } from './analytics/SearchAnalyticsSection';
import { PeakActivityHeatmap } from './analytics/PeakActivityHeatmap';
import { GuestExperienceSection } from './analytics/GuestExperienceSection';
import { EvaluationIntelligenceSection } from './analytics/EvaluationIntelligenceSection';
import { RevenueAnalyticsSection } from './analytics/RevenueAnalyticsSection';
import { BusinessBenchmarkSection } from './analytics/BusinessBenchmarkSection';
import { BusinessHealthScoreSection } from './analytics/BusinessHealthScoreSection';
import { EmergencyAssistanceAnalyticsSection } from './analytics/EmergencyAssistanceAnalyticsSection';
import { BusinessQRCodeModal } from '../evaluation/BusinessQRCodeModal';
import { GuestEvaluationForm } from '../evaluation/GuestEvaluationForm';

interface CoreAnalyticsProps {
  bookings?: Booking[];
  reviews?: Review[];
  businesses?: BusinessListing[];
  activeBusinessId?: string;
}

export const CoreAnalytics: React.FC<CoreAnalyticsProps> = ({
  bookings: propBookings,
  reviews: propReviews,
  businesses: propBusinesses,
  activeBusinessId = 'biz-001',
}) => {
  const [selectedBizId, setSelectedBizId] = useState<string>(activeBusinessId);
  const [dateFilter, setDateFilter] = useState<DateFilter>({ preset: '30d' });

  const [businesses, setBusinesses] = useState<BusinessListing[]>(propBusinesses || []);
  const [bookings, setBookings] = useState<Booking[]>(propBookings || []);
  const [reviews, setReviews] = useState<Review[]>(propReviews || []);
  const [loading, setLoading] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isEvaluationFormOpen, setIsEvaluationFormOpen] = useState(false);

  useEffect(() => {
    seedAnalyticsEventsIfEmpty();
    async function loadData() {
      if (!propBusinesses || propBusinesses.length === 0) {
        setLoading(true);
        const bList = await getBusinesses();
        const bkList = await getBookings();
        setBusinesses(bList);
        setBookings(bkList);
        setLoading(false);
      }
    }
    loadData();
  }, [propBusinesses]);

  const currentBusiness = businesses.find((b) => b.id === selectedBizId) || businesses[0];
  const effectiveBizId = currentBusiness?.id || 'biz-001';

  // Compute live analytics bundle
  const bundle = getBusinessAnalyticsBundle(
    effectiveBizId,
    currentBusiness,
    bookings,
    reviews,
    dateFilter
  );

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Header Bar */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-amber-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs uppercase font-extrabold tracking-wider text-amber-400 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4" /> TourBots Business Intelligence System
            </span>
            <h2 className="text-2xl sm:text-3xl font-black mt-0.5">
              {currentBusiness ? currentBusiness.businessName : 'Business Analytics'}
            </h2>
            <p className="text-xs text-stone-300 mt-1">
              Comprehensive analytics tracking profile views, enquiries, bookings, tourist origin, and revenue.
            </p>
          </div>

          {/* Business Switcher Selector if multiple businesses exist */}
          {businesses.length > 1 && (
            <div className="flex items-center gap-2 bg-stone-950/80 backdrop-blur-md p-2 rounded-2xl border border-stone-700">
              <Building2 className="w-4 h-4 text-amber-400 shrink-0 ml-1" />
              <select
                value={effectiveBizId}
                onChange={(e) => setSelectedBizId(e.target.value)}
                className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer py-1 pr-2"
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id} className="bg-stone-900 text-white">
                    {b.businessName} ({b.category})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* 1. Global Date Selector */}
      <DateRangeSelector filter={dateFilter} onChangeFilter={(df) => setDateFilter(df)} />

      {/* 2. Quick Performance KPI Cards */}
      <KPICardGrid kpis={bundle.kpis} />

      {/* 3. Business Performance Line Chart */}
      <BusinessPerformanceLineChart timeSeries={bundle.timeSeries} />

      {/* 4. Booking Conversion Funnel */}
      <BookingConversionFunnel funnel={bundle.funnel} />

      {/* 5. Customer Acquisition (Lead Sources) */}
      <LeadSourcesSection leadSources={bundle.leadSources} />

      {/* 6. Tourist Insights (Demographics & Loyalty) */}
      <TouristInsightsSection
        touristOrigin={bundle.touristOrigin}
        localVsInternational={bundle.localVsInternational}
        groupTypes={bundle.groupTypes}
        visitorLoyalty={bundle.visitorLoyalty}
      />

      {/* 7. Tourist Locations (Map & Top Locations) */}
      <TouristLocationsSection locations={bundle.locations} />

      {/* 8. Service Performance (Popular Experiences) */}
      <ServicePerformanceSection services={bundle.services} />

      {/* 9. Search Analytics & Discovery */}
      <SearchAnalyticsSection searchTerms={bundle.searchTerms} trafficSources={bundle.trafficSources} />

      {/* 10. Peak Activity Heatmap */}
      <PeakActivityHeatmap
        heatmap={bundle.heatmap}
        peakPeriodText={bundle.peakPeriodText}
        lowestPeriodText={bundle.lowestPeriodText}
      />

      {/* 11. Guest Experience Private Evaluation & Integrated Tour Guide Intelligence */}
      {currentBusiness && (
        <EvaluationIntelligenceSection
          business={currentBusiness}
          onOpenQRCode={() => setIsQRModalOpen(true)}
          onOpenFormTest={() => setIsEvaluationFormOpen(true)}
        />
      )}

      {/* 12. Emergency & Guest Assistance Message-Based Intelligence */}
      {currentBusiness && (
        <EmergencyAssistanceAnalyticsSection businessId={effectiveBizId} />
      )}

      {/* 13. Legacy Guest Experience Chart */}
      <GuestExperienceSection
        guestExperience={bundle.guestExperience}
        overallSatisfaction={bundle.overallGuestSatisfaction}
        satisfactionTrend={bundle.satisfactionTrend}
      />

      {/* 14. Revenue Financial Analytics */}
      <RevenueAnalyticsSection revenue={bundle.revenue} />

      {/* 15. Business Benchmark */}
      <BusinessBenchmarkSection benchmark={bundle.benchmark} />

      {/* 16. Business Health Score */}
      <BusinessHealthScoreSection healthScore={bundle.healthScore} />

      {/* QR Code Modal */}
      {isQRModalOpen && currentBusiness && (
        <BusinessQRCodeModal
          business={currentBusiness}
          onClose={() => setIsQRModalOpen(false)}
          onOpenEvaluationForm={() => setIsEvaluationFormOpen(true)}
        />
      )}

      {/* Unified Evaluation Form (Interactive Preview / Testing) */}
      {isEvaluationFormOpen && currentBusiness && (
        <GuestEvaluationForm
          business={currentBusiness}
          onClose={() => setIsEvaluationFormOpen(false)}
        />
      )}
    </div>
  );
};

