import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Image as ImageIcon,
  Video,
  Upload,
  Trash2,
  Edit3,
  Star,
  Eye,
  EyeOff,
  Filter,
  Search,
  Plus,
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  Info,
  Film,
  FileCheck,
  RefreshCw,
} from 'lucide-react';
import { BusinessListing, MediaItem, MediaCategory } from '../../types';
import { updateBusinessMediaItems, getBusinesses } from '../../services/firestoreService';

export const MEDIA_CATEGORIES: MediaCategory[] = [
  'Accommodation',
  'Rooms',
  'Wildlife',
  'Safari Experiences',
  'Game Drives',
  'Walking Safaris',
  'Mokoro Excursions',
  'Boat Cruises',
  'Cultural Experiences',
  'Food and Dining',
  'Wellness and Spa',
  'Camp Activities',
  'Tour Guides',
  'Scenic Flights',
  'Special Events',
  'Other',
];

interface MediaGalleryProps {
  businesses?: BusinessListing[];
  currentBusiness?: BusinessListing;
  onMediaUpdated?: () => void;
}

export const MediaGallery: React.FC<MediaGalleryProps> = ({
  businesses = [],
  currentBusiness,
  onMediaUpdated,
}) => {
  // Determine active business
  const business = useMemo(() => {
    if (currentBusiness) return currentBusiness;
    if (businesses && businesses.length > 0) return businesses[0];
    return null;
  }, [currentBusiness, businesses]);

  const businessId = business?.id || 'biz-001';
  const businessName = business?.businessName || 'Chobe Riverfront Game Lodge';

  // Local media items state
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Filters & Search
  const [filterType, setFilterType] = useState<'all' | 'photo' | 'video'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedVisibility, setSelectedVisibility] = useState<'all' | 'public' | 'private'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modal State for Upload / Edit
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [modalType, setModalType] = useState<'photo' | 'video'>('photo');
  const [modalTitle, setModalTitle] = useState<string>('');
  const [modalDescription, setModalDescription] = useState<string>('');
  const [modalCategory, setModalCategory] = useState<MediaCategory>('Safari Experiences');
  const [modalVisibility, setModalVisibility] = useState<'public' | 'private'>('public');
  const [modalFeatured, setModalFeatured] = useState<boolean>(false);
  const [modalUrl, setModalUrl] = useState<string>('');
  const [modalThumbnailUrl, setModalThumbnailUrl] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  // Lightbox / Fullscreen Preview Modal
  const [previewMedia, setPreviewMedia] = useState<MediaItem | null>(null);
  const [isPlayingVideo, setIsPlayingVideo] = useState<boolean>(false);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);

  // Load media items from business or fallback
  useEffect(() => {
    if (business && business.mediaItems && business.mediaItems.length > 0) {
      setMediaItems(business.mediaItems);
    } else {
      // Default fallback media with required descriptions and videos
      const initial: MediaItem[] = [
        {
          id: 'm-1',
          type: 'photo',
          title: 'Chobe Riverfront Sunset',
          url: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80',
          description: 'Guests enjoying a sunset boat cruise while observing wildlife along the riverbanks.',
          category: 'Boat Cruises',
          visibility: 'public',
          featured: true,
          order: 1,
          format: 'jpg',
          createdAt: '2026-01-01',
        },
        {
          id: 'm-2',
          type: 'video',
          title: 'Traditional Cultural Dance Evening',
          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
          thumbnailUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
          description: 'Guests enjoying an evening cultural performance featuring traditional Botswana music and dance.',
          category: 'Cultural Experiences',
          visibility: 'public',
          featured: true,
          order: 2,
          format: 'mp4',
          createdAt: '2026-01-02',
        },
        {
          id: 'm-3',
          type: 'photo',
          title: 'Sunrise Game Drive Lions Pride',
          url: 'https://images.unsplash.com/photo-1534188753412-3e26d0d618d6?auto=format&fit=crop&w=800&q=80',
          description: 'Our guests encountered a pride of lions during a sunrise safari in the Okavango Delta.',
          category: 'Game Drives',
          visibility: 'public',
          featured: true,
          order: 3,
          format: 'jpg',
          createdAt: '2026-01-03',
        },
        {
          id: 'm-4',
          type: 'photo',
          title: 'Luxury River Lodge Dining Deck',
          url: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=800&q=80',
          description: 'Open-air riverside dining terrace offering fine cuisine with breathtaking views of the Chobe river channel.',
          category: 'Food and Dining',
          visibility: 'public',
          featured: false,
          order: 4,
          format: 'jpg',
          createdAt: '2026-01-04',
        },
        {
          id: 'm-5',
          type: 'video',
          title: 'Elephants River Crossing Safari',
          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
          thumbnailUrl: 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=800&q=80',
          description: 'Spectacular footage of a breeding herd of elephants crossing the Chobe river channels at golden hour.',
          category: 'Wildlife',
          visibility: 'public',
          featured: false,
          order: 5,
          format: 'mp4',
          createdAt: '2026-01-05',
        },
        {
          id: 'm-6',
          type: 'photo',
          title: 'Private Eco-Solar Safari Suite',
          url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
          description: 'Spacious solar-powered thatched chalet with private plunge pool overlooking the active waterhole.',
          category: 'Rooms',
          visibility: 'public',
          featured: false,
          order: 6,
          format: 'jpg',
          createdAt: '2026-01-06',
        },
      ];
      setMediaItems(initial);
    }
  }, [business]);

  // Toast Helper
  const showToast = (message: string) => {
    setSuccessToast(message);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  // Save changes to Firebase / Local state
  const saveMediaChanges = async (newMediaList: MediaItem[]) => {
    setMediaItems(newMediaList);
    setIsLoading(true);
    try {
      await updateBusinessMediaItems(businessId, newMediaList);
      if (onMediaUpdated) onMediaUpdated();
    } catch (e) {
      console.warn('Error syncing media:', e);
    } finally {
      setIsLoading(false);
    }
  };

  // Reorder Handler: Featured first, then by order index
  const sortedMediaItems = useMemo(() => {
    return [...mediaItems].sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return (a.order || 0) - (b.order || 0);
    });
  }, [mediaItems]);

  // Filtered & Searched media items
  const filteredMediaItems = useMemo(() => {
    return sortedMediaItems.filter((item) => {
      // Type filter
      if (filterType !== 'all' && item.type !== filterType) return false;
      // Category filter
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      // Visibility filter
      if (selectedVisibility !== 'all' && (item.visibility || 'public') !== selectedVisibility) return false;
      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = (item.title || '').toLowerCase().includes(q);
        const descMatch = (item.description || '').toLowerCase().includes(q);
        const catMatch = (item.category || '').toLowerCase().includes(q);
        return titleMatch || descMatch || catMatch;
      }
      return true;
    });
  }, [sortedMediaItems, filterType, selectedCategory, selectedVisibility, searchQuery]);

  // Open Modal for New Upload
  const handleOpenUpload = (type: 'photo' | 'video' = 'photo') => {
    setEditingItem(null);
    setModalType(type);
    setModalTitle('');
    setModalDescription('');
    setModalCategory('Safari Experiences');
    setModalVisibility('public');
    setModalFeatured(false);
    setModalUrl(
      type === 'photo'
        ? 'https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=800&q=80'
        : 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
    );
    setModalThumbnailUrl('');
    setFormError(null);
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEdit = (item: MediaItem) => {
    setEditingItem(item);
    setModalType(item.type);
    setModalTitle(item.title || '');
    setModalDescription(item.description || '');
    setModalCategory(item.category || 'Safari Experiences');
    setModalVisibility(item.visibility || 'public');
    setModalFeatured(item.featured || false);
    setModalUrl(item.url);
    setModalThumbnailUrl(item.thumbnailUrl || '');
    setFormError(null);
    setIsModalOpen(true);
  };

  // Handle Local File Selection (JPG, PNG, WEBP, MP4, MOV, WEBM)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check type
    const isVideo = file.type.startsWith('video/') || file.name.endsWith('.mov') || file.name.endsWith('.mp4') || file.name.endsWith('.webm');
    const isImage = file.type.startsWith('image/') || file.name.endsWith('.jpg') || file.name.endsWith('.jpeg') || file.name.endsWith('.png') || file.name.endsWith('.webp');

    if (!isVideo && !isImage) {
      setFormError('Unsupported file format. Supported: JPG, JPEG, PNG, WEBP for photos; MP4, MOV, WEBM for videos.');
      return;
    }

    setFormError(null);
    setModalType(isVideo ? 'video' : 'photo');

    // Default title from file name if blank
    if (!modalTitle) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setModalTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    }

    // Convert file to local preview data URL
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setModalUrl(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // Form Submit (Create or Update)
  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate Required Mini Description
    if (!modalDescription.trim()) {
      setFormError('A short mini description is required for every photo or video.');
      return;
    }

    if (!modalUrl.trim()) {
      setFormError('Please provide a media file or URL.');
      return;
    }

    let updatedList: MediaItem[];

    if (editingItem) {
      // Edit existing
      updatedList = mediaItems.map((item) => {
        if (item.id === editingItem.id) {
          return {
            ...item,
            type: modalType,
            title: modalTitle.trim() || (modalType === 'photo' ? 'Safari Photo' : 'Safari Video'),
            description: modalDescription.trim(),
            category: modalCategory,
            visibility: modalVisibility,
            featured: modalFeatured,
            url: modalUrl.trim(),
            thumbnailUrl: modalThumbnailUrl.trim() || undefined,
            updatedAt: new Date().toISOString(),
          };
        }
        return item;
      });
      showToast('Media asset and description updated successfully.');
    } else {
      // Create new
      const newItem: MediaItem = {
        id: 'media-' + Date.now(),
        type: modalType,
        title: modalTitle.trim() || (modalType === 'photo' ? 'Safari Photo' : 'Safari Video'),
        description: modalDescription.trim(),
        category: modalCategory,
        visibility: modalVisibility,
        featured: modalFeatured,
        order: mediaItems.length + 1,
        url: modalUrl.trim(),
        thumbnailUrl: modalThumbnailUrl.trim() || undefined,
        format: modalType === 'video' ? 'mp4' : 'jpg',
        createdAt: new Date().toISOString(),
      };
      updatedList = [newItem, ...mediaItems];
      showToast(`New ${modalType} added to lodge gallery successfully.`);
    }

    await saveMediaChanges(updatedList);
    setIsModalOpen(false);
  };

  // Delete Media Item
  const handleDeleteItem = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to remove this media asset from your gallery?')) {
      return;
    }
    const updated = mediaItems.filter((m) => m.id !== id);
    await saveMediaChanges(updated);
    showToast('Media item deleted.');
  };

  // Toggle Featured status directly
  const handleToggleFeatured = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = mediaItems.map((item) => {
      if (item.id === id) {
        return { ...item, featured: !item.featured };
      }
      return item;
    });
    await saveMediaChanges(updated);
    showToast('Featured status updated.');
  };

  // Toggle Visibility directly
  const handleToggleVisibility = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = mediaItems.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          visibility: (item.visibility === 'private' ? 'public' : 'private') as 'public' | 'private',
        };
      }
      return item;
    });
    await saveMediaChanges(updated);
    showToast('Visibility updated.');
  };

  // Move Item Up / Down (Reorder)
  const handleMoveOrder = async (index: number, direction: 'up' | 'down', e: React.MouseEvent) => {
    e.stopPropagation();
    const newItems = [...sortedMediaItems];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;

    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;

    // Re-assign order indices
    const normalized = newItems.map((item, idx) => ({ ...item, order: idx + 1 }));
    await saveMediaChanges(normalized);
  };

  // Quick Description Templates
  const handleApplyDescriptionPreset = (desc: string) => {
    setModalDescription(desc);
  };

  return (
    <div id="media-asset-manager" className="space-y-6 animate-fade-in pb-16">
      {/* Toast Notification */}
      {successToast && (
        <div
          id="media-toast-notification"
          role="alert"
          className="fixed top-20 right-5 z-50 bg-stone-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-amber-500/50 flex items-center gap-3 text-xs font-semibold animate-bounce"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Main Header Banner */}
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded-md border border-amber-400/20">
              Media Asset Manager
            </span>
            <span className="text-xs text-stone-400 font-mono">
              {businessName}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Customer-Facing Visual Content Hub
          </h2>
          <p className="text-xs text-stone-400 max-w-2xl leading-relaxed">
            Central repository for all high-resolution photos and video clips. Every asset displays an informative mini description beneath it to give tourists vivid context of your lodge, wildlife encounters, and safari excursions.
          </p>
        </div>

        {/* Upload Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            id="btn-upload-photo"
            onClick={() => handleOpenUpload('photo')}
            className="py-2.5 px-4 bg-amber-600 hover:bg-amber-500 active:scale-95 text-stone-950 font-bold text-xs rounded-xl shadow flex items-center gap-2 transition-all cursor-pointer"
          >
            <ImageIcon className="w-4 h-4" /> + Upload Photo
          </button>

          <button
            id="btn-upload-video"
            onClick={() => handleOpenUpload('video')}
            className="py-2.5 px-4 bg-teal-600 hover:bg-teal-500 active:scale-95 text-white font-bold text-xs rounded-xl shadow flex items-center gap-2 transition-all cursor-pointer"
          >
            <Video className="w-4 h-4" /> + Upload Video
          </button>
        </div>
      </div>

      {/* Filter, Search & Category Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Media Type Tabs */}
          <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl text-xs font-bold">
            <button
              id="filter-all"
              onClick={() => setFilterType('all')}
              className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                filterType === 'all'
                  ? 'bg-white text-stone-950 shadow-xs'
                  : 'text-stone-600 hover:text-stone-950'
              }`}
            >
              All Assets ({sortedMediaItems.length})
            </button>
            <button
              id="filter-photos"
              onClick={() => setFilterType('photo')}
              className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                filterType === 'photo'
                  ? 'bg-white text-stone-950 shadow-xs'
                  : 'text-stone-600 hover:text-stone-950'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 text-amber-600" /> Photos (
              {sortedMediaItems.filter((m) => m.type === 'photo').length})
            </button>
            <button
              id="filter-videos"
              onClick={() => setFilterType('video')}
              className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                filterType === 'video'
                  ? 'bg-white text-stone-950 shadow-xs'
                  : 'text-stone-600 hover:text-stone-950'
              }`}
            >
              <Video className="w-3.5 h-3.5 text-teal-600" /> Videos (
              {sortedMediaItems.filter((m) => m.type === 'video').length})
            </button>
          </div>

          {/* Search Bar & Visibility Filter */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Category Dropdown */}
            <div className="flex items-center gap-1.5 bg-stone-50 px-3 py-1.5 rounded-xl border border-stone-200 text-xs">
              <Filter className="w-3.5 h-3.5 text-stone-400" />
              <select
                id="select-media-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-transparent text-stone-800 font-semibold focus:outline-none cursor-pointer"
              >
                <option value="all">All Categories</option>
                {MEDIA_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Visibility Dropdown */}
            <div className="flex items-center gap-1.5 bg-stone-50 px-3 py-1.5 rounded-xl border border-stone-200 text-xs">
              <Eye className="w-3.5 h-3.5 text-stone-400" />
              <select
                id="select-media-visibility"
                value={selectedVisibility}
                onChange={(e) => setSelectedVisibility(e.target.value as any)}
                className="bg-transparent text-stone-800 font-semibold focus:outline-none cursor-pointer"
              >
                <option value="all">All Visibility</option>
                <option value="public">Public (Tourist Facing)</option>
                <option value="private">Private (Staff Internal)</option>
              </select>
            </div>

            {/* Search Input */}
            <div className="relative min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="input-media-search"
                type="text"
                placeholder="Search titles & descriptions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Media Asset Cards Grid with Mini Descriptions directly beneath each media item */}
      {filteredMediaItems.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-stone-300 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
            <ImageIcon className="w-7 h-7" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="font-bold text-stone-900 text-base">No media assets found</h3>
            <p className="text-xs text-stone-500">
              No photos or videos match your current filter criteria. Upload high-definition photos or video clips with engaging tourist descriptions.
            </p>
          </div>
          <div className="flex justify-center gap-2 pt-2">
            <button
              onClick={() => handleOpenUpload('photo')}
              className="py-2 px-4 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs rounded-xl shadow cursor-pointer"
            >
              Upload Photo
            </button>
            <button
              onClick={() => handleOpenUpload('video')}
              className="py-2 px-4 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-xl shadow cursor-pointer"
            >
              Upload Video
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMediaItems.map((item, index) => (
            <div
              key={item.id || index}
              id={`media-card-${item.id}`}
              className="bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
            >
              {/* Media Visual Preview Container */}
              <div>
                <div
                  className="relative h-56 w-full bg-stone-950 overflow-hidden cursor-pointer"
                  onClick={() => setPreviewMedia(item)}
                >
                  {item.type === 'photo' ? (
                    <img
                      src={item.url}
                      alt={item.title || 'Lodge Media'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="relative w-full h-full">
                      {item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title || 'Video preview'}
                          className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <video
                          src={item.url}
                          preload="metadata"
                          className="w-full h-full object-cover opacity-80"
                        />
                      )}
                      {/* Video Play Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors">
                        <div className="w-12 h-12 rounded-full bg-teal-500/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <Play className="w-6 h-6 fill-white ml-0.5" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Top Badges */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                    <div className="flex items-center gap-1.5">
                      {/* Type Badge */}
                      <span
                        className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs ${
                          item.type === 'video'
                            ? 'bg-teal-600 text-white'
                            : 'bg-stone-900/80 text-amber-300'
                        }`}
                      >
                        {item.type === 'video' ? '🎬 Video' : '📷 Photo'}
                      </span>

                      {/* Featured Badge */}
                      {item.featured && (
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-500 text-stone-950 shadow-xs flex items-center gap-1">
                          <Star className="w-3 h-3 fill-stone-950" /> Featured
                        </span>
                      )}
                    </div>

                    {/* Visibility Pill */}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs ${
                        item.visibility === 'private'
                          ? 'bg-rose-950/80 text-rose-200 border border-rose-800'
                          : 'bg-stone-900/80 text-emerald-300'
                      }`}
                    >
                      {item.visibility === 'private' ? '🔒 Private' : '🌐 Public'}
                    </span>
                  </div>

                  {/* Category Chip (Bottom Left of Media) */}
                  <div className="absolute bottom-2.5 left-2.5 pointer-events-none">
                    <span className="text-[10px] font-bold bg-black/70 backdrop-blur-xs text-stone-200 px-2.5 py-1 rounded-lg border border-white/10">
                      {item.category || 'Safari Experience'}
                    </span>
                  </div>
                </div>

                {/* Content Section with Mini Description directly beneath media */}
                <div className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-extrabold text-stone-900 text-sm leading-snug">
                      {item.title || 'Untitled Safari Asset'}
                    </h4>
                    <span className="text-[10px] font-mono text-stone-400 shrink-0">
                      #{index + 1}
                    </span>
                  </div>

                  {/* MANDATED MINI DESCRIPTION DIRECTLY BENEATH MEDIA */}
                  <div className="bg-stone-50 p-3 rounded-xl border border-stone-200/80">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block mb-1 flex items-center gap-1">
                      <Info className="w-3 h-3 text-amber-600" /> Mini Description
                    </span>
                    <p className="text-xs text-stone-700 leading-relaxed font-medium">
                      "{item.description}"
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="p-4 pt-0 border-t border-stone-100 flex items-center justify-between gap-2 text-xs">
                {/* Reorder Buttons */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => handleMoveOrder(index, 'up', e)}
                    disabled={index === 0}
                    className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-600 disabled:opacity-30 cursor-pointer"
                    title="Move earlier"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleMoveOrder(index, 'down', e)}
                    disabled={index === filteredMediaItems.length - 1}
                    className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-600 disabled:opacity-30 cursor-pointer"
                    title="Move later"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Primary Management Actions */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={(e) => handleToggleFeatured(item.id, e)}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      item.featured
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
                    }`}
                    title={item.featured ? 'Unset Featured' : 'Mark as Featured'}
                  >
                    <Star className={`w-3.5 h-3.5 ${item.featured ? 'fill-amber-500 text-amber-500' : ''}`} />
                  </button>

                  <button
                    onClick={(e) => handleToggleVisibility(item.id, e)}
                    className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer"
                    title={item.visibility === 'private' ? 'Make Public' : 'Make Private'}
                  >
                    {item.visibility === 'private' ? (
                      <EyeOff className="w-3.5 h-3.5 text-rose-600" />
                    ) : (
                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                    )}
                  </button>

                  <button
                    id={`btn-edit-media-${item.id}`}
                    onClick={() => handleOpenEdit(item)}
                    className="py-1.5 px-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-stone-600" /> Edit
                  </button>

                  <button
                    id={`btn-delete-media-${item.id}`}
                    onClick={(e) => handleDeleteItem(item.id, e)}
                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                    title="Delete media"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload & Edit Media Modal */}
      {isModalOpen && (
        <div
          id="media-upload-modal"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-5 border border-stone-200 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 font-black flex items-center justify-center border border-amber-300">
                  {modalType === 'video' ? <Video className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
                </span>
                <div>
                  <h3 className="font-extrabold text-stone-900 text-lg">
                    {editingItem ? 'Edit Media & Description' : 'Upload Customer-Facing Media'}
                  </h3>
                  <p className="text-xs text-stone-500">
                    Supports Photos (JPG, JPEG, PNG, WEBP) and Videos (MP4, MOV, WEBM)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveModal} className="space-y-4 text-xs">
              {/* Media Type Selector */}
              <div className="space-y-1.5">
                <label className="font-bold text-stone-700 block">Media Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setModalType('photo')}
                    className={`py-2.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                      modalType === 'photo'
                        ? 'bg-amber-500 text-stone-950 border-amber-500 shadow-sm'
                        : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200'
                    }`}
                  >
                    <ImageIcon className="w-4 h-4" /> Photograph (JPG, PNG, WEBP)
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalType('video')}
                    className={`py-2.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                      modalType === 'video'
                        ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                        : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200'
                    }`}
                  >
                    <Video className="w-4 h-4" /> Video (MP4, MOV, WEBM)
                  </button>
                </div>
              </div>

              {/* File Input & URL */}
              <div className="space-y-2">
                <label className="font-bold text-stone-700 block">
                  Select Local File or Enter Media URL
                </label>
                <div className="border-2 border-dashed border-stone-300 hover:border-amber-500 rounded-2xl p-4 text-center bg-stone-50 transition-colors">
                  <input
                    type="file"
                    id="media-file-upload-input"
                    accept={
                      modalType === 'photo'
                        ? 'image/jpeg,image/png,image/webp,image/jpg'
                        : 'video/mp4,video/quicktime,video/webm'
                    }
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="media-file-upload-input"
                    className="cursor-pointer flex flex-col items-center justify-center gap-1.5"
                  >
                    <Upload className="w-6 h-6 text-amber-600" />
                    <span className="font-bold text-stone-800">
                      Click to choose {modalType === 'photo' ? 'a photo' : 'a video'} from device
                    </span>
                    <span className="text-[10px] text-stone-400">
                      {modalType === 'photo' ? 'JPG, JPEG, PNG, WEBP' : 'MP4, MOV, WEBM'}
                    </span>
                  </label>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-stone-400 uppercase">Or Media Source URL:</span>
                  <input
                    type="url"
                    value={modalUrl}
                    onChange={(e) => setModalUrl(e.target.value)}
                    placeholder={
                      modalType === 'photo'
                        ? 'https://images.unsplash.com/...'
                        : 'https://example.com/safari-video.mp4'
                    }
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Title */}
              <div className="space-y-1">
                <label className="font-bold text-stone-700 block">Media Title</label>
                <input
                  type="text"
                  value={modalTitle}
                  onChange={(e) => setModalTitle(e.target.value)}
                  placeholder="e.g. Sunset Chobe Riverboat Cruise"
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Mini Description (REQUIRED) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-stone-900 block flex items-center gap-1">
                    Short Description <span className="text-rose-500 font-black">* (Required)</span>
                  </label>
                  <span className="text-[10px] text-stone-400">
                    Appears directly beneath the media item
                  </span>
                </div>

                <textarea
                  required
                  rows={3}
                  value={modalDescription}
                  onChange={(e) => setModalDescription(e.target.value)}
                  placeholder="Describe the event, activity, location, or experience shown in the media for tourists..."
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
                />

                {/* Example Presets */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-stone-400 uppercase">
                    Sample Mini Description Presets:
                  </span>
                  <div className="flex flex-col gap-1 text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        handleApplyDescriptionPreset(
                          'Our guests encountered a pride of lions during a sunrise safari in the Okavango Delta.'
                        )
                      }
                      className="text-left p-1.5 bg-stone-100 hover:bg-amber-100 rounded-lg text-stone-700 transition-colors cursor-pointer"
                    >
                      🦁 "Our guests encountered a pride of lions during a sunrise safari in the Okavango Delta."
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleApplyDescriptionPreset(
                          'Guests enjoying an evening cultural performance featuring traditional Botswana music and dance.'
                        )
                      }
                      className="text-left p-1.5 bg-stone-100 hover:bg-amber-100 rounded-lg text-stone-700 transition-colors cursor-pointer"
                    >
                      🎶 "Guests enjoying an evening cultural performance featuring traditional Botswana music and dance."
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleApplyDescriptionPreset(
                          'Guests enjoying a sunset boat cruise while observing wildlife along the riverbanks.'
                        )
                      }
                      className="text-left p-1.5 bg-stone-100 hover:bg-amber-100 rounded-lg text-stone-700 transition-colors cursor-pointer"
                    >
                      ⛵ "Guests enjoying a sunset boat cruise while observing wildlife along the riverbanks."
                    </button>
                  </div>
                </div>
              </div>

              {/* Category & Visibility Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {/* Category */}
                <div className="space-y-1">
                  <label className="font-bold text-stone-700 block">Category</label>
                  <select
                    value={modalCategory}
                    onChange={(e) => setModalCategory(e.target.value as MediaCategory)}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    {MEDIA_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Visibility */}
                <div className="space-y-1">
                  <label className="font-bold text-stone-700 block">Visibility</label>
                  <select
                    value={modalVisibility}
                    onChange={(e) => setModalVisibility(e.target.value as any)}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="public">Public (Visible in Tourist Gallery)</option>
                    <option value="private">Private (Internal Lodge Records)</option>
                  </select>
                </div>
              </div>

              {/* Featured Checkbox */}
              <div className="flex items-center gap-2 pt-1 bg-amber-50 p-3 rounded-xl border border-amber-200">
                <input
                  type="checkbox"
                  id="checkbox-modal-featured"
                  checked={modalFeatured}
                  onChange={(e) => setModalFeatured(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
                />
                <label
                  htmlFor="checkbox-modal-featured"
                  className="font-bold text-amber-950 text-xs cursor-pointer"
                >
                  Mark as Featured Media (appears first in tourist gallery)
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl font-bold bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="py-2.5 px-6 rounded-xl font-bold bg-amber-600 hover:bg-amber-500 text-stone-950 shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  {editingItem ? 'Save Changes' : 'Upload Media'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox / Video Player Modal */}
      {previewMedia && (
        <div
          id="media-preview-lightbox"
          className="fixed inset-0 z-60 bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => {
            setPreviewMedia(null);
            setIsPlayingVideo(false);
          }}
        >
          <div
            className="relative max-w-4xl w-full bg-stone-900 rounded-3xl overflow-hidden border border-stone-800 p-4 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between text-white pb-3 border-b border-stone-800">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
                    {previewMedia.type}
                  </span>
                  <span className="text-xs text-stone-400 font-semibold">
                    {previewMedia.category}
                  </span>
                  {previewMedia.featured && (
                    <span className="text-[10px] font-bold text-amber-400 flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-amber-400" /> Featured
                    </span>
                  )}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  {previewMedia.title || 'Safari Experience'}
                </h3>
              </div>

              <button
                onClick={() => {
                  setPreviewMedia(null);
                  setIsPlayingVideo(false);
                }}
                className="p-2 rounded-full bg-stone-800 text-stone-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Media Player Container */}
            <div className="relative max-h-[60vh] flex items-center justify-center rounded-2xl overflow-hidden bg-black">
              {previewMedia.type === 'photo' ? (
                <img
                  src={previewMedia.url}
                  alt={previewMedia.title || 'Safari Preview'}
                  className="max-h-[60vh] w-auto object-contain"
                />
              ) : (
                <video
                  ref={previewVideoRef}
                  src={previewMedia.url}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[60vh] w-full rounded-xl"
                  onPlay={() => setIsPlayingVideo(true)}
                  onPause={() => setIsPlayingVideo(false)}
                />
              )}
            </div>

            {/* MANDATED MINI DESCRIPTION BENEATH PREVIEW */}
            <div className="bg-stone-800/80 p-4 rounded-2xl border border-stone-700 text-white space-y-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 block">
                Experience Mini Description
              </span>
              <p className="text-xs sm:text-sm text-stone-200 leading-relaxed font-medium">
                "{previewMedia.description}"
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
