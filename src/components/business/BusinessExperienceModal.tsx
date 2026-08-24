import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  MapPin,
  Star,
  Phone,
  Mail,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Building2,
  AlertTriangle,
  Send,
  Compass,
  Clock,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Image as ImageIcon,
  Video,
  Play,
  Info,
  Check,
  Copy,
  Lock,
} from 'lucide-react';
import {
  BusinessListing,
  TourGuideContact,
  Booking,
  MediaItem,
} from '../../types';
import { getBusinessPrivateData } from '../../services/firestoreService';
import { trackAnalyticsEvent } from '../../services/analyticsService';
import { EmergencyAssistanceAccordion } from './EmergencyAssistanceAccordion';
import { BookNowAccordion } from './BookNowAccordion';
import { RateStayGuideAccordion } from './RateStayGuideAccordion';

interface BusinessExperienceModalProps {
  business: BusinessListing;
  onClose: () => void;
  initialTab?: 'overview' | 'gallery' | 'contact' | 'emergency' | 'messages' | 'book' | 'rate';
  onBookingConfirmed?: (booking: Booking) => void;
}

export const BusinessExperienceModal: React.FC<BusinessExperienceModalProps> = ({
  business,
  onClose,
  initialTab = 'overview',
  onBookingConfirmed,
}) => {
  // Track modal view event
  useEffect(() => {
    trackAnalyticsEvent({
      businessId: business.id,
      type: 'view',
      source: 'Business Experience Page',
    });
  }, [business.id]);

  // Private business data (Tour Guides & WhatsApp URL)
  const [tourGuides, setTourGuides] = useState<TourGuideContact[]>([]);
  const [loadingGuides, setLoadingGuides] = useState<boolean>(true);

  // Accordion Expand / Collapse States
  // Default State: Collapsed on page load unless specifically requested by initialTab
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(initialTab === 'emergency');
  const [isBookNowOpen, setIsBookNowOpen] = useState(initialTab === 'book');
  const [isRateStayOpen, setIsRateStayOpen] = useState(initialTab === 'rate');

  useEffect(() => {
    let mounted = true;
    async function loadPrivateData() {
      try {
        const privateData = await getBusinessPrivateData(business.id);
        if (mounted && privateData && privateData.tourGuides) {
          setTourGuides(privateData.tourGuides);
        }
      } catch (err) {
        console.warn('Failed to load private guides roster:', err);
      } finally {
        if (mounted) setLoadingGuides(false);
      }
    }
    loadPrivateData();
    return () => {
      mounted = false;
    };
  }, [business.id]);

  // ----------------------------------------------------
  // SECTION 2: GALLERY LIGHTBOX STATE
  // ----------------------------------------------------
  const allMediaItems: MediaItem[] = useMemo(() => {
    if (business.mediaItems && business.mediaItems.length > 0) {
      return business.mediaItems;
    }
    // Fallback constructed from galleryImages and coverImage
    const items: MediaItem[] = [];
    if (business.coverImage) {
      items.push({
        id: 'cov-1',
        type: 'photo',
        url: business.coverImage,
        description: `${business.businessName} - Main Lodge & Safari Grounds`,
        createdAt: business.createdAt,
      });
    }
    if (business.galleryImages) {
      business.galleryImages.forEach((img, idx) => {
        items.push({
          id: `gal-${idx}`,
          type: 'photo',
          url: img,
          description: `${business.businessName} - Highlights & Suites`,
          createdAt: business.createdAt,
        });
      });
    }
    return items;
  }, [business]);

  const [activeMediaIdx, setActiveMediaIdx] = useState<number | null>(null);
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [galleryCategoryFilter, setGalleryCategoryFilter] = useState<string>('all');

  const filteredMedia = useMemo(() => {
    // Only public media for tourists
    let list = allMediaItems.filter((m) => m.visibility !== 'private');

    // Sort featured first
    list.sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });

    if (galleryFilter !== 'all') {
      list = list.filter((m) => m.type === galleryFilter);
    }

    if (galleryCategoryFilter !== 'all') {
      list = list.filter((m) => m.category === galleryCategoryFilter);
    }

    return list;
  }, [allMediaItems, galleryFilter, galleryCategoryFilter]);

  // ----------------------------------------------------
  // SECTION 4: DIRECT CONTACT TOOLTIPS & PHONE FALLBACK
  // ----------------------------------------------------
  const [copiedContact, setCopiedContact] = useState<string | null>(null);
  const handleCopyContact = (val: string, label: string) => {
    navigator.clipboard.writeText(val);
    setCopiedContact(label);
    setTimeout(() => setCopiedContact(null), 2500);
  };

  // Clean WhatsApp number (removes spaces, symbols, plus for wa.me link)
  const cleanWhatsAppUrl = useMemo(() => {
    if (!business.whatsapp) return null;
    const cleanNum = business.whatsapp.replace(/[^0-9]/g, '');
    return `https://wa.me/${cleanNum}?text=${encodeURIComponent(
      `Hello ${business.businessName}! I am inquiring via TourBots Botswana.`
    )}`;
  }, [business.whatsapp, business.businessName]);

  // ----------------------------------------------------
  // SECTION 6: MESSAGES & 10s AUTO-RESPONSE
  // ----------------------------------------------------
  const [chatMessages, setChatMessages] = useState<
    Array<{ id: string; sender: 'guest' | 'operator'; text: string; time: string }>
  >([
    {
      id: 'msg-init',
      sender: 'operator',
      text: `Dumela! Welcome to ${business.businessName}. How may our hospitality team assist you today?`,
      time: 'Just now',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isOperatorTyping, setIsOperatorTyping] = useState(false);

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput.trim();
    const newMsg = {
      id: 'msg-' + Date.now(),
      sender: 'guest' as const,
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setChatInput('');

    trackAnalyticsEvent({
      businessId: business.id,
      type: 'enquiry',
      source: 'Operator Messenger',
    });

    // 10-second auto response simulation
    const delaySeconds = business.autoResponseDelaySeconds || 10;
    const autoResponseText =
      business.autoResponseMessage ||
      `Dumela! Thank you for reaching out to ${business.businessName}. Our reservations and hospitality desk has received your note and will reply promptly.`;

    if (business.autoResponseEnabled !== false) {
      setIsOperatorTyping(true);
      setTimeout(() => {
        setIsOperatorTyping(false);
        setChatMessages((prev) => [
          ...prev,
          {
            id: 'msg-' + Date.now(),
            sender: 'operator',
            text: autoResponseText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }, delaySeconds * 1000);
    }
  };

  return (
    <div
      id="business-experience-modal-overlay"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex justify-center p-2 sm:p-4 md:p-6 animate-fade-in"
    >
      <div
        id="business-experience-card"
        className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-stone-200 overflow-hidden flex flex-col my-auto max-h-[92vh]"
      >
        {/* Sticky Header with Close & Read-Only Name */}
        <div className="bg-stone-900 text-white px-6 py-4 flex items-center justify-between border-b border-stone-800 sticky top-0 z-30 shadow-md">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  {business.category}
                </span>
                {business.verified && (
                  <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-950/80 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/40">
                    <ShieldCheck className="w-3 h-3 text-emerald-400" /> BTO Verified Operator
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white leading-tight flex items-center gap-2">
                {business.businessName}
                <span title="Business Name is Verified & Read-Only" className="inline-flex">
                  <Lock className="w-3.5 h-3.5 text-stone-400" />
                </span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="close-experience-modal-btn"
              onClick={onClose}
              className="p-2 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-colors cursor-pointer"
              title="Close Experience Page"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body: Exactly 8 sections in strict order */}
        <div className="overflow-y-auto p-5 sm:p-8 space-y-10 text-stone-800">
          
          {/* ============================================================ */}
          {/* SECTION 1: ABOUT THE OPERATOR                                */}
          {/* ============================================================ */}
          <section id="section-about-operator" className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-amber-100 text-amber-900 font-black text-xs flex items-center justify-center border border-amber-300">
                  1
                </span>
                <h3 className="text-lg font-extrabold text-stone-900">About the Operator</h3>
              </div>
              <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-3 py-1 rounded-xl text-xs font-bold text-amber-800">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span>{business.rating || '4.9'}</span>
                <span className="text-stone-400 font-normal">({business.reviewCount || 24} reviews)</span>
              </div>
            </div>

            {/* Read-Only Operator Identity Card */}
            <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200 space-y-4">
              <div>
                <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
                  Official Registered Name
                </span>
                <p className="text-base font-black text-stone-900">{business.businessName}</p>
              </div>

              {business.bio && (
                <div>
                  <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Bio & Mission
                  </span>
                  <p className="text-xs sm:text-sm text-stone-700 leading-relaxed font-medium">
                    {business.bio}
                  </p>
                </div>
              )}

              {business.miniBio && business.miniBio !== business.bio && (
                <div>
                  <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Description & Atmosphere
                  </span>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {business.miniBio}
                  </p>
                </div>
              )}

              {/* Operating Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="bg-white p-3 rounded-xl border border-stone-200">
                  <span className="text-[10px] font-bold text-stone-400 uppercase block">Location & District</span>
                  <p className="text-xs font-bold text-stone-900 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    {business.location.townVillage}, {business.location.district}
                  </p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-stone-200">
                  <span className="text-[10px] font-bold text-stone-400 uppercase block">Operating Season</span>
                  <p className="text-xs font-bold text-stone-900 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Open Year-Round (24/7 Desk)
                  </p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-stone-200">
                  <span className="text-[10px] font-bold text-stone-400 uppercase block">Package Tier</span>
                  <p className="text-xs font-bold text-amber-800 flex items-center gap-1 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    {business.packageTier} Tier Partner
                  </p>
                </div>
              </div>

              {/* Services & Experiences Chips */}
              <div>
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-2">
                  Featured Services & Safari Experiences
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Game Drives',
                    'Mokoro Safaris',
                    'River Cruises',
                    'Bush Dining',
                    'Wildlife Tracking',
                    'Eco-Friendly Solar Suites',
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-lg bg-amber-100/70 border border-amber-300 text-amber-900 font-bold text-xs"
                    >
                      ✓ {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>


          {/* ============================================================ */}
          {/* SECTION 2: PHOTO & VIDEO GALLERY                             */}
          {/* ============================================================ */}
          <section id="section-photo-video-gallery" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-stone-200 gap-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-amber-100 text-amber-900 font-black text-xs flex items-center justify-center border border-amber-300">
                  2
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-stone-900">Photo & Video Gallery</h3>
                  <p className="text-[11px] text-stone-500">Explore authentic lodge photographs and safari video clips with mini descriptions.</p>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl text-xs font-bold shrink-0 self-start sm:self-auto">
                <button
                  onClick={() => setGalleryFilter('all')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    galleryFilter === 'all' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  All ({allMediaItems.filter((m) => m.visibility !== 'private').length})
                </button>
                <button
                  onClick={() => setGalleryFilter('photo')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                    galleryFilter === 'photo' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Photos
                </button>
                <button
                  onClick={() => setGalleryFilter('video')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                    galleryFilter === 'video' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" /> Videos
                </button>
              </div>
            </div>

            {/* Media Items Grid with Mini Descriptions directly beneath each media item */}
            {filteredMedia.length === 0 ? (
              <div className="p-8 text-center bg-stone-50 rounded-2xl border border-stone-200 text-stone-500 text-xs">
                No media items found for this filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredMedia.map((m, idx) => (
                  <div
                    key={m.id || idx}
                    id={`gallery-item-${m.id || idx}`}
                    onClick={() => setActiveMediaIdx(idx)}
                    className="bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    {/* Media Visual Area */}
                    <div>
                      <div className="relative h-44 w-full bg-stone-950 overflow-hidden">
                        {m.type === 'photo' ? (
                          <img
                            src={m.url}
                            alt={m.title || m.description || business.businessName}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="relative w-full h-full flex items-center justify-center bg-stone-900">
                            {m.thumbnailUrl ? (
                              <img
                                src={m.thumbnailUrl}
                                alt={m.title || 'Video preview'}
                                className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <video
                                src={m.url}
                                preload="metadata"
                                className="w-full h-full object-cover opacity-75"
                              />
                            )}
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors">
                              <div className="w-10 h-10 rounded-full bg-teal-500/90 text-white flex items-center justify-center shadow-md">
                                <Play className="w-5 h-5 fill-white ml-0.5" />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Top Badges */}
                        <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none">
                          <span
                            className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md shadow-xs ${
                              m.type === 'video' ? 'bg-teal-600 text-white' : 'bg-stone-900/80 text-amber-300'
                            }`}
                          >
                            {m.type === 'video' ? '🎬 Video' : '📷 Photo'}
                          </span>

                          {m.featured && (
                            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500 text-stone-950 shadow-xs flex items-center gap-0.5">
                              <Star className="w-2.5 h-2.5 fill-stone-950" /> Featured
                            </span>
                          )}
                        </div>

                        {/* Category Pill */}
                        {m.category && (
                          <div className="absolute bottom-2 left-2 pointer-events-none">
                            <span className="text-[9px] font-bold bg-black/70 backdrop-blur-xs text-stone-200 px-2 py-0.5 rounded border border-white/10">
                              {m.category}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Content Area with Mini Description directly beneath media */}
                      <div className="p-3.5 space-y-1.5">
                        {m.title && (
                          <h4 className="font-extrabold text-stone-900 text-xs leading-snug line-clamp-1">
                            {m.title}
                          </h4>
                        )}

                        {/* MINI DESCRIPTION DIRECTLY BENEATH MEDIA */}
                        <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200/80">
                          <p className="text-[11px] text-stone-700 leading-relaxed font-medium line-clamp-3">
                            "{m.description || `${business.businessName} experience.`}"
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="px-3.5 pb-3 text-[10px] text-amber-800 font-bold flex items-center justify-between">
                      <span>{m.type === 'video' ? '▶ Tap to Play Video' : '🔍 Tap to Expand'}</span>
                      <span className="text-stone-400 font-normal">#{idx + 1}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Lightbox / Video Player Modal */}
            {activeMediaIdx !== null && filteredMedia[activeMediaIdx] && (
              <div
                className="fixed inset-0 z-60 bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
                onClick={() => setActiveMediaIdx(null)}
              >
                <div
                  className="relative max-w-4xl w-full bg-stone-900 rounded-3xl overflow-hidden border border-stone-800 p-4 sm:p-6 space-y-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between text-white pb-2 border-b border-stone-800">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black uppercase text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded">
                        {filteredMedia[activeMediaIdx].type}
                      </span>
                      {filteredMedia[activeMediaIdx].category && (
                        <span className="text-stone-400 text-xs font-semibold">
                          {filteredMedia[activeMediaIdx].category}
                        </span>
                      )}
                      <span className="text-stone-500 text-xs">
                        ({activeMediaIdx + 1} of {filteredMedia.length})
                      </span>
                    </div>
                    <button
                      onClick={() => setActiveMediaIdx(null)}
                      className="p-1.5 rounded-full bg-stone-800 text-stone-300 hover:text-white cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Media Content Screen */}
                  <div className="relative max-h-[60vh] flex items-center justify-center rounded-2xl overflow-hidden bg-black">
                    {filteredMedia[activeMediaIdx].type === 'photo' ? (
                      <img
                        src={filteredMedia[activeMediaIdx].url}
                        alt="Full Preview"
                        className="max-h-[60vh] w-auto object-contain"
                      />
                    ) : (
                      <video
                        src={filteredMedia[activeMediaIdx].url}
                        controls
                        autoPlay
                        playsInline
                        className="max-h-[60vh] w-full rounded-xl"
                      />
                    )}

                    {/* Previous / Next Navigation Arrows */}
                    {activeMediaIdx > 0 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMediaIdx(activeMediaIdx - 1);
                        }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/90 text-white cursor-pointer"
                        title="Previous media"
                      >
                        <ChevronLeft className="w-6 h-6" />
                      </button>
                    )}
                    {activeMediaIdx < filteredMedia.length - 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMediaIdx(activeMediaIdx + 1);
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/90 text-white cursor-pointer"
                        title="Next media"
                      >
                        <ChevronRight className="w-6 h-6" />
                      </button>
                    )}
                  </div>

                  {/* MANDATED MINI DESCRIPTION DIRECTLY BENEATH FULLSCREEN MEDIA */}
                  <div className="bg-stone-800/90 p-4 rounded-2xl border border-stone-700 text-white space-y-1">
                    {filteredMedia[activeMediaIdx].title && (
                      <h4 className="text-sm font-bold text-amber-300">
                        {filteredMedia[activeMediaIdx].title}
                      </h4>
                    )}
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                      Experience Mini Description:
                    </span>
                    <p className="text-xs sm:text-sm text-stone-200 leading-relaxed font-medium">
                      "{filteredMedia[activeMediaIdx].description || business.businessName}"
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>


          {/* ============================================================ */}
          {/* SECTION 3: STARTING RATES                                    */}
          {/* ============================================================ */}
          <section id="section-starting-rates" className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-amber-100 text-amber-900 font-black text-xs flex items-center justify-center border border-amber-300">
                  3
                </span>
                <h3 className="text-lg font-extrabold text-stone-900">Starting Rates</h3>
              </div>
            </div>

            <div className="bg-gradient-to-r from-amber-50 via-amber-100/60 to-amber-50 p-5 rounded-2xl border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
              <div className="space-y-1">
                <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                  Published Experience Rate
                </span>
                <p className="text-2xl sm:text-3xl font-black text-stone-900">
                  {business.pricingCurrency === 'USD' ? (
                    <span>Starting from: $ {business.pricingAmount ? business.pricingAmount.toLocaleString() : '350'} (USD)</span>
                  ) : (
                    <span>Starting from: P {business.pricingAmount ? business.pricingAmount.toLocaleString() : '3,200'} (BWP)</span>
                  )}
                </p>
                <p className="text-xs text-stone-600">
                  Per person / per night inclusive of conservancy fees, meals, and daily guided safari excursions.
                </p>
              </div>

              <div className="shrink-0 bg-white px-4 py-2.5 rounded-xl border border-amber-200 shadow-xs text-center">
                <span className="text-[10px] font-bold text-stone-400 uppercase block">Selected Currency</span>
                <span className="text-sm font-extrabold text-amber-800">
                  {business.pricingCurrency || 'BWP'} Native Rate
                </span>
              </div>
            </div>
          </section>


          {/* ============================================================ */}
          {/* SECTION 4: DIRECT CONTACT (PHONE, WHATSAPP, EMAIL)           */}
          {/* ============================================================ */}
          <section id="section-direct-contact" className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-amber-100 text-amber-900 font-black text-xs flex items-center justify-center border border-amber-300">
                  4
                </span>
                <h3 className="text-lg font-extrabold text-stone-900">Direct Contact</h3>
              </div>
              <span className="text-xs font-bold text-stone-500">Official Channels</span>
            </div>

            <p className="text-xs text-stone-600">
              Connect directly with {business.businessName}'s reservations and front desk team. Select any configured channel below:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Phone Icon & Link */}
              {business.officeLine && (
                <div className="relative group">
                  <a
                    id="direct-contact-phone-link"
                    href={`tel:${business.officeLine.replace(/\s+/g, '')}`}
                    className="p-4 rounded-2xl bg-stone-50 hover:bg-amber-50 border border-stone-200 hover:border-amber-300 transition-all flex items-center gap-3 cursor-pointer shadow-xs"
                    title="Call us"
                  >
                    <div className="p-3 bg-amber-100 text-amber-900 rounded-xl group-hover:bg-amber-500 group-hover:text-stone-950 transition-colors">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                        Direct Phone
                      </span>
                      <span className="text-xs font-bold text-stone-900 truncate block">
                        {business.officeLine}
                      </span>
                    </div>
                  </a>
                  {/* Tooltip */}
                  <span className="hidden sm:block absolute -top-8 left-1/2 -translate-x-1/2 bg-stone-900 text-white text-[10px] font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-md">
                    Call us
                  </span>
                </div>
              )}

              {/* WhatsApp Icon & Link */}
              {business.whatsapp && cleanWhatsAppUrl && (
                <div className="relative group">
                  <a
                    id="direct-contact-whatsapp-link"
                    href={cleanWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-2xl bg-emerald-50/70 hover:bg-emerald-100/80 border border-emerald-200 hover:border-emerald-300 transition-all flex items-center gap-3 cursor-pointer shadow-xs"
                    title="Chat with us on WhatsApp"
                  >
                    <div className="p-3 bg-emerald-500 text-white rounded-xl group-hover:scale-105 transition-transform">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                        WhatsApp Chat
                      </span>
                      <span className="text-xs font-bold text-emerald-950 truncate block">
                        {business.whatsapp}
                      </span>
                    </div>
                  </a>
                  {/* Tooltip */}
                  <span className="hidden sm:block absolute -top-8 left-1/2 -translate-x-1/2 bg-stone-900 text-white text-[10px] font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-md">
                    Chat with us on WhatsApp
                  </span>
                </div>
              )}

              {/* Email Icon & Link */}
              {business.email && (
                <div className="relative group">
                  <a
                    id="direct-contact-email-link"
                    href={`mailto:${business.email}?subject=${encodeURIComponent(
                      `TourBots Booking & Inquiry for ${business.businessName}`
                    )}`}
                    className="p-4 rounded-2xl bg-stone-50 hover:bg-blue-50 border border-stone-200 hover:border-blue-300 transition-all flex items-center gap-3 cursor-pointer shadow-xs"
                    title="Send us an email"
                  >
                    <div className="p-3 bg-blue-100 text-blue-900 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                        Official Email
                      </span>
                      <span className="text-xs font-bold text-stone-900 truncate block">
                        {business.email}
                      </span>
                    </div>
                  </a>
                  {/* Tooltip */}
                  <span className="hidden sm:block absolute -top-8 left-1/2 -translate-x-1/2 bg-stone-900 text-white text-[10px] font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-md">
                    Send us an email
                  </span>
                </div>
              )}
            </div>

            {/* Fallback if no contact methods are configured */}
            {!business.officeLine && !business.whatsapp && !business.email && (
              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 text-xs text-stone-500 text-center">
                Contact channels are being verified by management. Please use the Operator Messenger below.
              </div>
            )}
          </section>


          {/* ============================================================ */}
          {/* SECTION 5: EMERGENCY & GUEST ASSISTANCE (ACCORDION)          */}
          {/* ============================================================ */}
          <EmergencyAssistanceAccordion
            business={business}
            isOpen={isEmergencyOpen}
            onToggle={() => setIsEmergencyOpen(!isEmergencyOpen)}
          />


          {/* ============================================================ */}
          {/* SECTION 6: MESSAGES (CUSTOMER-TO-BUSINESS CHAT & AUTO-REPLY) */}
          {/* ============================================================ */}
          <section id="section-messages-chat" className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-amber-100 text-amber-900 font-black text-xs flex items-center justify-center border border-amber-300">
                  6
                </span>
                <h3 className="text-lg font-extrabold text-stone-900">Messages</h3>
              </div>
              <span className="text-xs text-stone-500 font-bold">Standard Guest Inquiries</span>
            </div>

            <div className="bg-stone-50 rounded-3xl p-5 border border-stone-200 space-y-4">
              {/* Chat Feed */}
              <div className="bg-white rounded-2xl p-4 border border-stone-200 h-56 overflow-y-auto space-y-3">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'guest' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs ${
                        msg.sender === 'guest'
                          ? 'bg-amber-600 text-stone-950 font-bold'
                          : 'bg-stone-100 text-stone-900 border border-stone-200'
                      }`}
                    >
                      <p>{msg.text}</p>
                    </div>
                    <span className="text-[10px] text-stone-400 px-2 mt-0.5">{msg.time}</span>
                  </div>
                ))}

                {isOperatorTyping && (
                  <div className="flex items-center gap-2 text-stone-400 text-xs italic">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" />
                    <span>{business.businessName} hospitality desk is replying...</span>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendChatMessage} className="flex gap-2">
                <input
                  id="chat-input-text"
                  type="text"
                  placeholder={`Ask ${business.businessName} about availability, transfers, or special requests...`}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 py-2.5 px-4 bg-white border border-stone-200 rounded-xl text-xs text-stone-800 font-medium focus:outline-none focus:border-amber-500"
                />
                <button
                  id="chat-send-btn"
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-stone-950 font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" /> Send
                </button>
              </form>
            </div>
          </section>


          {/* ============================================================ */}
          {/* SECTION 7: BOOK NOW (ACCORDION)                              */}
          {/* ============================================================ */}
          <BookNowAccordion
            business={business}
            tourGuides={tourGuides}
            isOpen={isBookNowOpen}
            onToggle={() => setIsBookNowOpen(!isBookNowOpen)}
            onBookingConfirmed={onBookingConfirmed}
          />


          {/* ============================================================ */}
          {/* SECTION 8: RATE STAY & GUIDE (ACCORDION)                     */}
          {/* ============================================================ */}
          <RateStayGuideAccordion
            business={business}
            tourGuides={tourGuides}
            isOpen={isRateStayOpen}
            onToggle={() => setIsRateStayOpen(!isRateStayOpen)}
          />

        </div>
      </div>
    </div>
  );
};
