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
} from 'lucide-react';
import { UserRole } from '../types';

interface LoginScreenProps {
  onLoginAsRole: (role: UserRole) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginAsRole }) => {
  const [phoneInput, setPhoneInput] = useState('');
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneInput.length < 7) {
      alert('Please enter a valid Botswana phone number (+267...)');
      return;
    }
    onLoginAsRole('tourist');
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-stone-950 font-sans overflow-hidden">
      {/* Background Scenic Tourism Image with Vignette */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 scale-105 transition-transform duration-10000"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1920&q=80')`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/80 to-amber-950/40" />

      {/* Main Login Card */}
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
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> AI Travel Guide
            </span>
          </div>
        </div>

        {/* Demo Dashboard Preview Section - Exactly Tourist and Business */}
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-left space-y-3">
          <div className="flex items-center gap-2 text-amber-300 font-semibold text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Select Your Tourism Portal</span>
          </div>
          <p className="text-xs text-stone-300">
            Explore and test interactive role dashboards directly:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={() => onLoginAsRole('tourist')}
              className="py-3 px-4 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-bold rounded-xl shadow flex items-center justify-between text-sm transition-all active:scale-98"
            >
              <span className="flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                Tourist Explorer
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onLoginAsRole('business')}
              className="py-3 px-4 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-500 hover:to-teal-600 text-white font-bold rounded-xl shadow flex items-center justify-between text-sm transition-all active:scale-98"
            >
              <span className="flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                Business Operator
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Auth Buttons */}
        <div className="space-y-3 pt-2">
          <button
            onClick={() => onLoginAsRole('tourist')}
            className="w-full py-3.5 px-4 bg-stone-800 hover:bg-stone-700 text-white border border-stone-700 font-semibold rounded-xl flex items-center justify-center gap-2 text-sm transition-colors"
          >
            <Globe className="w-4 h-4 text-blue-400" />
            Continue with Google
          </button>

          <button
            onClick={() => setIsPhoneModalOpen(true)}
            className="w-full py-3.5 px-4 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 font-semibold rounded-xl flex items-center justify-center gap-2 text-sm transition-colors"
          >
            <Phone className="w-4 h-4 text-amber-400" />
            Continue with Phone Number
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl max-w-md w-full p-6 space-y-4 text-stone-100 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Botswana Phone Login</h3>
                <p className="text-xs text-stone-400">Receive instant SMS verification code</p>
              </div>
            </div>

            <form onSubmit={handlePhoneSubmit} className="space-y-3 pt-2">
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
                  Send Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
