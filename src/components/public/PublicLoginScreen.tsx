import React, { useState } from 'react';
import {
  Compass,
  UserCheck,
  Briefcase,
  Phone,
  Sparkles,
  ArrowRight,
  Globe,
  MapPin,
  Trees,
  Hotel,
} from 'lucide-react';
import { UserRole } from '../../types';

interface PublicLoginScreenProps {
  onLoginAsRole: (role: 'tourist' | 'business') => void;
}

export const PublicLoginScreen: React.FC<PublicLoginScreenProps> = ({ onLoginAsRole }) => {
  const [phoneInput, setPhoneInput] = useState('');
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);
  const [selectedRoleForPhone, setSelectedRoleForPhone] = useState<'tourist' | 'business'>('tourist');

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneInput.length < 7) {
      alert('Please enter a valid Botswana phone number (+267...)');
      return;
    }
    setIsPhoneModalOpen(false);
    onLoginAsRole(selectedRoleForPhone);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-stone-950 font-sans overflow-hidden">
      {/* Background Scenic Tourism Image with Vignette */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-45 scale-105 transition-transform duration-10000"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1920&q=80')`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/80 to-amber-950/40" />

      {/* Main Login Card - Strictly Tourist & Business Only */}
      <div className="relative z-10 max-w-lg w-full bg-stone-900/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-stone-800 shadow-2xl shadow-black/80 space-y-6">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center mb-1">
            <img
              src="/tourbots-logo.png"
              alt="TourBots Official Logo"
              className="w-24 h-24 sm:w-28 sm:h-28 object-contain rounded-2xl shadow-xl shadow-black/60 border border-stone-800/80 bg-stone-950/40 p-1"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            TourBots <span className="text-amber-400">Botswana</span>
          </h1>
          <p className="text-amber-200/90 text-sm font-medium">
            “Discover Botswana With Ease”
          </p>
          <div className="flex items-center justify-center gap-4 text-xs text-stone-400 pt-1">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-amber-500" /> Okavango & Chobe
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> AI Safari Guide
            </span>
          </div>
        </div>

        {/* Primary User Entry: Exactly 2 Roles */}
        <div className="space-y-3 pt-2">
          <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider text-center">
            Select Your Experience to Enter
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Option 1: Tourist */}
            <button
              onClick={() => onLoginAsRole('tourist')}
              className="p-4 rounded-2xl bg-gradient-to-br from-stone-800 to-stone-850 hover:from-amber-950/60 hover:to-amber-900/40 border border-stone-700/80 hover:border-amber-500/50 text-left transition-all active:scale-98 group shadow-lg flex flex-col justify-between space-y-3"
            >
              <div className="flex items-center justify-between w-full">
                <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 group-hover:bg-amber-500 group-hover:text-stone-950 transition-colors">
                  <UserCheck className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-stone-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base group-hover:text-amber-300 transition-colors">
                  Tourist Explorer
                </h3>
                <p className="text-stone-400 text-xs mt-0.5 leading-snug">
                  Explore wildlife, safari lodges, activities, & smart AI travel assistant.
                </p>
              </div>
              <div className="pt-2 border-t border-stone-800/80 flex items-center gap-1.5 text-[11px] font-semibold text-amber-400">
                <Trees className="w-3.5 h-3.5" />
                <span>Enter as Tourist</span>
              </div>
            </button>

            {/* Option 2: Business */}
            <button
              onClick={() => onLoginAsRole('business')}
              className="p-4 rounded-2xl bg-gradient-to-br from-stone-800 to-stone-850 hover:from-teal-950/60 hover:to-teal-900/40 border border-stone-700/80 hover:border-teal-500/50 text-left transition-all active:scale-98 group shadow-lg flex flex-col justify-between space-y-3"
            >
              <div className="flex items-center justify-between w-full">
                <div className="p-2.5 rounded-xl bg-teal-500/20 text-teal-400 group-hover:bg-teal-500 group-hover:text-stone-950 transition-colors">
                  <Briefcase className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-stone-500 group-hover:text-teal-400 group-hover:translate-x-0.5 transition-all" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base group-hover:text-teal-300 transition-colors">
                  Business Operator
                </h3>
                <p className="text-stone-400 text-xs mt-0.5 leading-snug">
                  Manage lodge listings, bookings, analytics, promotions, & guest experiences.
                </p>
              </div>
              <div className="pt-2 border-t border-stone-800/80 flex items-center gap-1.5 text-[11px] font-semibold text-teal-400">
                <Hotel className="w-3.5 h-3.5" />
                <span>Enter as Operator</span>
              </div>
            </button>
          </div>
        </div>

        {/* Secondary Authentication Methods (Google & Phone) */}
        <div className="space-y-2.5 pt-1">
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-stone-800" />
            <span className="flex-shrink mx-3 text-[10px] text-stone-500 uppercase tracking-wider font-bold">
              Or Sign In With
            </span>
            <div className="flex-grow border-t border-stone-800" />
          </div>

          <button
            onClick={() => onLoginAsRole('tourist')}
            className="w-full py-3 px-4 bg-stone-800 hover:bg-stone-750 text-white border border-stone-700/80 font-semibold rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm transition-colors shadow-sm"
          >
            <Globe className="w-4 h-4 text-blue-400" />
            <span>Continue with Google Account</span>
          </button>

          <button
            onClick={() => {
              setSelectedRoleForPhone('tourist');
              setIsPhoneModalOpen(true);
            }}
            className="w-full py-3 px-4 bg-stone-800 hover:bg-stone-750 text-stone-200 border border-stone-700/80 font-semibold rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm transition-colors shadow-sm"
          >
            <Phone className="w-4 h-4 text-amber-400" />
            <span>Continue with Botswana Mobile Phone (+267)</span>
          </button>
        </div>

        {/* Footer info */}
        <div className="pt-4 border-t border-stone-800 text-center text-xs text-stone-500 space-y-1">
          <p>© 2026 TourBots Botswana • Official Tourism Super App</p>
          <div className="flex items-center justify-center gap-4 text-[11px] text-stone-400">
            <a href="#terms" className="hover:text-amber-400">
              Terms of Service
            </a>
            <span>•</span>
            <a href="#privacy" className="hover:text-amber-400">
              Privacy Policy
            </a>
          </div>
        </div>
      </div>

      {/* Phone Auth Modal */}
      {isPhoneModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl max-w-md w-full p-6 space-y-4 text-stone-100 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Botswana Phone Login</h3>
                <p className="text-xs text-stone-400">Enter mobile number for SMS verification</p>
              </div>
            </div>

            <form onSubmit={handlePhoneSubmit} className="space-y-3.5 pt-1">
              <div>
                <label className="block text-xs font-medium text-stone-300 mb-1">
                  Access Role
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRoleForPhone('tourist')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                      selectedRoleForPhone === 'tourist'
                        ? 'bg-amber-500 text-stone-950 shadow'
                        : 'bg-stone-950 border border-stone-800 text-stone-400 hover:text-white'
                    }`}
                  >
                    Tourist
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRoleForPhone('business')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                      selectedRoleForPhone === 'business'
                        ? 'bg-teal-500 text-stone-950 shadow'
                        : 'bg-stone-950 border border-stone-800 text-stone-400 hover:text-white'
                    }`}
                  >
                    Business
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300 mb-1">
                  Phone Number
                </label>
                <div className="flex gap-2">
                  <span className="bg-stone-950 border border-stone-800 rounded-xl px-3 py-2.5 text-sm text-amber-400 font-bold flex items-center">
                    +267
                  </span>
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="71 234 567"
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsPhoneModalOpen(false)}
                  className="w-1/2 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 text-sm font-bold shadow"
                >
                  Continue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
