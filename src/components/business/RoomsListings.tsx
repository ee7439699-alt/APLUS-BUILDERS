import React, { useState, useEffect } from 'react';
import {
  Building2,
  Plus,
  Edit3,
  Trash2,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  X,
  AlertCircle,
  Camera,
  Video,
  DollarSign,
  Users,
  Calendar,
  Sparkles,
  Tag,
  RefreshCw,
  Compass,
  Bed,
  Check,
  ChevronDown,
} from 'lucide-react';
import { RoomListing, ListingCategory, ListingAvailability, ListingStatus } from '../../types';
import {
  getRoomListings,
  createRoomListing,
  updateRoomListing,
  deleteRoomListing,
  INITIAL_ROOM_LISTINGS,
} from '../../services/firestoreService';

const CATEGORY_OPTIONS: ListingCategory[] = [
  'Room Accommodation',
  'Safari Experience',
  'Boat Cruise',
  'Guided Tour',
  'Cultural Tour',
  'Day Trip',
];

const AVAILABILITY_OPTIONS: ListingAvailability[] = [
  'All Year',
  'High Season (July - Oct)',
  'Green Season (Nov - April)',
  'On Request',
  'Custom Dates',
];

const EXPERIENCE_SUGGESTIONS = [
  'Game Drives Included',
  'Boat Cruise Included',
  'Bush Walks',
  'Bird Watching Safari',
  'Sundowner Drinks',
  'Wildlife Photography',
  'Full Board Cuisine',
  'Predator Tracking',
  'Cultural Village Visit',
  'Junior Ranger Trail',
  'Stargazing Session',
  'Chobe River Fishing',
];

const CURATED_PHOTO_PRESETS = [
  {
    name: 'Riverfront Suite',
    url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Safari Chalet',
    url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Riverboat Cruise',
    url: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: '4x4 Game Drive',
    url: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Plunge Pool Deck',
    url: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Wildlife Sightings',
    url: 'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=800&q=80',
  },
];

interface RoomsListingsProps {
  businessId?: string;
  businessName?: string;
}

export const RoomsListings: React.FC<RoomsListingsProps> = ({
  businessId = 'biz-001',
  businessName = 'Chobe Riverfront Game Lodge',
}) => {
  const [listings, setListings] = useState<RoomListing[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modal State
  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [editingListing, setEditingListing] = useState<RoomListing | null>(null);
  const [deletingListing, setDeletingListing] = useState<RoomListing | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Toast State
  const [toastMessage, setToastMessage] = useState<{ title: string; subtitle?: string; isError?: boolean } | null>(null);

  // Form Fields
  const [formTitle, setFormTitle] = useState<string>('');
  const [formCategory, setFormCategory] = useState<ListingCategory>('Room Accommodation');
  const [formDescription, setFormDescription] = useState<string>('');
  const [formStartingPrice, setFormStartingPrice] = useState<number>(2500);
  const [formCurrency, setFormCurrency] = useState<'BWP' | 'USD'>('BWP');
  const [formRoomType, setFormRoomType] = useState<string>('Luxury Riverfront Suite');
  const [formMaxGuests, setFormMaxGuests] = useState<number>(2);
  const [formAvailability, setFormAvailability] = useState<ListingAvailability>('All Year');
  const [formStatus, setFormStatus] = useState<ListingStatus>('Active');
  const [formPhotos, setFormPhotos] = useState<string[]>([]);
  const [newPhotoUrl, setNewPhotoUrl] = useState<string>('');
  const [formVideos, setFormVideos] = useState<string[]>([]);
  const [newVideoUrl, setNewVideoUrl] = useState<string>('');
  const [formExperiences, setFormExperiences] = useState<string[]>([]);
  const [newCustomExperience, setNewCustomExperience] = useState<string>('');

  // Auto dismiss toast
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Load listings on mount
  useEffect(() => {
    loadListings();
  }, [businessId]);

  const loadListings = async () => {
    setLoading(true);
    try {
      const data = await getRoomListings(businessId);
      setListings(data);
    } catch (err) {
      console.error('Error loading listings:', err);
      setListings(INITIAL_ROOM_LISTINGS);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingListing(null);
    setFormTitle('');
    setFormCategory('Room Accommodation');
    setFormDescription('');
    setFormStartingPrice(2500);
    setFormCurrency('BWP');
    setFormRoomType('Luxury Riverfront Suite');
    setFormMaxGuests(2);
    setFormAvailability('All Year');
    setFormStatus('Active');
    setFormPhotos([CURATED_PHOTO_PRESETS[0].url, CURATED_PHOTO_PRESETS[1].url]);
    setNewPhotoUrl('');
    setFormVideos([]);
    setNewVideoUrl('');
    setFormExperiences(['Game Drives Included', 'Boat Cruise Included', 'Sundowner Drinks']);
    setNewCustomExperience('');
  };

  const openCreateModal = () => {
    resetForm();
    setIsFormModalOpen(true);
  };

  const openEditModal = (item: RoomListing) => {
    setEditingListing(item);
    setFormTitle(item.title);
    setFormCategory(item.category);
    setFormDescription(item.description);
    setFormStartingPrice(item.startingPrice);
    setFormCurrency(item.currency);
    setFormRoomType(item.roomType || '');
    setFormMaxGuests(item.maxGuests);
    setFormAvailability(item.availability);
    setFormStatus(item.status);
    setFormPhotos(item.photos || []);
    setFormVideos(item.videos || []);
    setFormExperiences(item.experiences || []);
    setIsFormModalOpen(true);
  };

  const handleAddPhoto = () => {
    if (!newPhotoUrl.trim()) return;
    if (!formPhotos.includes(newPhotoUrl.trim())) {
      setFormPhotos([...formPhotos, newPhotoUrl.trim()]);
    }
    setNewPhotoUrl('');
  };

  const handleAddPhotoPreset = (url: string) => {
    if (!formPhotos.includes(url)) {
      setFormPhotos([...formPhotos, url]);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setFormPhotos(formPhotos.filter((_, i) => i !== index));
  };

  const handleAddVideo = () => {
    if (!newVideoUrl.trim()) return;
    if (!formVideos.includes(newVideoUrl.trim())) {
      setFormVideos([...formVideos, newVideoUrl.trim()]);
    }
    setNewVideoUrl('');
  };

  const handleRemoveVideo = (index: number) => {
    setFormVideos(formVideos.filter((_, i) => i !== index));
  };

  const handleToggleExperience = (exp: string) => {
    if (formExperiences.includes(exp)) {
      setFormExperiences(formExperiences.filter((e) => e !== exp));
    } else {
      setFormExperiences([...formExperiences, exp]);
    }
  };

  const handleAddCustomExperience = () => {
    if (!newCustomExperience.trim()) return;
    if (!formExperiences.includes(newCustomExperience.trim())) {
      setFormExperiences([...formExperiences, newCustomExperience.trim()]);
    }
    setNewCustomExperience('');
  };

  const handleSubmitListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      setToastMessage({ title: 'Validation Error', subtitle: 'Please enter a listing title.', isError: true });
      return;
    }

    setIsSubmitting(true);
    try {
      const photosToSave = formPhotos.length > 0 ? formPhotos : [CURATED_PHOTO_PRESETS[0].url];

      if (editingListing) {
        // Update existing listing
        const updated = await updateRoomListing(editingListing.id, {
          title: formTitle.trim(),
          category: formCategory,
          description: formDescription.trim(),
          startingPrice: Number(formStartingPrice) || 0,
          currency: formCurrency,
          roomType: formRoomType.trim(),
          maxGuests: Number(formMaxGuests) || 1,
          availability: formAvailability,
          status: formStatus,
          photos: photosToSave,
          videos: formVideos,
          experiences: formExperiences,
        });

        if (updated) {
          setListings((prev) => prev.map((l) => (l.id === editingListing.id ? updated : l)));
        }
        setToastMessage({
          title: 'Listing Updated Successfully',
          subtitle: `"${formTitle}" is now updated and published.`,
        });
      } else {
        // Create new listing
        const created = await createRoomListing({
          businessId,
          businessName,
          title: formTitle.trim(),
          category: formCategory,
          description: formDescription.trim(),
          startingPrice: Number(formStartingPrice) || 0,
          currency: formCurrency,
          roomType: formRoomType.trim(),
          maxGuests: Number(formMaxGuests) || 1,
          availability: formAvailability,
          status: formStatus,
          photos: photosToSave,
          videos: formVideos,
          experiences: formExperiences,
        });

        setListings((prev) => [created, ...prev]);
        setToastMessage({
          title: 'New Listing Added Successfully',
          subtitle: `"${formTitle}" has been added to your safari and rooms catalog.`,
        });
      }

      setIsFormModalOpen(false);
      resetForm();
    } catch (err: any) {
      console.error('Error saving listing:', err);
      setToastMessage({
        title: 'Error Saving Listing',
        subtitle: err?.message || 'Unable to save listing. Please try again.',
        isError: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteListing = async () => {
    if (!deletingListing) return;
    setIsSubmitting(true);
    try {
      await deleteRoomListing(deletingListing.id);
      setListings((prev) => prev.filter((l) => l.id !== deletingListing.id));
      setToastMessage({
        title: 'Listing Removed',
        subtitle: `"${deletingListing.title}" was removed from the catalog.`,
      });
      setDeletingListing(null);
    } catch (err: any) {
      console.error('Error deleting listing:', err);
      setToastMessage({
        title: 'Delete Failed',
        subtitle: err?.message || 'Failed to delete listing.',
        isError: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter listings
  const filteredListings = listings.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.roomType && item.roomType.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalCapacity = listings.reduce((acc, curr) => acc + (curr.maxGuests || 0), 0);
  const activeCount = listings.filter((l) => l.status === 'Active').length;

  return (
    <div id="rooms-and-safari-listings-container" className="space-y-6 animate-fade-in pb-16">
      {/* Dynamic Toast Feedback */}
      {toastMessage && (
        <div
          id="listings-action-toast"
          role="alert"
          className={`px-5 py-4 rounded-2xl shadow-2xl border flex items-start justify-between gap-3 animate-fade-in ${
            toastMessage.isError
              ? 'bg-rose-950 text-white border-rose-600'
              : 'bg-emerald-950 text-white border-emerald-600'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`p-1 rounded-xl shrink-0 mt-0.5 ${
                toastMessage.isError
                  ? 'bg-rose-500/20 text-rose-300'
                  : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              {toastMessage.isError ? (
                <AlertCircle className="w-5 h-5 text-rose-400" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              )}
            </div>
            <div>
              <p className="font-extrabold text-white text-sm tracking-tight">{toastMessage.title}</p>
              {toastMessage.subtitle && (
                <p className="text-xs text-stone-200 mt-0.5 leading-relaxed">{toastMessage.subtitle}</p>
              )}
            </div>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="p-1 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-amber-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <Building2 className="w-4 h-4" /> Catalog Manager
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Rooms & Safari Listings</h2>
          <p className="text-xs text-stone-300 mt-1">
            Manage your suite rates, guided 4x4 game drives, riverboat charters, and maximum guest capacities.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadListings}
            disabled={loading}
            className="p-3 bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white rounded-2xl border border-stone-700 transition-all cursor-pointer"
            title="Refresh Listings"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            id="btn-add-new-listing"
            onClick={openCreateModal}
            className="py-3 px-5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-xs sm:text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" /> Add New Listing
          </button>
        </div>
      </div>

      {/* Quick Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs">
          <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide">Total Listings</span>
          <p className="text-2xl font-black text-stone-900 mt-0.5">{listings.length}</p>
          <span className="text-[10px] text-amber-700 font-bold">In Catalog</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs">
          <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide">Active Inventory</span>
          <p className="text-2xl font-black text-emerald-700 mt-0.5">{activeCount}</p>
          <span className="text-[10px] text-emerald-600 font-bold">Bookable by Tourists</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs">
          <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide">Total Capacity</span>
          <p className="text-2xl font-black text-stone-900 mt-0.5">{totalCapacity} <span className="text-xs font-semibold text-stone-500">Guests</span></p>
          <span className="text-[10px] text-stone-500 font-medium">Across all suites & boats</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs">
          <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide">Category Spread</span>
          <p className="text-2xl font-black text-stone-900 mt-0.5">{new Set(listings.map(l => l.category)).size}</p>
          <span className="text-[10px] text-blue-600 font-bold">Active Types</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, room type, keyword..."
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <div className="flex items-center gap-1.5 bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 shrink-0">
            <Filter className="w-3.5 h-3.5 text-stone-500" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-transparent text-xs font-bold text-stone-700 focus:outline-none cursor-pointer"
            >
              <option value="all">All Categories</option>
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 shrink-0">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-xs font-bold text-stone-700 focus:outline-none cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="Active">Active Only</option>
              <option value="Draft">Draft Only</option>
              <option value="Paused">Paused Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading Indicator */}
      {loading && (
        <div className="py-16 text-center bg-white rounded-3xl border border-stone-200 shadow-sm space-y-3">
          <RefreshCw className="w-8 h-8 text-amber-600 animate-spin mx-auto" />
          <p className="font-bold text-stone-800 text-sm">Loading Rooms & Safari Listings...</p>
          <p className="text-xs text-stone-400">Connecting to TourBots secure database</p>
        </div>
      )}

      {/* Listings Grid */}
      {!loading && (
        <>
          {filteredListings.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-3xl border border-stone-200 shadow-sm space-y-4">
              <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto text-amber-600">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-stone-900 text-base">No listings found</h3>
                <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
                  {searchQuery || categoryFilter !== 'all'
                    ? 'No listings match your search criteria. Try adjusting your filters.'
                    : 'Get started by creating your first suite or safari excursion listing.'}
                </p>
              </div>
              <button
                onClick={openCreateModal}
                className="py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl shadow inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add New Listing
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredListings.map((item) => (
                <div
                  key={item.id}
                  id={`listing-card-${item.id}`}
                  className="bg-white rounded-3xl overflow-hidden border border-stone-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    {/* Card Media Preview */}
                    <div className="relative h-48 bg-stone-100 overflow-hidden group">
                      <img
                        src={
                          item.photos && item.photos.length > 0
                            ? item.photos[0]
                            : CURATED_PHOTO_PRESETS[0].url
                        }
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
                        <span className="text-[10px] font-extrabold text-stone-900 bg-white/90 backdrop-blur-xs px-2.5 py-0.5 rounded-full shadow-xs">
                          {item.category}
                        </span>
                        {item.roomType && (
                          <span className="text-[10px] font-bold text-amber-900 bg-amber-100/90 backdrop-blur-xs px-2 py-0.5 rounded-full shadow-xs">
                            {item.roomType}
                          </span>
                        )}
                      </div>

                      <div className="absolute top-3 right-3">
                        <span
                          className={`text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-xs ${
                            item.status === 'Active'
                              ? 'bg-emerald-500 text-white'
                              : item.status === 'Draft'
                              ? 'bg-stone-500 text-white'
                              : 'bg-amber-500 text-stone-950'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-[11px] font-bold drop-shadow-md">
                        <span className="bg-stone-950/70 px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Users className="w-3 h-3 text-amber-400" /> Up to {item.maxGuests} Guests
                        </span>
                        <span className="bg-stone-950/70 px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-teal-400" /> {item.availability}
                        </span>
                      </div>
                    </div>

                    {/* Card Content Details */}
                    <div className="p-5 space-y-3">
                      <div>
                        <h3 className="font-extrabold text-stone-900 text-base leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs text-stone-500 line-clamp-2 mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex items-baseline gap-1 pt-1 border-t border-stone-100">
                        <span className="text-lg font-black text-emerald-700">
                          {item.currency || 'BWP'} {(Number(item.startingPrice) || 0).toLocaleString()}
                        </span>
                        <span className="text-[10px] text-stone-500 font-semibold">/ night or excursion</span>
                      </div>

                      {/* Experiences Tags */}
                      {item.experiences && item.experiences.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {item.experiences.slice(0, 3).map((exp, i) => (
                            <span
                              key={i}
                              className="text-[10px] font-medium bg-stone-100 text-stone-700 px-2 py-0.5 rounded-md"
                            >
                              ✓ {exp}
                            </span>
                          ))}
                          {item.experiences.length > 3 && (
                            <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded-md">
                              +{item.experiences.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Action Buttons */}
                  <div className="p-5 pt-0 flex gap-2">
                    <button
                      id={`btn-edit-listing-${item.id}`}
                      onClick={() => openEditModal(item)}
                      className="w-1/2 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-stone-600" /> Edit
                    </button>

                    <button
                      id={`btn-delete-listing-${item.id}`}
                      onClick={() => setDeletingListing(item)}
                      className="w-1/2 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-600" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* CREATE & EDIT LISTING FORM MODAL */}
      {isFormModalOpen && (
        <div
          id="listing-form-modal-overlay"
          className="fixed inset-0 bg-stone-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200 animate-fade-in">
            {/* Modal Header */}
            <div className="sticky top-0 bg-stone-900 text-white p-5 sm:p-6 rounded-t-3xl flex items-center justify-between border-b border-stone-800 z-10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-amber-500 text-stone-950 rounded-xl">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg sm:text-xl">
                    {editingListing ? 'Edit Room or Safari Listing' : 'Add New Room / Safari Listing'}
                  </h3>
                  <p className="text-xs text-stone-400">
                    {businessName} • Inventory & Rate Configuration
                  </p>
                </div>
              </div>
              <button
                id="btn-close-listing-modal"
                onClick={() => setIsFormModalOpen(false)}
                className="p-1.5 text-stone-400 hover:text-white rounded-xl hover:bg-stone-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmitListing} className="p-6 space-y-5">
              {/* 1. Title & Category */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Listing Title *
                  </label>
                  <input
                    id="input-listing-title"
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Luxury Riverfront Suite with Private Plunge Pool"
                    className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Category *
                    </label>
                    <select
                      id="select-listing-category"
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as ListingCategory)}
                      className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-800 focus:outline-none focus:border-amber-500"
                    >
                      {CATEGORY_OPTIONS.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Room Type / Vehicle Specification
                    </label>
                    <input
                      id="input-listing-roomtype"
                      type="text"
                      value={formRoomType}
                      onChange={(e) => setFormRoomType(e.target.value)}
                      placeholder="e.g. Riverfront Villa, Open 4x4 Cruiser"
                      className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Description */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Description *
                </label>
                <textarea
                  id="input-listing-description"
                  required
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Provide an enticing overview of this suite or activity experience, what guests can expect, wildlife viewing opportunities, and comfort amenities..."
                  className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 leading-relaxed"
                />
              </div>

              {/* 3. Pricing, Currency, Capacity & Availability */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Starting Price *
                  </label>
                  <div className="relative">
                    <input
                      id="input-listing-price"
                      type="number"
                      min={0}
                      required
                      value={formStartingPrice}
                      onChange={(e) => setFormStartingPrice(Number(e.target.value))}
                      className="w-full py-2.5 pl-3.5 pr-14 bg-stone-50 border border-stone-200 rounded-xl text-xs font-black text-stone-900 focus:outline-none focus:border-amber-500"
                    />
                    <select
                      id="select-listing-currency"
                      value={formCurrency}
                      onChange={(e) => setFormCurrency(e.target.value as 'BWP' | 'USD')}
                      className="absolute right-1.5 top-1.5 bottom-1.5 bg-white border border-stone-200 rounded-lg px-2 text-[11px] font-bold text-amber-800"
                    >
                      <option value="BWP">BWP</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Maximum Guests *
                  </label>
                  <input
                    id="input-listing-maxguests"
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={formMaxGuests}
                    onChange={(e) => setFormMaxGuests(Number(e.target.value))}
                    className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-800 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Availability Season
                  </label>
                  <select
                    id="select-listing-availability"
                    value={formAvailability}
                    onChange={(e) => setFormAvailability(e.target.value as ListingAvailability)}
                    className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-800 focus:outline-none focus:border-amber-500"
                  >
                    {AVAILABILITY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 4. Experiences & Inclusions */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Experiences & Inclusions
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {EXPERIENCE_SUGGESTIONS.map((exp) => {
                    const isSelected = formExperiences.includes(exp);
                    return (
                      <button
                        type="button"
                        key={exp}
                        onClick={() => handleToggleExperience(exp)}
                        className={`text-[11px] font-bold py-1 px-2.5 rounded-lg border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500 border-amber-600 text-stone-950 shadow-xs'
                            : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '}
                        {exp}
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCustomExperience}
                    onChange={(e) => setNewCustomExperience(e.target.value)}
                    placeholder="Add custom inclusion tag (e.g. Champagne Breakfast)..."
                    className="flex-1 py-2 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomExperience}
                    className="py-2 px-3.5 bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    Add Tag
                  </button>
                </div>
              </div>

              {/* 5. Photos Management */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-amber-600" /> High-Resolution Photos
                  </label>
                  <span className="text-[11px] text-stone-400 font-medium">
                    {formPhotos.length} photo{formPhotos.length === 1 ? '' : 's'} added
                  </span>
                </div>

                {/* Quick Presets Picker */}
                <div className="mb-2">
                  <span className="text-[10px] text-stone-500 font-semibold uppercase tracking-wider block mb-1">
                    Quick Curated Safari Photos:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {CURATED_PHOTO_PRESETS.map((preset) => (
                      <button
                        type="button"
                        key={preset.name}
                        onClick={() => handleAddPhotoPreset(preset.url)}
                        className="text-[10px] font-bold py-1 px-2 bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200 rounded-md transition-colors cursor-pointer"
                      >
                        + {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Photo URL Input */}
                <div className="flex gap-2 mb-3">
                  <input
                    type="url"
                    value={newPhotoUrl}
                    onChange={(e) => setNewPhotoUrl(e.target.value)}
                    placeholder="Paste custom photo image URL (https://...)"
                    className="flex-1 py-2 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddPhoto}
                    className="py-2 px-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl shadow transition-colors cursor-pointer"
                  >
                    Add Photo
                  </button>
                </div>

                {/* Photo Preview Grid */}
                {formPhotos.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 p-2 bg-stone-50 rounded-2xl border border-stone-200">
                    {formPhotos.map((photoUrl, idx) => (
                      <div
                        key={idx}
                        className="relative h-20 rounded-xl overflow-hidden group border border-stone-200"
                      >
                        <img
                          src={photoUrl}
                          alt={`Listing Preview ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(idx)}
                          className="absolute top-1 right-1 p-1 bg-rose-600/90 text-white rounded-md opacity-80 group-hover:opacity-100 transition-opacity cursor-pointer"
                          title="Remove photo"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        {idx === 0 && (
                          <span className="absolute bottom-1 left-1 bg-stone-950/80 text-[8px] font-black text-amber-300 px-1 py-0.2 rounded">
                            Cover
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 6. Videos Management */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1 flex items-center gap-1.5">
                  <Video className="w-4 h-4 text-teal-600" /> Video Links (Optional)
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="url"
                    value={newVideoUrl}
                    onChange={(e) => setNewVideoUrl(e.target.value)}
                    placeholder="Paste YouTube or video tour URL..."
                    className="flex-1 py-2 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddVideo}
                    className="py-2 px-3.5 bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    Add Video
                  </button>
                </div>

                {formVideos.length > 0 && (
                  <div className="space-y-1">
                    {formVideos.map((v, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-2 bg-stone-50 rounded-xl border border-stone-200 text-xs font-mono truncate"
                      >
                        <span className="truncate text-stone-700 text-[11px]">{v}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveVideo(i)}
                          className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 7. Status Toggle */}
              <div className="pt-2 border-t border-stone-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-xs text-stone-800 block">Listing Status</span>
                  <span className="text-[11px] text-stone-500">
                    Set whether this room or tour is immediately active and visible to tourists.
                  </span>
                </div>

                <select
                  id="select-listing-status"
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as ListingStatus)}
                  className={`py-2 px-3 rounded-xl text-xs font-black border cursor-pointer ${
                    formStatus === 'Active'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : formStatus === 'Draft'
                      ? 'bg-stone-100 text-stone-700 border-stone-300'
                      : 'bg-amber-50 text-amber-800 border-amber-300'
                  }`}
                >
                  <option value="Active">Active (Published)</option>
                  <option value="Draft">Draft (Hidden)</option>
                  <option value="Paused">Paused (Temporarily Off)</option>
                </select>
              </div>

              {/* Form Action Buttons */}
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="w-1/3 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="btn-submit-listing-form"
                  type="submit"
                  disabled={isSubmitting}
                  className="w-2/3 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-xs shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Saving Listing...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 stroke-[3]" />
                      {editingListing ? 'Save Changes' : 'Publish New Listing'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingListing && (
        <div
          id="delete-listing-dialog-overlay"
          className="fixed inset-0 bg-stone-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-stone-200 shadow-2xl space-y-4 animate-fade-in text-center">
            <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div>
              <h3 className="font-extrabold text-stone-900 text-base">Remove Listing?</h3>
              <p className="text-xs text-stone-600 mt-1">
                Are you sure you want to remove <span className="font-bold text-stone-900">"{deletingListing.title}"</span> from your catalog?
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setDeletingListing(null)}
                className="w-1/2 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteListing}
                disabled={isSubmitting}
                className="w-1/2 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow transition-colors cursor-pointer"
              >
                {isSubmitting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
