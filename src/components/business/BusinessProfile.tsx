import React, { useState, useEffect, useRef } from 'react';
import {
  Building2,
  Save,
  Phone,
  Mail,
  MessageSquare,
  AlertTriangle,
  Upload,
  Plus,
  Trash2,
  ShieldCheck,
  Users,
  Image as ImageIcon,
  Video as VideoIcon,
  CheckCircle2,
  Clock,
  Sparkles,
  AlertCircle,
  RefreshCw,
  Edit3,
} from 'lucide-react';
import {
  BusinessListing,
  PackageTier,
  MediaItem,
  TopManagementContact,
  TourGuideContact,
  InternalWhatsAppGroups,
  BusinessPrivateData,
} from '../../types';
import {
  updateBusinessListing,
  getBusinessPrivateData,
  saveBusinessPrivateData,
  getBusinesses,
  uploadBusinessImage,
} from '../../services/firestoreService';
import { EmergencyAssistanceSettingsSection } from './EmergencyAssistanceSettingsSection';

interface BusinessProfileProps {
  businessId?: string;
  onProfileUpdated?: () => void;
}

export const BusinessProfile: React.FC<BusinessProfileProps> = ({
  businessId = 'biz-001',
  onProfileUpdated,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'public' | 'media' | 'private'>('public');

  // Business Public Listing State
  const [business, setBusiness] = useState<BusinessListing | null>(null);
  const [businessName, setBusinessName] = useState('Chobe Riverfront Game Lodge');
  const [nameError, setNameError] = useState<string>('');
  const [bio, setBio] = useState('');
  const [officeLine, setOfficeLine] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [pricingAmount, setPricingAmount] = useState<number>(4500);
  const [pricingCurrency, setPricingCurrency] = useState<'BWP' | 'USD'>('BWP');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [autoResponseEnabled, setAutoResponseEnabled] = useState(true);
  const [autoResponseMessage, setAutoResponseMessage] = useState('');
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [packageTier, setPackageTier] = useState<PackageTier>('Enterprise');

  // Image Upload / Cover File State
  const [pendingCoverFile, setPendingCoverFile] = useState<File | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [coverUploadError, setCoverUploadError] = useState<string | null>(null);
  const coverFileInputRef = useRef<HTMLInputElement>(null);

  // Media Upload Form
  const [newMediaType, setNewMediaType] = useState<'photo' | 'video'>('photo');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaDesc, setNewMediaDesc] = useState('');

  // Private Staff & Management State
  const [managementContacts, setManagementContacts] = useState<TopManagementContact[]>([]);
  const [tourGuides, setTourGuides] = useState<TourGuideContact[]>([]);
  const [internalWhatsApp, setInternalWhatsApp] = useState<InternalWhatsAppGroups>({});

  // Form states for adding private contacts
  const [newMgmtName, setNewMgmtName] = useState('');
  const [newMgmtRole, setNewMgmtRole] = useState('');
  const [newMgmtPhone, setNewMgmtPhone] = useState('');
  const [newMgmtEmail, setNewMgmtEmail] = useState('');

  const [newGuideName, setNewGuideName] = useState('');
  const [newGuideCert, setNewGuideCert] = useState('');
  const [newGuidePhone, setNewGuidePhone] = useState('');
  const [newGuideSpec, setNewGuideSpec] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // Package Tier Media Limits
  const getPackageLimits = (tier: PackageTier) => {
    switch (tier) {
      case 'Basic':
      case 'Free':
        return { maxPhotos: 2, maxVideos: 0 };
      case 'Professional':
      case 'Standard':
        return { maxPhotos: 15, maxVideos: 2 };
      case 'Enterprise':
      case 'Premium':
      default:
        return { maxPhotos: 25, maxVideos: 5 };
    }
  };

  const limits = getPackageLimits(packageTier);
  const photoCount = mediaItems.filter((m) => m.type === 'photo').length;
  const videoCount = mediaItems.filter((m) => m.type === 'video').length;

  useEffect(() => {
    loadProfileData();
  }, [businessId]);

  const loadProfileData = async () => {
    const all = await getBusinesses();
    const found = all.find((b) => b.id === businessId) || all[0];
    if (found) {
      setBusiness(found);
      setBusinessName(found.businessName);
      setNameError('');
      setBio(found.bio || '');
      setOfficeLine(found.officeLine || '');
      setWhatsapp(found.whatsapp || '');
      setEmail(found.email || '');
      setCoverImage(found.coverImage || '');
      setPendingCoverFile(null);
      setCoverPreviewUrl(null);
      setCoverUploadError(null);
      setPricingAmount(found.pricingAmount || 4500);
      setPricingCurrency(found.pricingCurrency || 'BWP');
      setEmergencyContact(found.emergencyContact || '+267 71 999 000 (24/7 Guest Assistance)');
      setAutoResponseEnabled(found.autoResponseEnabled ?? true);
      setAutoResponseMessage(
        found.autoResponseMessage ||
          'Dumela! Thank you for reaching out. We have received your query and an operator will assist you shortly.'
      );
      setPackageTier(found.packageTier || 'Enterprise');
      setMediaItems(found.mediaItems || []);
    }

    const privateData = await getBusinessPrivateData(businessId);
    if (privateData) {
      setManagementContacts(privateData.managementContacts || []);
      setTourGuides(privateData.tourGuides || []);
      setInternalWhatsApp(privateData.internalWhatsAppGroups || {});
    }
  };

  // Handle Cover Photo File Selection (Attach Image)
  const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate format
    const validExtensions = ['jpg', 'jpeg', 'png', 'webp'];
    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    const isValidFormat =
      validExtensions.includes(extension) ||
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type.toLowerCase());

    if (!isValidFormat) {
      setCoverUploadError('Unsupported file format. Please select a JPG, JPEG, PNG, or WEBP image.');
      return;
    }

    // Validate size (max 15MB)
    if (file.size > 15 * 1024 * 1024) {
      setCoverUploadError('Image size exceeds 15MB. Please choose a smaller image.');
      return;
    }

    setCoverUploadError(null);
    setPendingCoverFile(file);

    // Instant local preview
    try {
      const objectUrl = URL.createObjectURL(file);
      setCoverPreviewUrl(objectUrl);
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setCoverPreviewUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove Cover Photo
  const handleRemoveCoverPhoto = () => {
    setPendingCoverFile(null);
    if (coverPreviewUrl && coverPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(coverPreviewUrl);
    }
    setCoverPreviewUrl(null);
    setCoverImage('');
    setCoverUploadError(null);
    if (coverFileInputRef.current) {
      coverFileInputRef.current.value = '';
    }
  };

  const handleAddMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMediaUrl.trim()) return;

    if (newMediaType === 'photo' && photoCount >= limits.maxPhotos) {
      alert(`⚠️ Your ${packageTier} Package allows up to ${limits.maxPhotos} photos. Upgrade package to add more photos.`);
      return;
    }

    if (newMediaType === 'video' && videoCount >= limits.maxVideos) {
      alert(`⚠️ Your ${packageTier} Package allows up to ${limits.maxVideos} videos. Upgrade package to add more videos.`);
      return;
    }

    const newItem: MediaItem = {
      id: 'media-' + Date.now(),
      type: newMediaType,
      url: newMediaUrl.trim(),
      description: newMediaDesc.trim() || `${businessName} ${newMediaType === 'photo' ? 'Photo' : 'Video'}`,
      category: 'Safari Experiences',
      visibility: 'public',
      createdAt: new Date().toISOString(),
    };

    setMediaItems([...mediaItems, newItem]);
    setNewMediaUrl('');
    setNewMediaDesc('');
  };

  const handleRemoveMedia = (id: string) => {
    setMediaItems(mediaItems.filter((m) => m.id !== id));
  };

  const handleAddManagement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMgmtName.trim() || !newMgmtPhone.trim()) return;

    if (managementContacts.length >= 10) {
      alert('⚠️ Maximum of 10 Top Management contacts reached.');
      return;
    }

    const newContact: TopManagementContact = {
      id: 'mgmt-' + Date.now(),
      name: newMgmtName.trim(),
      role: newMgmtRole.trim() || 'Operations Manager',
      phoneNumber: newMgmtPhone.trim(),
      email: newMgmtEmail.trim(),
    };

    setManagementContacts([...managementContacts, newContact]);
    setNewMgmtName('');
    setNewMgmtRole('');
    setNewMgmtPhone('');
    setNewMgmtEmail('');
  };

  const handleRemoveManagement = (id: string) => {
    setManagementContacts(managementContacts.filter((m) => m.id !== id));
  };

  const handleAddGuide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGuideName.trim() || !newGuidePhone.trim()) return;

    const newGuide: TourGuideContact = {
      id: 'guide-' + Date.now(),
      name: newGuideName.trim(),
      certificationId: newGuideCert.trim() || 'BOTA-TG-' + Math.floor(1000 + Math.random() * 9000),
      phoneNumber: newGuidePhone.trim(),
      specialization: newGuideSpec.trim() || 'Professional Safari Guide',
    };

    setTourGuides([...tourGuides, newGuide]);
    setNewGuideName('');
    setNewGuideCert('');
    setNewGuidePhone('');
    setNewGuideSpec('');
  };

  const handleRemoveGuide = (id: string) => {
    setTourGuides(tourGuides.filter((g) => g.id !== id));
  };

  // Main Save Handler (Validates, uploads images, updates Firebase & LocalStorage, refreshes profile)
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccessMsg('');
    setNameError('');
    setCoverUploadError(null);

    // 1. Validate Business Name (not empty, trimmed, no duplicates)
    const trimmedName = businessName.trim();
    if (!trimmedName) {
      setNameError('Business name is required and cannot be empty.');
      setActiveSubTab('public');
      return;
    }

    // Check for duplicate name among other businesses
    try {
      const allBizs = await getBusinesses();
      const isDuplicate = allBizs.some(
        (b) => b.id !== businessId && b.businessName.trim().toLowerCase() === trimmedName.toLowerCase()
      );
      if (isDuplicate) {
        setNameError(`Another business named "${trimmedName}" already exists. Please choose a distinct name.`);
        setActiveSubTab('public');
        return;
      }
    } catch (err) {
      console.warn('Could not check name uniqueness:', err);
    }

    setIsSaving(true);

    let finalCoverImage = coverImage;

    // 2. Upload any newly attached cover photo to Firebase Storage
    if (pendingCoverFile) {
      try {
        const uploadedUrl = await uploadBusinessImage(businessId, pendingCoverFile, 'cover');
        finalCoverImage = uploadedUrl;
        setCoverImage(uploadedUrl);
        setPendingCoverFile(null);
        if (coverPreviewUrl && coverPreviewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(coverPreviewUrl);
        }
        setCoverPreviewUrl(null);
      } catch (uploadErr) {
        console.error('Cover photo upload error:', uploadErr);
        setCoverUploadError('Failed to upload cover photo to storage. Please try again.');
        setIsSaving(false);
        return; // Preserve existing cover photo on upload error
      }
    }

    try {
      // 3. Update public business listing in Firebase & LocalStorage
      const publicUpdates: Partial<BusinessListing> = {
        businessName: trimmedName,
        bio,
        officeLine,
        whatsapp,
        email,
        coverImage: finalCoverImage,
        pricingAmount,
        pricingCurrency,
        emergencyContact,
        autoResponseEnabled,
        autoResponseMessage,
        autoResponseDelaySeconds: 10,
        mediaItems,
        galleryImages: mediaItems.filter((m) => m.type === 'photo').map((m) => m.url),
      };

      await updateBusinessListing(businessId, publicUpdates);

      // 4. Update private management data in Firebase & LocalStorage
      const privateUpdates: BusinessPrivateData = {
        businessId,
        managementContacts,
        tourGuides,
        internalWhatsAppGroups: internalWhatsApp,
        updatedAt: new Date().toISOString(),
      };

      await saveBusinessPrivateData(businessId, privateUpdates);

      // 5. Automatically refresh profile state
      await loadProfileData();

      // 6. Notify parent applet to refresh customer-facing pages
      if (onProfileUpdated) {
        onProfileUpdated();
      }

      setIsSaving(false);
      // 7. Display required success message
      setSaveSuccessMsg('Business profile updated successfully.');

      setTimeout(() => {
        setSaveSuccessMsg('');
      }, 5000);
    } catch (saveErr) {
      console.error('Failed to save profile:', saveErr);
      setCoverUploadError('An error occurred while saving profile changes. Please try again.');
      setIsSaving(false);
    }
  };

  const activeCoverDisplay = coverPreviewUrl || coverImage;

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-4xl mx-auto">
      {/* Top Banner */}
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Operator Account Management
              </span>
              <span className="bg-amber-500/20 text-amber-300 font-bold text-[10px] px-2 py-0.5 rounded-full border border-amber-500/30">
                {packageTier} Package
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">{businessName || 'Business Profile'}</h2>
            <p className="text-xs text-stone-400 mt-0.5">
              Manage public listing details, pricing, media gallery, and private staff contact lists.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-stone-800/80 p-2.5 px-3 rounded-2xl border border-stone-700/60 shrink-0">
            <Edit3 className="w-4 h-4 text-emerald-400" />
            <div className="text-[10px]">
              <p className="font-bold text-stone-200">Live Profile Sync</p>
              <p className="text-stone-400">Edits update all views</p>
            </div>
          </div>
        </div>

        {/* Global Save Alert if Triggered */}
        {saveSuccessMsg && (
          <div
            id="profile-save-success-alert"
            className="bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs font-bold p-3 rounded-2xl flex items-center gap-2 animate-fade-in"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{saveSuccessMsg}</span>
          </div>
        )}

        {coverUploadError && (
          <div
            id="profile-upload-error-alert"
            className="bg-rose-500/20 border border-rose-500/50 text-rose-300 text-xs font-bold p-3 rounded-2xl flex items-center gap-2 animate-fade-in"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{coverUploadError}</span>
          </div>
        )}

        {/* Subtab Navigation */}
        <div className="flex border-b border-stone-800 pt-2 gap-2 sm:gap-6 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveSubTab('public')}
            className={`pb-3 text-xs font-extrabold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeSubTab === 'public'
                ? 'text-amber-400 border-b-2 border-amber-400'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" /> Public Info & Contacts
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('media')}
            className={`pb-3 text-xs font-extrabold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeSubTab === 'media'
                ? 'text-amber-400 border-b-2 border-amber-400'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" /> Media Gallery ({mediaItems.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('private')}
            className={`pb-3 text-xs font-extrabold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeSubTab === 'private'
                ? 'text-amber-400 border-b-2 border-amber-400'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Private Staff & Guides (Confidential)
          </button>
        </div>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* PUBLIC INFO & CONTACTS SUBTAB */}
        {activeSubTab === 'public' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl space-y-6">
            <h3 className="text-base font-bold text-stone-900 flex items-center gap-2 pb-3 border-b border-stone-100">
              <Building2 className="w-4 h-4 text-amber-700" /> Business Listing Details
            </h3>

            {/* Editable Business Name with Validation */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-stone-700 flex items-center gap-1.5">
                  Business Name <span className="text-rose-500">*</span>
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold border border-emerald-200 flex items-center gap-1">
                    <Edit3 className="w-2.5 h-2.5" /> Editable
                  </span>
                </label>
                <span className="text-[10px] text-stone-400">Updates existing profile record</span>
              </div>
              <input
                type="text"
                id="business-name-input"
                value={businessName}
                onChange={(e) => {
                  setBusinessName(e.target.value);
                  setNameError('');
                }}
                placeholder="e.g. Chobe Riverfront Game Lodge"
                className={`w-full py-2.5 px-3.5 bg-stone-50 border ${
                  nameError ? 'border-rose-500 ring-2 ring-rose-200 bg-rose-50/30' : 'border-stone-200'
                } rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-all`}
              />
              {nameError ? (
                <p className="text-[11px] text-rose-600 font-bold mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {nameError}
                </p>
              ) : (
                <p className="text-[10px] text-stone-500 mt-1">
                  You can correct spelling mistakes, typographical errors, or capitalization made during onboarding. Updating your name preserves all active bookings, room listings, and activity logs.
                </p>
              )}
            </div>

            {/* Business Bio */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Business Bio & Description
              </label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Describe your lodge, safari packages, wildlife experiences, and hospitality..."
                className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
              />
            </div>

            {/* Direct Contact Options */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Office Telephone</label>
                <input
                  type="text"
                  value={officeLine}
                  onChange={(e) => setOfficeLine(e.target.value)}
                  placeholder="+267 625 0123"
                  className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">WhatsApp Line</label>
                <input
                  type="text"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+267 71 234 567"
                  className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Reservations Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reservations@lodge.co.bw"
                  className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* PROFILE COVER PHOTO - ATTACH IMAGE FILE SELECTOR ONLY */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-stone-700 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-amber-700" /> Profile Cover Photo
                </label>
                <span className="text-[10px] text-stone-500 font-medium">
                  File upload only (URL input removed)
                </span>
              </div>

              {/* Hidden Native File Input */}
              <input
                type="file"
                id="cover-photo-file-input"
                ref={coverFileInputRef}
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={handleCoverFileChange}
              />

              {/* Cover Photo Display & Action Section */}
              {activeCoverDisplay ? (
                <div className="space-y-3">
                  <div className="relative h-48 sm:h-56 rounded-2xl overflow-hidden border border-stone-200 bg-stone-900 group shadow-sm">
                    <img
                      src={activeCoverDisplay}
                      alt="Cover Preview"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={() => {
                        setCoverUploadError('Unable to preview the selected image format.');
                      }}
                    />

                    {/* Overlay Badges */}
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                      <span className="bg-stone-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-lg border border-stone-700/60 shadow">
                        Cover Preview
                      </span>
                      {pendingCoverFile && (
                        <span className="bg-amber-500 text-stone-950 text-[10px] font-extrabold px-2.5 py-1 rounded-lg shadow">
                          New Image Attached • Pending Save
                        </span>
                      )}
                    </div>

                    {/* Quick Top Right Action Buttons */}
                    <div className="absolute top-3 right-3 flex items-center gap-2">
                      <button
                        type="button"
                        id="replace-cover-photo-btn"
                        onClick={() => coverFileInputRef.current?.click()}
                        className="py-1.5 px-3 bg-stone-900/90 hover:bg-stone-900 text-amber-300 font-bold text-xs rounded-xl backdrop-blur-md border border-stone-700/80 shadow flex items-center gap-1.5 cursor-pointer transition-all hover:scale-105 active:scale-95"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-amber-400" /> Replace Image
                      </button>

                      <button
                        type="button"
                        id="remove-cover-photo-btn"
                        onClick={handleRemoveCoverPhoto}
                        className="p-1.5 bg-rose-600/90 hover:bg-rose-600 text-white rounded-xl backdrop-blur-md shadow flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95"
                        title="Remove Cover Photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Action Bar Below Image */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs">
                    <div className="flex items-center gap-2 text-stone-600">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        {pendingCoverFile
                          ? `Ready to upload: ${pendingCoverFile.name} (${(pendingCoverFile.size / (1024 * 1024)).toFixed(2)} MB)`
                          : 'Active cover photo is currently live across all tourist listings.'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => coverFileInputRef.current?.click()}
                        className="py-1.5 px-3.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                      >
                        <Upload className="w-3.5 h-3.5 text-amber-400" /> Attach Another Image
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Empty Upload Dropzone with Attach Image Button */
                <div className="p-6 sm:p-8 bg-stone-50 rounded-2xl border-2 border-dashed border-stone-300 hover:border-amber-500 transition-colors text-center space-y-3">
                  <div className="w-12 h-12 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                    <ImageIcon className="w-6 h-6 text-amber-700" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-stone-800">
                      No Profile Cover Photo Selected
                    </h4>
                    <p className="text-[11px] text-stone-500 max-w-md mx-auto mt-0.5">
                      Attach a landscape cover image to showcase your lodge or safari packages to visiting tourists across all customer-facing pages.
                    </p>
                  </div>

                  <div className="pt-1 flex justify-center">
                    <button
                      type="button"
                      id="attach-cover-image-btn"
                      onClick={() => coverFileInputRef.current?.click()}
                      className="py-2.5 px-5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl shadow flex items-center gap-2 cursor-pointer transition-all active:scale-95 hover:scale-105"
                    >
                      <Upload className="w-4 h-4 text-amber-400" /> Attach Image
                    </button>
                  </div>

                  <p className="text-[10px] text-stone-400">
                    Supported file formats: JPG, JPEG, PNG, WEBP (Max 15MB)
                  </p>
                </div>
              )}
            </div>

            {/* Pricing & Currency Selection (Manual entry, No auto-conversion) */}
            <div className="bg-amber-50/60 p-5 rounded-2xl border border-amber-200 space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-extrabold text-amber-950">
                  Standard Pricing Tier (Manual Entry, No Auto-Conversion)
                </label>
                <span className="text-[10px] font-bold text-amber-800 bg-amber-200/70 px-2 py-0.5 rounded-full">
                  Direct Listing Rate
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Standard Starting Rate / Price
                  </label>
                  <input
                    type="number"
                    value={pricingAmount}
                    onChange={(e) => setPricingAmount(Number(e.target.value) || 0)}
                    placeholder="4500"
                    className="w-full py-2.5 px-3.5 bg-white border border-stone-200 rounded-xl text-xs font-bold focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Currency</label>
                  <select
                    value={pricingCurrency}
                    onChange={(e) => setPricingCurrency(e.target.value as 'BWP' | 'USD')}
                    className="w-full py-2.5 px-3.5 bg-white border border-stone-200 rounded-xl text-xs font-bold focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="BWP">BWP (Botswana Pula)</option>
                    <option value="USD">USD (US Dollar)</option>
                  </select>
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-stone-200 flex justify-between items-center text-xs">
                <span className="text-stone-600 font-medium">Tourist Display Format:</span>
                <span className="font-extrabold text-amber-900 bg-amber-100 px-3 py-1 rounded-lg">
                  {pricingCurrency} {pricingAmount.toLocaleString()} starting per night/person
                </span>
              </div>
            </div>

            {/* Emergency & Guest Assistance System Overview */}
            <div className="bg-rose-50/60 p-5 rounded-2xl border border-rose-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-extrabold text-rose-950 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" /> Emergency & Guest Assistance (Message-Based)
                </label>
                <span className="text-[10px] font-bold bg-rose-200 text-rose-900 px-2 py-0.5 rounded-full">
                  No Public Phone Numbers Exposed
                </span>
              </div>
              <p className="text-xs text-rose-900 leading-relaxed">
                Guest assistance is completely message-based. Tourists submit urgent inquiries or emergencies through a secure form, which routes directly to your on-duty management WhatsApp group.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setActiveSubTab('private')}
                  className="text-xs font-bold text-rose-700 hover:text-rose-900 underline flex items-center gap-1 cursor-pointer"
                >
                  Configure Management Escalation WhatsApp Group in Private Tab →
                </button>
              </div>
            </div>

            {/* Auto-Response Messaging Configuration */}
            <div className="bg-stone-50 p-5 rounded-2xl border border-stone-200 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-amber-700" /> Tourist Auto-Response Message
                  </h4>
                  <p className="text-[10px] text-stone-500">
                    Automatically sends a response to new tourist chat messages after system delay.
                  </p>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoResponseEnabled}
                    onChange={(e) => setAutoResponseEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-600"></div>
                </label>
              </div>

              {autoResponseEnabled && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center gap-2 text-[10px] text-amber-800 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 font-semibold">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Response Delay: <strong>10 Seconds Logic</strong> (System Automated Delay)</span>
                  </div>

                  <textarea
                    rows={3}
                    value={autoResponseMessage}
                    onChange={(e) => setAutoResponseMessage(e.target.value)}
                    placeholder="Enter automated greeting or response message..."
                    className="w-full py-2.5 px-3.5 bg-white border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* MEDIA GALLERY SUBTAB (Tier Enforced) */}
        {activeSubTab === 'media' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-amber-700" /> Media Gallery Manager
                </h3>
                <p className="text-xs text-stone-500">
                  Enforces package tier limits for tourist photos and video clips.
                </p>
              </div>

              {/* Tier Limit Badge */}
              <div className="flex items-center gap-2 bg-stone-900 text-white p-2 px-3 rounded-2xl text-xs shrink-0">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <div>
                  <p className="font-extrabold text-amber-300">{packageTier} Package Limits</p>
                  <p className="text-[10px] text-stone-300">
                    Photos: {photoCount} / {limits.maxPhotos} • Videos: {videoCount} / {limits.maxVideos}
                  </p>
                </div>
              </div>
            </div>

            {/* Add Media Form */}
            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-3">
              <h4 className="text-xs font-bold text-stone-800">Add New Photo or Video</h4>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-stone-600 mb-1">Media Type</label>
                  <select
                    value={newMediaType}
                    onChange={(e) => setNewMediaType(e.target.value as 'photo' | 'video')}
                    className="w-full py-2 px-3 bg-white border border-stone-200 rounded-xl text-xs font-bold"
                  >
                    <option value="photo">Photo ({photoCount}/{limits.maxPhotos})</option>
                    <option value="video">
                      Video ({videoCount}/{limits.maxVideos}) {limits.maxVideos === 0 ? '(Locked in Basic)' : ''}
                    </option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-stone-600 mb-1">Media URL / Attachment Link</label>
                  <input
                    type="text"
                    value={newMediaUrl}
                    onChange={(e) => setNewMediaUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/... or video link"
                    className="w-full py-2 px-3 bg-white border border-stone-200 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-stone-600 mb-1">Description / Title</label>
                  <input
                    type="text"
                    value={newMediaDesc}
                    onChange={(e) => setNewMediaDesc(e.target.value)}
                    placeholder="e.g. Sunset Suite View"
                    className="w-full py-2 px-3 bg-white border border-stone-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-1">
                <span className="text-[10px] text-stone-500">
                  {newMediaType === 'video' && limits.maxVideos === 0 && (
                    <span className="text-rose-600 font-bold">
                      ⚠️ Upgrade to Professional or Enterprise to unlock up to 5 videos.
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={handleAddMedia}
                  className="py-2 px-4 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs rounded-xl shadow flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Media
                </button>
              </div>
            </div>

            {/* Existing Media Items */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {mediaItems.map((media) => (
                <div
                  key={media.id}
                  className="bg-stone-50 rounded-2xl border border-stone-200 overflow-hidden relative group shadow-xs"
                >
                  <div className="relative h-40 bg-stone-900">
                    {media.type === 'photo' ? (
                      <img src={media.url} alt={media.description} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-white bg-stone-900 p-4 text-center">
                        <VideoIcon className="w-10 h-10 text-amber-400 mb-2" />
                        <span className="text-xs font-bold line-clamp-2">{media.url}</span>
                      </div>
                    )}

                    <span className="absolute top-2 left-2 bg-stone-900/80 text-white font-bold text-[10px] px-2 py-0.5 rounded-md backdrop-blur-xs flex items-center gap-1">
                      {media.type === 'photo' ? <ImageIcon className="w-3 h-3" /> : <VideoIcon className="w-3 h-3 text-amber-400" />}
                      {media.type.toUpperCase()}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemoveMedia(media.id)}
                      className="absolute top-2 right-2 p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="p-3">
                    <p className="text-xs font-bold text-stone-800 line-clamp-2">{media.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {mediaItems.length === 0 && (
              <div className="text-center py-8 bg-stone-50 rounded-2xl border border-dashed border-stone-300">
                <ImageIcon className="w-8 h-8 text-stone-400 mx-auto mb-2" />
                <p className="text-xs text-stone-500 font-bold">No gallery media uploaded yet.</p>
                <p className="text-[10px] text-stone-400">Add photos and videos using the form above.</p>
              </div>
            )}
          </div>
        )}

        {/* PRIVATE STAFF & MANAGEMENT SUBTAB (STRICTLY PRIVATE) */}
        {activeSubTab === 'private' && (
          <div className="space-y-6">
            <div className="bg-stone-900 text-white p-5 rounded-3xl border border-stone-800 space-y-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <h3 className="font-extrabold text-sm text-stone-100">
                  🔒 Strictly Private Internal Records
                </h3>
              </div>
              <p className="text-xs text-stone-300">
                Top Management and Tour Guide contact numbers stored here are <strong>NEVER</strong> exposed to tourists or normal customers on public details pages.
              </p>
            </div>

            {/* Top Management Contacts (Max 10) */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                <div>
                  <h4 className="text-sm font-extrabold text-stone-900 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-amber-700" /> Top Management Contact Directory
                  </h4>
                  <p className="text-[10px] text-stone-500">Max 10 internal executive contacts</p>
                </div>

                <span className="text-xs font-bold text-stone-700 bg-stone-100 px-3 py-1 rounded-xl">
                  {managementContacts.length} / 10 Entries
                </span>
              </div>

              {/* Add Management Contact Form */}
              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-3">
                <h5 className="text-xs font-bold text-stone-800">Add Management Entry</h5>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    value={newMgmtName}
                    onChange={(e) => setNewMgmtName(e.target.value)}
                    placeholder="Full Name (e.g. Kagiso Phiri)"
                    className="py-2 px-3 bg-white border border-stone-200 rounded-xl text-xs"
                  />
                  <input
                    type="text"
                    value={newMgmtRole}
                    onChange={(e) => setNewMgmtRole(e.target.value)}
                    placeholder="Role (e.g. Managing Director)"
                    className="py-2 px-3 bg-white border border-stone-200 rounded-xl text-xs"
                  />
                  <input
                    type="text"
                    value={newMgmtPhone}
                    onChange={(e) => setNewMgmtPhone(e.target.value)}
                    placeholder="Phone (+267 71 ...)"
                    className="py-2 px-3 bg-white border border-stone-200 rounded-xl text-xs"
                  />
                  <input
                    type="email"
                    value={newMgmtEmail}
                    onChange={(e) => setNewMgmtEmail(e.target.value)}
                    placeholder="Email (director@lodge.co.bw)"
                    className="py-2 px-3 bg-white border border-stone-200 rounded-xl text-xs"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleAddManagement}
                    className="py-2 px-4 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-amber-400" /> Add Management Entry
                  </button>
                </div>
              </div>

              {/* List of Contacts */}
              <div className="space-y-2">
                {managementContacts.map((c) => (
                  <div
                    key={c.id}
                    className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-extrabold text-stone-900">{c.name}</p>
                      <p className="text-[10px] text-amber-800 font-bold">{c.role}</p>
                      <p className="text-[10px] text-stone-600 mt-0.5">📞 {c.phoneNumber} • ✉️ {c.email}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveManagement(c.id)}
                      className="p-1.5 bg-stone-200 hover:bg-rose-600 hover:text-white rounded-xl text-stone-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Tour Guides Section */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                <div>
                  <h4 className="text-sm font-extrabold text-stone-900 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-amber-700" /> Tour Guides & Field Rangers Directory
                  </h4>
                  <p className="text-[10px] text-stone-500">Internal licensed guides records</p>
                </div>
                <span className="text-xs font-bold text-stone-700 bg-stone-100 px-3 py-1 rounded-xl">
                  {tourGuides.length} Guides
                </span>
              </div>

              {/* Add Guide Form */}
              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-3">
                <h5 className="text-xs font-bold text-stone-800">Add Licensed Tour Guide</h5>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    value={newGuideName}
                    onChange={(e) => setNewGuideName(e.target.value)}
                    placeholder="Guide Name (e.g. Thabo Lekgowe)"
                    className="py-2 px-3 bg-white border border-stone-200 rounded-xl text-xs"
                  />
                  <input
                    type="text"
                    value={newGuideCert}
                    onChange={(e) => setNewGuideCert(e.target.value)}
                    placeholder="BOTA / License ID (BOTA-TG-9941)"
                    className="py-2 px-3 bg-white border border-stone-200 rounded-xl text-xs"
                  />
                  <input
                    type="text"
                    value={newGuidePhone}
                    onChange={(e) => setNewGuidePhone(e.target.value)}
                    placeholder="Phone (+267 ...)"
                    className="py-2 px-3 bg-white border border-stone-200 rounded-xl text-xs"
                  />
                  <input
                    type="text"
                    value={newGuideSpec}
                    onChange={(e) => setNewGuideSpec(e.target.value)}
                    placeholder="Specialization (e.g. Big Game / Mokoro)"
                    className="py-2 px-3 bg-white border border-stone-200 rounded-xl text-xs"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleAddGuide}
                    className="py-2 px-4 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-amber-400" /> Add Tour Guide
                  </button>
                </div>
              </div>

              {/* List of Guides */}
              <div className="space-y-2">
                {tourGuides.map((g) => (
                  <div
                    key={g.id}
                    className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-extrabold text-stone-900">{g.name}</p>
                      <p className="text-[10px] text-emerald-800 font-bold">
                        ID: {g.certificationId} • Spec: {g.specialization}
                      </p>
                      <p className="text-[10px] text-stone-600 mt-0.5">📞 {g.phoneNumber}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveGuide(g.id)}
                      className="p-1.5 bg-stone-200 hover:bg-rose-600 hover:text-white rounded-xl text-stone-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Internal WhatsApp Groups */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl space-y-4">
              <h4 className="text-sm font-extrabold text-stone-900 flex items-center gap-1.5 pb-2 border-b border-stone-100">
                <MessageSquare className="w-4 h-4 text-amber-700" /> Internal WhatsApp Operations Groups
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Escalation Group Link / Number</label>
                  <input
                    type="text"
                    value={internalWhatsApp.escalationGroup || ''}
                    onChange={(e) =>
                      setInternalWhatsApp({ ...internalWhatsApp, escalationGroup: e.target.value })
                    }
                    placeholder="+267 71 111 999 (Internal Escalations)"
                    className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl font-medium text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Operations / Work Group</label>
                  <input
                    type="text"
                    value={internalWhatsApp.operationsGroup || ''}
                    onChange={(e) =>
                      setInternalWhatsApp({ ...internalWhatsApp, operationsGroup: e.target.value })
                    }
                    placeholder="+267 72 222 888 (Duty Lodge Ops)"
                    className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl font-medium text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Tour Guides Group</label>
                  <input
                    type="text"
                    value={internalWhatsApp.tourGuidesGroup || ''}
                    onChange={(e) =>
                      setInternalWhatsApp({ ...internalWhatsApp, tourGuidesGroup: e.target.value })
                    }
                    placeholder="+267 73 333 777 (Guide Dispatch Line)"
                    className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl font-medium text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Emergency & Guest Assistance Settings (Management Escalation Group) */}
            <EmergencyAssistanceSettingsSection
              businessId={businessId}
              onSaved={loadProfileData}
            />
          </div>
        )}

        {/* Global Save Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <p className="text-[11px] text-stone-500">
            Clicking Save updates your profile name, cover photo, contacts, and rates across all customer pages.
          </p>

          <button
            type="submit"
            id="save-all-changes-btn"
            disabled={isSaving}
            className="w-full sm:w-auto py-3.5 px-8 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-extrabold text-sm rounded-2xl shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 disabled:opacity-50 hover:shadow-2xl"
          >
            <Save className="w-4 h-4" /> {isSaving ? 'Saving Changes...' : 'Save All Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};
