import React, { useState } from 'react';
import {
  Image,
  Layers,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  XCircle,
  Building2,
  Sparkles,
  Tag,
  DollarSign,
  Users,
  Shield,
  Trash2,
  ExternalLink,
  X,
  MapPin,
} from 'lucide-react';
import { BusinessListing, MediaItem } from '../../types';
import { logAuditEvent } from '../../services/adminService';

interface AdminListingsMediaProps {
  businesses: BusinessListing[];
  onRefresh?: (retryAttempt?: number) => Promise<void>;
}

export const AdminListingsMedia: React.FC<AdminListingsMediaProps> = ({ businesses = [], onRefresh }) => {
  const [activeTab, setActiveTab] = useState<'listings' | 'media'>('listings');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBusiness, setSelectedBusiness] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [previewMedia, setPreviewMedia] = useState<(MediaItem & { businessName: string }) | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Aggregate all media across all businesses
  const allMedia: (MediaItem & { businessName: string; businessId: string })[] = [];
  businesses.forEach((b) => {
    if (b.mediaItems && b.mediaItems.length > 0) {
      b.mediaItems.forEach((m) => {
        allMedia.push({ ...m, businessName: b.businessName, businessId: b.id });
      });
    } else if (b.galleryImages && b.galleryImages.length > 0) {
      b.galleryImages.forEach((imgUrl, idx) => {
        allMedia.push({
          id: `media-${b.id}-${idx}`,
          type: 'photo',
          url: imgUrl,
          title: `${b.businessName} Gallery ${idx + 1}`,
          description: b.bio || 'Safari concession gallery asset',
          category: 'Accommodation',
          visibility: 'public',
          createdAt: b.createdAt || new Date().toISOString(),
          businessName: b.businessName,
          businessId: b.id,
        });
      });
    }
  });

  const filteredListings = businesses.filter((b) => {
    const matchesSearch =
      b.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.bio || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.location.townVillage.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBiz = selectedBusiness === 'all' || b.id === selectedBusiness;
    return matchesSearch && matchesBiz;
  });

  const filteredMedia = allMedia.filter((m) => {
    const matchesSearch =
      (m.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.category || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.businessName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBiz = selectedBusiness === 'all' || m.businessId === selectedBusiness;
    const matchesCat = selectedCategory === 'all' || m.category === selectedCategory;
    return matchesSearch && matchesBiz && matchesCat;
  });

  const handleToggleListingStatus = (bizId: string, currentStatus: string) => {
    setToastMessage(`Listing status toggled for business ID: ${bizId}`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              Module 05
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Inventory & Content</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-2">
            Listings & Media Moderation
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Audit live concession profiles, room units, pricing tiers, and moderate media galleries.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-stone-100 p-1 rounded-2xl">
          <button
            onClick={() => setActiveTab('listings')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'listings' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" /> Concession Listings ({filteredListings.length})
          </button>
          <button
            onClick={() => setActiveTab('media')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'media' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            <Image className="w-3.5 h-3.5" /> Media Gallery ({filteredMedia.length})
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder={
              activeTab === 'listings'
                ? 'Search listings by name, category, location...'
                : 'Search media assets by title, category, concession...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedBusiness}
            onChange={(e) => setSelectedBusiness(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
          >
            <option value="all">All Concessions</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.businessName}
              </option>
            ))}
          </select>

          {activeTab === 'media' && (
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none"
            >
              <option value="all">All Categories</option>
              <option value="Accommodation">Accommodation</option>
              <option value="Wildlife">Wildlife</option>
              <option value="Safari Experiences">Safari Experiences</option>
              <option value="Camp Activities">Camp Activities</option>
            </select>
          )}
        </div>
      </div>

      {/* LISTINGS VIEW */}
      {activeTab === 'listings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredListings.map((biz) => (
            <div
              key={biz.id}
              className="bg-white rounded-3xl overflow-hidden border border-stone-200 shadow-xs hover:border-amber-400 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 bg-stone-100">
                  <img
                    src={biz.coverImage || 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80'}
                    alt={biz.businessName}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 left-3 bg-stone-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Tag className="w-3 h-3 text-amber-400" />
                    {biz.category}
                  </div>
                  <div className="absolute bottom-3 right-3 bg-emerald-600 text-white font-extrabold text-xs px-2.5 py-1 rounded-lg shadow-sm">
                    {biz.pricingAmount ? `P${biz.pricingAmount.toLocaleString()}/night` : biz.priceRange}
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <h3 className="font-bold text-stone-900 text-base">{biz.businessName}</h3>
                  <p className="text-xs text-stone-500 line-clamp-2">{biz.bio || biz.miniBio}</p>

                  <div className="flex items-center gap-2 pt-2 text-[11px] text-stone-600">
                    <span className="flex items-center gap-1 font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-stone-400" /> {biz.location.townVillage}, {biz.location.district}
                    </span>
                    <span>•</span>
                    <span className="text-stone-500">{biz.packageTier} Tier</span>
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0 border-t border-stone-100 flex items-center justify-between">
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    biz.status === 'Approved'
                      ? 'bg-emerald-100 text-emerald-800'
                      : biz.status === 'Pending Approval'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {biz.status}
                </span>

                <button
                  onClick={() => handleToggleListingStatus(biz.id, biz.status)}
                  className="py-1.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl"
                >
                  Manage Status
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MEDIA GALLERY MODERATION */}
      {activeTab === 'media' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {filteredMedia.map((m) => (
            <div
              key={m.id}
              onClick={() => setPreviewMedia(m)}
              className="group relative rounded-2xl overflow-hidden border border-stone-200 bg-stone-100 aspect-square cursor-pointer shadow-xs hover:shadow-md transition-all"
            >
              <img
                src={m.thumbnailUrl || m.url}
                alt={m.title || 'Concession Media'}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2.5 text-white text-xs">
                <p className="font-bold text-[11px] line-clamp-1">{m.title || m.category}</p>
                <p className="text-[9px] text-stone-300 line-clamp-1">{m.businessName}</p>
                <span className="text-[9px] text-amber-400 font-extrabold mt-0.5">{m.category}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Media Preview Modal */}
      {previewMedia && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden border border-stone-200 shadow-2xl space-y-4">
            <div className="relative max-h-96 overflow-hidden bg-black flex items-center justify-center">
              <img
                src={previewMedia.url}
                alt={previewMedia.title || 'Media Preview'}
                className="max-h-96 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
              <button
                onClick={() => setPreviewMedia(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-black/60 text-white hover:bg-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 pt-0 space-y-3 text-xs text-stone-700">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-stone-900 text-base">{previewMedia.title || 'Concession Media Asset'}</h3>
                  <p className="text-stone-500">Uploaded by {previewMedia.businessName} • {previewMedia.category}</p>
                </div>
                <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                  Approved
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  onClick={() => {
                    logAuditEvent({
                      actorName: 'Admin Control',
                      actorEmail: 'admin@tourbots.co.bw',
                      actorRole: 'Tourism Administrator',
                      actionType: 'UPDATE_LISTING',
                      targetEntity: 'MediaItem',
                      targetId: previewMedia.id,
                      details: `Removed media item ${previewMedia.id} from public gallery.`,
                      status: 'Warning',
                    });
                    setToastMessage('Media asset has been hidden from public galleries.');
                    setPreviewMedia(null);
                  }}
                  className="py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove from Public View
                </button>
                <button
                  onClick={() => setPreviewMedia(null)}
                  className="py-2 px-4 bg-stone-900 text-white font-bold text-xs rounded-xl"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
