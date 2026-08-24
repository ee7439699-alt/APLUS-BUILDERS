import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Building2,
  Check,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Upload,
  CreditCard,
  MapPin,
  Sparkles,
  FileCheck2,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import {
  BusinessCategory,
  PackageTier,
  BotswanaLocation,
  BusinessOnboardingRequest,
  BusinessListing,
} from '../../types';
import { BOTSWANA_LOCATION_HIERARCHY } from '../../data/botswanaLocations';
import { CATEGORIES } from '../tourist/ExploreBusinesses';

interface BusinessOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitOnboarding: (
    reqData: Omit<BusinessOnboardingRequest, 'id' | 'submittedAt' | 'status'>,
    fullListing: Omit<BusinessListing, 'id' | 'createdAt' | 'status' | 'verified'>
  ) => void;
}

export const BusinessOnboardingModal: React.FC<BusinessOnboardingModalProps> = ({
  isOpen,
  onClose,
  onSubmitOnboarding,
}) => {
  const [step, setStep] = useState<number>(1);

  // Step 1: Business Info
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState<BusinessCategory>('Safari Camps');
  const [bio, setBio] = useState('');
  const [miniBio, setMiniBio] = useState('');
  const [email, setEmail] = useState('');
  const [officeLine, setOfficeLine] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [website, setWebsite] = useState('');
  const [facebook, setFacebook] = useState('');
  const [instagram, setInstagram] = useState('');

  // Step 2: Package Selection
  const [selectedPackage, setSelectedPackage] = useState<PackageTier>('Professional');

  // Step 3: Payment Section
  const [paymentMethod, setPaymentMethod] = useState<'FNB' | 'Orange Money' | 'BTC Smega' | 'MyZaka'>('FNB');
  const [paymentProofName, setPaymentProofName] = useState('bank_deposit_receipt_fnb.pdf');

  // Step 4: Botswana Location System (4-Level Cascading Hierarchy)
  const defaultDist = BOTSWANA_LOCATION_HIERARCHY[0];
  const defaultTown = defaultDist.towns[0];
  const defaultWard = defaultTown.wards[0];
  const defaultSettlement = defaultWard.settlements[0];

  const [selectedDistrict, setSelectedDistrict] = useState(defaultDist.name);
  const [townVillage, setTownVillage] = useState(defaultTown.name);
  const [areaWard, setAreaWard] = useState(defaultWard.name);
  const [settlementSpecialPlace, setSettlementSpecialPlace] = useState(defaultSettlement);
  const [manualAddress, setManualAddress] = useState('');

  // Step 5: Media & Documents
  const [coverImage, setCoverImage] = useState(
    'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80'
  );
  const [logoUrl, setLogoUrl] = useState(
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
  );
  const [tourismLicenseName, setTourismLicenseName] = useState('Botswana_Tourism_License_2026.pdf');

  // File Upload Attachment Modal States
  const [activeUploadTarget, setActiveUploadTarget] = useState<
    'paymentProof' | 'tourismLicense' | 'logo' | 'coverImage' | null
  >(null);
  const [cloudUrlInput, setCloudUrlInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dropdown open states & refs
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isDistrictOpen, setIsDistrictOpen] = useState(false);
  const [isTownOpen, setIsTownOpen] = useState(false);
  const [isWardOpen, setIsWardOpen] = useState(false);
  const [isSettlementOpen, setIsSettlementOpen] = useState(false);

  const categoryRef = useRef<HTMLDivElement>(null);
  const districtRef = useRef<HTMLDivElement>(null);
  const townRef = useRef<HTMLDivElement>(null);
  const wardRef = useRef<HTMLDivElement>(null);
  const settlementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (categoryRef.current && !categoryRef.current.contains(event.target as Node)) {
        setIsCategoryOpen(false);
      }
      if (districtRef.current && !districtRef.current.contains(event.target as Node)) {
        setIsDistrictOpen(false);
      }
      if (townRef.current && !townRef.current.contains(event.target as Node)) {
        setIsTownOpen(false);
      }
      if (wardRef.current && !wardRef.current.contains(event.target as Node)) {
        setIsWardOpen(false);
      }
      if (settlementRef.current && !settlementRef.current.contains(event.target as Node)) {
        setIsSettlementOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!isOpen) return null;

  // Derived location objects
  const currentDistrictObj =
    BOTSWANA_LOCATION_HIERARCHY.find((d) => d.name === selectedDistrict) ||
    BOTSWANA_LOCATION_HIERARCHY[0];

  const currentTownList = currentDistrictObj.towns;
  const currentTownObj =
    currentTownList.find((t) => t.name === townVillage) || currentTownList[0];

  const currentWardList = currentTownObj ? currentTownObj.wards : [];
  const currentWardObj =
    currentWardList.find((w) => w.name === areaWard) || currentWardList[0];

  const currentSettlementList = currentWardObj ? currentWardObj.settlements : [];

  // Cascading Location Handlers
  const handleDistrictChange = (distName: string) => {
    setSelectedDistrict(distName);
    const dObj = BOTSWANA_LOCATION_HIERARCHY.find((d) => d.name === distName);
    if (dObj && dObj.towns.length > 0) {
      const firstTown = dObj.towns[0];
      setTownVillage(firstTown.name);
      if (firstTown.wards.length > 0) {
        const firstWard = firstTown.wards[0];
        setAreaWard(firstWard.name);
        setSettlementSpecialPlace(firstWard.settlements[0] || '');
      } else {
        setAreaWard('');
        setSettlementSpecialPlace('');
      }
    }
  };

  const handleTownChange = (tName: string) => {
    setTownVillage(tName);
    const tObj = currentTownList.find((t) => t.name === tName);
    if (tObj && tObj.wards.length > 0) {
      const firstWard = tObj.wards[0];
      setAreaWard(firstWard.name);
      setSettlementSpecialPlace(firstWard.settlements[0] || '');
    } else {
      setAreaWard('');
      setSettlementSpecialPlace('');
    }
  };

  const handleWardChange = (wName: string) => {
    setAreaWard(wName);
    const wObj = currentWardList.find((w) => w.name === wName);
    if (wObj && wObj.settlements.length > 0) {
      setSettlementSpecialPlace(wObj.settlements[0]);
    } else {
      setSettlementSpecialPlace('');
    }
  };

  const handleSettlementChange = (sName: string) => {
    setSettlementSpecialPlace(sName);
  };

  // Attachment / File Selection Handlers
  const handleFileFromLocalDrive = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = file.name;
    const fileUrl = URL.createObjectURL(file);

    if (activeUploadTarget === 'paymentProof') {
      setPaymentProofName(`📁 Local: ${fileName}`);
      alert(`✅ Uploaded payment proof "${fileName}" from Local Drive.`);
    } else if (activeUploadTarget === 'tourismLicense') {
      setTourismLicenseName(`📁 Local: ${fileName}`);
      alert(`✅ Uploaded BTO Tourism License "${fileName}" from Local Drive.`);
    } else if (activeUploadTarget === 'logo') {
      setLogoUrl(fileUrl);
      alert(`✅ Selected logo "${fileName}" from Local Drive.`);
    } else if (activeUploadTarget === 'coverImage') {
      setCoverImage(fileUrl);
      alert(`✅ Selected cover image "${fileName}" from Local Drive.`);
    }

    setActiveUploadTarget(null);
    setCloudUrlInput('');
  };

  const handleCloudAttach = (sourceType: 'Google Drive' | 'Google Photos') => {
    if (!cloudUrlInput.trim()) {
      alert(`Please enter a valid file link or file name from ${sourceType}.`);
      return;
    }

    const value = cloudUrlInput.trim();
    if (activeUploadTarget === 'paymentProof') {
      setPaymentProofName(`${sourceType === 'Google Drive' ? '☁️' : '📸'} ${sourceType}: ${value}`);
      alert(`✅ Attached payment receipt from ${sourceType}.`);
    } else if (activeUploadTarget === 'tourismLicense') {
      setTourismLicenseName(`${sourceType === 'Google Drive' ? '☁️' : '📸'} ${sourceType}: ${value}`);
      alert(`✅ Attached BTO License document from ${sourceType}.`);
    } else if (activeUploadTarget === 'logo') {
      if (value.startsWith('http')) {
        setLogoUrl(value);
      }
      alert(`✅ Linked logo from ${sourceType}: ${value}`);
    } else if (activeUploadTarget === 'coverImage') {
      if (value.startsWith('http')) {
        setCoverImage(value);
      }
      alert(`✅ Linked cover photo from ${sourceType}: ${value}`);
    }

    setActiveUploadTarget(null);
    setCloudUrlInput('');
  };

  const handleCompleteRegistration = () => {
    if (!businessName.trim() || !email.trim()) {
      alert('Please fill in required fields: Business Name and Email.');
      return;
    }

    const location: BotswanaLocation = {
      district: selectedDistrict,
      townVillage,
      areaWard,
      settlementSpecialPlace,
      manualAddress,
      lat: -19.98,
      lng: 23.41,
    };

    const reqData = {
      businessId: '',
      businessName,
      ownerUid: 'owner-registered-user',
      ownerEmail: email,
      category,
      packageTier: selectedPackage,
      paymentMethod,
      paymentProofUrl: 'https://example.com/payment_proof.pdf',
      locationSummary: `${townVillage}, ${selectedDistrict}`,
    };

    const fullListing = {
      ownerUid: 'owner-registered-user',
      businessName,
      category,
      bio: bio || 'Premier Botswana tourism operator offering exceptional safari hospitality.',
      miniBio: miniBio || `${category} located in ${townVillage}, ${selectedDistrict}`,
      email,
      officeLine,
      whatsapp,
      website,
      socialLinks: { facebook, instagram },
      packageTier: selectedPackage,
      location,
      featured: false,
      rating: 5.0,
      reviewCount: 0,
      priceRange: 'BWP $$$' as any,
      coverImage,
      logoUrl,
      galleryImages: [coverImage],
      licensesUrls: ['https://example.com/tourism_license.pdf'],
    };

    onSubmitOnboarding(reqData, fullListing);
    onClose();
    alert('🎉 Registration submitted! Saved to Firebase and queued for Admin verification.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full my-8 overflow-hidden shadow-2xl border border-stone-200 flex flex-col max-h-[90vh]">
        {/* Header Progress Indicator */}
        <div className="bg-stone-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 bg-stone-800 hover:bg-stone-700 rounded-full text-stone-300"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <span className="bg-amber-500 text-stone-950 font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase">
              Step {step} of 6
            </span>
            <span className="text-xs text-amber-300 font-semibold uppercase tracking-wider">
              New Business Onboarding
            </span>
          </div>

          <h3 className="text-xl font-extrabold mt-1">
            {step === 1 && 'STEP 1 — Business Information'}
            {step === 2 && 'STEP 2 — Package Selection'}
            {step === 3 && 'STEP 3 — Payment Section'}
            {step === 4 && 'STEP 4 — Botswana Location System'}
            {step === 5 && 'STEP 5 — Media & Documents'}
            {step === 6 && 'STEP 6 — Review & Submit'}
          </h3>

          {/* Progress Bar */}
          <div className="w-full bg-stone-800 h-2 rounded-full mt-4 overflow-hidden">
            <div
              className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full transition-all duration-300"
              style={{ width: `${(step / 6) * 100}%` }}
            />
          </div>
        </div>

        {/* Modal Form Body */}
        <div className="p-6 sm:p-8 flex-1 overflow-y-auto space-y-5 text-stone-800 custom-scrollbar">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Business Name *
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Okavango Sunset Eco Camp"
                    className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Category *
                  </label>
                  <div className="relative" ref={categoryRef}>
                    <button
                      type="button"
                      onClick={() => setIsCategoryOpen((prev) => !prev)}
                      className="w-full py-2.5 pl-3.5 pr-10 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:border-amber-500 cursor-pointer flex items-center justify-between text-left"
                    >
                      <span className="truncate">{category || 'Select Category'}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-stone-500 shrink-0 transition-transform duration-200 ${
                          isCategoryOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isCategoryOpen && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white border border-stone-200 rounded-xl shadow-2xl max-h-60 overflow-y-auto py-1 custom-scrollbar animate-in fade-in-50 duration-100">
                        {CATEGORIES.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              setCategory(cat);
                              setIsCategoryOpen(false);
                            }}
                            className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center justify-between hover:bg-amber-50 hover:text-amber-900 transition-colors ${
                              category === cat
                                ? 'bg-amber-100/60 text-amber-900 font-bold'
                                : 'text-stone-800'
                            }`}
                          >
                            <span>{cat}</span>
                            {category === cat && <Check className="w-3.5 h-3.5 text-amber-700 shrink-0" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Mini Bio (Short Card Tagline)
                </label>
                <input
                  type="text"
                  value={miniBio}
                  onChange={(e) => setMiniBio(e.target.value)}
                  placeholder="e.g. Premier riverfront safari lodge with 5-star elephant viewing."
                  className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Full Business Bio & Service Description
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  placeholder="Describe your lodge facilities, safari vehicles, Mokoro equipment, or guided tours..."
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Email *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="info@yourlodge.co.bw"
                    className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Office Line</label>
                  <input
                    type="text"
                    value={officeLine}
                    onChange={(e) => setOfficeLine(e.target.value)}
                    placeholder="+267 625 0123"
                    className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    WhatsApp *
                  </label>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+267 71 234 567"
                    className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-4">
              <p className="text-xs text-stone-600">
                Select a business subscription package for TourBots Botswana listing exposure:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    tier: 'Basic',
                    price: 'BWP 0 / mo',
                    features: ['Standard listing', 'Upload up to 2 photos', 'Basic analytics'],
                  },
                  {
                    tier: 'Professional',
                    price: 'BWP 450 / mo',
                    features: [
                      'Priority listing in search',
                      'Upload up to 2 videos & 15 photos',
                      'Promotions access',
                      'Verified badge after audit',
                    ],
                    recommended: true,
                  },
                  {
                    tier: 'Enterprise',
                    price: 'BWP 1,200 / mo',
                    features: [
                      'Top featured spot on home page',
                      'Upload up to 5 videos & 25 photos',
                      'Direct booking widget',
                      '24/7 Priority support',
                    ],
                  },
                ].map((p) => {
                  const isSelected = selectedPackage === p.tier;
                  return (
                    <div
                      key={p.tier}
                      onClick={() => setSelectedPackage(p.tier as PackageTier)}
                      className={`cursor-pointer rounded-2xl p-5 border-2 transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'border-amber-600 bg-amber-50/50 shadow-md ring-2 ring-amber-300'
                          : 'border-stone-200 bg-white hover:border-stone-300'
                      }`}
                    >
                      <div className="space-y-2">
                        {p.recommended && (
                          <span className="bg-amber-600 text-stone-950 font-bold text-[9px] px-2 py-0.5 rounded-full uppercase">
                            Most Popular
                          </span>
                        )}
                        <h4 className="font-extrabold text-base text-stone-900">{p.tier}</h4>
                        <p className="text-sm font-bold text-amber-700">{p.price}</p>

                        <ul className="text-xs text-stone-600 space-y-1.5 pt-2">
                          {p.features.map((f, i) => (
                            <li key={i} className="flex items-center gap-1.5">
                              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> {f}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-stone-900">Choose Botswana Payment Method</h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {['FNB', 'Orange Money', 'BTC Smega', 'MyZaka'].map((method) => (
                  <button
                    type="button"
                    key={method}
                    onClick={() => setPaymentMethod(method as any)}
                    className={`p-3 rounded-2xl border text-xs font-bold text-center transition-all ${
                      paymentMethod === method
                        ? 'border-amber-600 bg-amber-500 text-stone-950 shadow'
                        : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>

              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-2 text-xs text-stone-700">
                <p className="font-bold">Payment Instructions for {paymentMethod}:</p>
                {paymentMethod === 'Orange Money' && (
                  <p>
                    Deposit{' '}
                    <strong>
                      {selectedPackage === 'Basic'
                        ? 'BWP 0'
                        : selectedPackage === 'Enterprise'
                        ? 'BWP 1,200'
                        : 'BWP 450'}
                    </strong>{' '}
                    to Account Number: <strong className="text-stone-900 text-sm">72468080</strong> (TourBots Botswana Ltd).
                  </p>
                )}
                {paymentMethod === 'MyZaka' && (
                  <p>
                    Deposit{' '}
                    <strong>
                      {selectedPackage === 'Basic'
                        ? 'BWP 0'
                        : selectedPackage === 'Enterprise'
                        ? 'BWP 1,200'
                        : 'BWP 450'}
                    </strong>{' '}
                    to Account Number: <strong className="text-stone-900 text-sm">75666237</strong> (TourBots Botswana Ltd).
                  </p>
                )}
                {paymentMethod === 'BTC Smega' && (
                  <p>
                    Deposit{' '}
                    <strong>
                      {selectedPackage === 'Basic'
                        ? 'BWP 0'
                        : selectedPackage === 'Enterprise'
                        ? 'BWP 1,200'
                        : 'BWP 450'}
                    </strong>{' '}
                    to Account Number: <strong className="text-stone-900 text-sm">71234567</strong> (TourBots Botswana Ltd).
                  </p>
                )}
                {paymentMethod === 'FNB' && (
                  <p>
                    Deposit{' '}
                    <strong>
                      {selectedPackage === 'Basic'
                        ? 'BWP 0'
                        : selectedPackage === 'Enterprise'
                        ? 'BWP 1,200'
                        : 'BWP 450'}
                    </strong>{' '}
                    to Account Number: <strong className="text-stone-900 text-sm">6288-1029-3847</strong> (FNB - TourBots Botswana Ltd).
                  </p>
                )}
                <p>Reference: <strong className="text-stone-900">{businessName || 'YOUR-BUSINESS-NAME'}</strong></p>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Upload Payment Proof Receipt (PDF/JPEG)
                </label>
                <div
                  onClick={() => setActiveUploadTarget('paymentProof')}
                  className="border-2 border-dashed border-stone-300 rounded-2xl p-4 text-center space-y-2 bg-stone-50 hover:bg-amber-50/50 border-amber-300 transition-colors cursor-pointer group"
                >
                  <Upload className="w-6 h-6 text-amber-600 group-hover:scale-110 transition-transform mx-auto" />
                  <p className="text-xs font-bold text-stone-800">{paymentProofName}</p>
                  <p className="text-[10px] text-stone-500">
                    Click to attach file from <strong>Local Drive</strong>, <strong>Google Drive</strong>, or <strong>Google Photos</strong>.
                  </p>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveUploadTarget('paymentProof');
                      }}
                      className="px-2.5 py-1 text-[10px] font-bold bg-white border border-stone-200 rounded-lg text-stone-700 hover:bg-stone-100 shadow-xs"
                    >
                      📁 Local Drive
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveUploadTarget('paymentProof');
                      }}
                      className="px-2.5 py-1 text-[10px] font-bold bg-white border border-stone-200 rounded-lg text-stone-700 hover:bg-stone-100 shadow-xs"
                    >
                      ☁️ Google Drive
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveUploadTarget('paymentProof');
                      }}
                      className="px-2.5 py-1 text-[10px] font-bold bg-white border border-stone-200 rounded-lg text-stone-700 hover:bg-stone-100 shadow-xs"
                    >
                      📸 Google Photos
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-stone-900">
                  Cascading Botswana Location System
                </h4>
                <p className="text-xs text-stone-500 mt-0.5">
                  Select District → Town/Village → Area/Ward/Kgotla → Settlement/Special Place.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. DISTRICT */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    District *
                  </label>
                  <div className="relative" ref={districtRef}>
                    <button
                      type="button"
                      onClick={() => setIsDistrictOpen((prev) => !prev)}
                      className="w-full py-2.5 pl-3.5 pr-10 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:border-amber-500 cursor-pointer flex items-center justify-between text-left"
                    >
                      <span className="truncate">{selectedDistrict}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-stone-500 shrink-0 transition-transform duration-200 ${
                          isDistrictOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isDistrictOpen && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white border border-stone-200 rounded-xl shadow-2xl max-h-60 overflow-y-auto py-1 custom-scrollbar animate-in fade-in-50 duration-100">
                        {BOTSWANA_LOCATION_HIERARCHY.map((d) => (
                          <button
                            key={d.name}
                            type="button"
                            onClick={() => {
                              handleDistrictChange(d.name);
                              setIsDistrictOpen(false);
                            }}
                            className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center justify-between hover:bg-amber-50 hover:text-amber-900 transition-colors ${
                              selectedDistrict === d.name
                                ? 'bg-amber-100/60 text-amber-900 font-bold'
                                : 'text-stone-800'
                            }`}
                          >
                            <span>{d.name}</span>
                            {selectedDistrict === d.name && (
                              <Check className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. TOWN / VILLAGE */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Town / Village *
                  </label>
                  <div className="relative" ref={townRef}>
                    <button
                      type="button"
                      onClick={() => setIsTownOpen((prev) => !prev)}
                      className="w-full py-2.5 pl-3.5 pr-10 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:border-amber-500 cursor-pointer flex items-center justify-between text-left"
                    >
                      <span className="truncate">{townVillage || 'Select Town / Village'}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-stone-500 shrink-0 transition-transform duration-200 ${
                          isTownOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isTownOpen && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white border border-stone-200 rounded-xl shadow-2xl max-h-60 overflow-y-auto py-1 custom-scrollbar animate-in fade-in-50 duration-100">
                        {currentTownList.map((t) => (
                          <button
                            key={t.name}
                            type="button"
                            onClick={() => {
                              handleTownChange(t.name);
                              setIsTownOpen(false);
                            }}
                            className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center justify-between hover:bg-amber-50 hover:text-amber-900 transition-colors ${
                              townVillage === t.name
                                ? 'bg-amber-100/60 text-amber-900 font-bold'
                                : 'text-stone-800'
                            }`}
                          >
                            <span>{t.name}</span>
                            {townVillage === t.name && (
                              <Check className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. AREA / WARD / KGOTLA */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Area / Ward / Kgotla *
                  </label>
                  <div className="relative" ref={wardRef}>
                    <button
                      type="button"
                      onClick={() => setIsWardOpen((prev) => !prev)}
                      className="w-full py-2.5 pl-3.5 pr-10 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:border-amber-500 cursor-pointer flex items-center justify-between text-left"
                    >
                      <span className="truncate">{areaWard || 'Select Area / Ward / Kgotla'}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-stone-500 shrink-0 transition-transform duration-200 ${
                          isWardOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isWardOpen && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white border border-stone-200 rounded-xl shadow-2xl max-h-60 overflow-y-auto py-1 custom-scrollbar animate-in fade-in-50 duration-100">
                        {currentWardList.map((w) => (
                          <button
                            key={w.name}
                            type="button"
                            onClick={() => {
                              handleWardChange(w.name);
                              setIsWardOpen(false);
                            }}
                            className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center justify-between hover:bg-amber-50 hover:text-amber-900 transition-colors ${
                              areaWard === w.name
                                ? 'bg-amber-100/60 text-amber-900 font-bold'
                                : 'text-stone-800'
                            }`}
                          >
                            <span>{w.name}</span>
                            {areaWard === w.name && (
                              <Check className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* 4. SETTLEMENT / SPECIAL PLACE */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Settlement / Special Place *
                  </label>
                  <div className="relative" ref={settlementRef}>
                    <button
                      type="button"
                      onClick={() => setIsSettlementOpen((prev) => !prev)}
                      className="w-full py-2.5 pl-3.5 pr-10 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:border-amber-500 cursor-pointer flex items-center justify-between text-left"
                    >
                      <span className="truncate">
                        {settlementSpecialPlace || 'Select Settlement / Special Place'}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-stone-500 shrink-0 transition-transform duration-200 ${
                          isSettlementOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isSettlementOpen && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white border border-stone-200 rounded-xl shadow-2xl max-h-60 overflow-y-auto py-1 custom-scrollbar animate-in fade-in-50 duration-100">
                        {currentSettlementList.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => {
                              handleSettlementChange(s);
                              setIsSettlementOpen(false);
                            }}
                            className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center justify-between hover:bg-amber-50 hover:text-amber-900 transition-colors ${
                              settlementSpecialPlace === s
                                ? 'bg-amber-100/60 text-amber-900 font-bold'
                                : 'text-stone-800'
                            }`}
                          >
                            <span>{s}</span>
                            {settlementSpecialPlace === s && (
                              <Check className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5 */}
          {step === 5 && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-stone-900">Media & Tourism Licenses</h4>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-stone-700">
                      Cover Photo
                    </label>
                    <button
                      type="button"
                      onClick={() => setActiveUploadTarget('coverImage')}
                      className="text-[11px] font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1"
                    >
                      <Upload className="w-3 h-3" /> Attach Cover Photo
                    </button>
                  </div>
                  <input
                    type="text"
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    placeholder="Enter URL or click Attach"
                    className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-stone-700">
                      Business Logo
                    </label>
                    <button
                      type="button"
                      onClick={() => setActiveUploadTarget('logo')}
                      className="text-[11px] font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1"
                    >
                      <Upload className="w-3 h-3" /> Attach Logo
                    </button>
                  </div>
                  <input
                    type="text"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="Enter URL or click Attach"
                    className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Botswana Tourism License (BTO PDF / Document)
                  </label>
                  <div
                    onClick={() => setActiveUploadTarget('tourismLicense')}
                    className="border-2 border-dashed border-stone-300 rounded-2xl p-4 text-center space-y-2 bg-stone-50 hover:bg-amber-50/50 border-amber-300 transition-colors cursor-pointer group"
                  >
                    <FileText className="w-6 h-6 text-amber-600 group-hover:scale-110 transition-transform mx-auto" />
                    <p className="text-xs font-bold text-stone-800">{tourismLicenseName}</p>
                    <p className="text-[10px] text-stone-500">
                      Click to attach BTO Tourism License from <strong>Local Drive</strong>, <strong>Google Drive</strong>, or <strong>Google Photos</strong>.
                    </p>
                    <div className="flex items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveUploadTarget('tourismLicense');
                        }}
                        className="px-2.5 py-1 text-[10px] font-bold bg-white border border-stone-200 rounded-lg text-stone-700 hover:bg-stone-100 shadow-xs"
                      >
                        📁 Local Drive
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveUploadTarget('tourismLicense');
                        }}
                        className="px-2.5 py-1 text-[10px] font-bold bg-white border border-stone-200 rounded-lg text-stone-700 hover:bg-stone-100 shadow-xs"
                      >
                        ☁️ Google Drive
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveUploadTarget('tourismLicense');
                        }}
                        className="px-2.5 py-1 text-[10px] font-bold bg-white border border-stone-200 rounded-lg text-stone-700 hover:bg-stone-100 shadow-xs"
                      >
                        📸 Google Photos
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6 */}
          {step === 6 && (
            <div className="space-y-4 bg-stone-50 p-5 rounded-2xl border border-stone-200 text-xs">
              <h4 className="text-sm font-bold text-stone-900">Review Onboarding Summary</h4>

              <div className="space-y-2 text-stone-700">
                <p>
                  <strong className="text-stone-900">Business Name:</strong>{' '}
                  {businessName || 'Not specified'}
                </p>
                <p>
                  <strong className="text-stone-900">Category:</strong> {category}
                </p>
                <p>
                  <strong className="text-stone-900">Package Selected:</strong> {selectedPackage}
                </p>
                <p>
                  <strong className="text-stone-900">Location:</strong> {townVillage},{' '}
                  {selectedDistrict}
                </p>
                <p>
                  <strong className="text-stone-900">Contact WhatsApp:</strong> {whatsapp}
                </p>
              </div>

              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-[11px] text-amber-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  Upon clicking complete, your data is saved permanently to Firebase and queued for Admin verification.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Modal Actions Footer */}
        <div className="p-4 bg-stone-100 border-t border-stone-200 flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="py-2.5 px-4 bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold text-xs rounded-xl flex items-center gap-1 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <span />
          )}

          {step < 6 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="py-2.5 px-5 bg-stone-900 hover:bg-stone-800 text-amber-400 font-bold text-xs rounded-xl flex items-center gap-1 shadow transition-colors"
            >
              Next Step <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCompleteRegistration}
              className="py-2.5 px-6 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5 transition-all"
            >
              <Check className="w-4 h-4" /> Complete Registration
            </button>
          )}
        </div>
      </div>

      {/* Hidden File Input for Local Drive Selection */}
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileFromLocalDrive}
        className="hidden"
        accept="image/*,.pdf,.doc,.docx"
      />

      {/* Interactive Attachment Source Picker Modal */}
      {activeUploadTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 animate-in fade-in-50 zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <Upload className="w-4 h-4 text-amber-600" />
                Select Attachment Source
              </h3>
              <button
                type="button"
                onClick={() => {
                  setActiveUploadTarget(null);
                  setCloudUrlInput('');
                }}
                className="p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {/* Option 1: Local Drive */}
              <div className="p-3.5 border border-stone-200 rounded-xl bg-stone-50 hover:bg-amber-50/50 hover:border-amber-300 transition-colors">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                      📁 Local Drive / Computer
                    </p>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Attach photos or PDF/DOC documents directly from your device storage.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-stone-900 text-amber-400 text-xs font-bold rounded-lg hover:bg-stone-800 shadow-xs shrink-0 cursor-pointer"
                  >
                    Browse Local
                  </button>
                </div>
              </div>

              {/* Option 2: Google Drive */}
              <div className="p-3.5 border border-stone-200 rounded-xl bg-stone-50 space-y-2">
                <div>
                  <p className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                    ☁️ Google Drive
                  </p>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Paste document link or file name hosted on Google Drive.
                  </p>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={cloudUrlInput}
                    onChange={(e) => setCloudUrlInput(e.target.value)}
                    placeholder="e.g. drive.google.com/file/d/..."
                    className="flex-1 px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleCloudAttach('Google Drive')}
                    className="px-3 py-1.5 bg-amber-600 text-white text-xs font-bold rounded-lg hover:bg-amber-700 shrink-0 cursor-pointer"
                  >
                    Attach
                  </button>
                </div>
              </div>

              {/* Option 3: Google Photos */}
              <div className="p-3.5 border border-stone-200 rounded-xl bg-stone-50 space-y-2">
                <div>
                  <p className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                    📸 Google Photos
                  </p>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Paste photo link or shared image from Google Photos library.
                  </p>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={cloudUrlInput}
                    onChange={(e) => setCloudUrlInput(e.target.value)}
                    placeholder="e.g. photos.google.com/share/..."
                    className="flex-1 px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleCloudAttach('Google Photos')}
                    className="px-3 py-1.5 bg-amber-600 text-white text-xs font-bold rounded-lg hover:bg-amber-700 shrink-0 cursor-pointer"
                  >
                    Attach
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
