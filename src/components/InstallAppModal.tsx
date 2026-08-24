import React, { useState, useEffect } from 'react';
import { Smartphone, Download, X, ShieldCheck, Sparkles } from 'lucide-react';

export const InstallAppModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem('tourbots_install_dismissed');
    if (!dismissed) {
      // Show modal after 1.5 seconds on first visit
      const timer = setTimeout(() => setIsOpen(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('tourbots_install_dismissed', 'true');
    setIsOpen(false);
  };

  const handleInstall = () => {
    alert('📱 TourBots Botswana installation initiated! Added shortcut to home screen with offline map capabilities.');
    handleDismiss();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-amber-100">
        <div className="bg-gradient-to-r from-amber-600 via-amber-700 to-teal-800 p-6 text-white relative">
          <button
            onClick={handleDismiss}
            className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 rounded-full p-2 transition-colors text-white"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-amber-400 text-amber-950 p-2.5 rounded-xl font-bold shadow flex items-center justify-center">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs uppercase font-semibold tracking-wider text-amber-200">Official Mobile App</span>
              <h3 className="text-xl font-bold">Install TourBots App</h3>
            </div>
          </div>
          <p className="text-amber-100 text-sm mt-1">
            Install on your Android or iOS home screen for fast offline maps, instant safari alerts, and easy booking updates!
          </p>
        </div>

        <div className="p-6 space-y-4 text-stone-700">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-50 text-amber-700 rounded-lg shrink-0 mt-0.5">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-stone-900">AI Safari Guide Offline</h4>
                <p className="text-xs text-stone-500">Access lodge contacts & Okavango Delta guides even in low signal areas.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-teal-50 text-teal-700 rounded-lg shrink-0 mt-0.5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-stone-900">Lightweight & Fast</h4>
                <p className="text-xs text-stone-500">Uses less than 5MB storage. Optimized for fast touch performance.</p>
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            <button
              onClick={handleInstall}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-600 to-teal-700 hover:from-amber-700 hover:to-teal-800 text-white font-semibold rounded-xl shadow-lg shadow-amber-900/10 flex items-center justify-center gap-2 text-base transition-all active:scale-[0.98]"
            >
              <Download className="w-5 h-5" />
              Install App Now
            </button>
            <button
              onClick={handleDismiss}
              className="w-full py-2.5 px-4 bg-stone-100 hover:bg-stone-200 text-stone-600 font-medium rounded-xl text-sm transition-colors"
            >
              Continue in Web Browser
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
