import React, { useState } from 'react';
import {
  Shield,
  Lock,
  ArrowRight,
  Sparkles,
  AlertTriangle,
  Globe,
  Compass,
  CheckCircle2,
  KeyRound,
  ArrowLeft,
} from 'lucide-react';
import {
  loginAdminWithCredentials,
  loginAdminWithGoogle,
  quickAuthenticateDesignatedAdmin,
  DESIGNATED_ADMIN_EMAILS,
} from '../../services/adminAuthService';
import { AdminUserProfile } from '../../types';

interface AdminLoginScreenProps {
  onAdminAuthenticated: (profile: AdminUserProfile) => void;
  onReturnToPublicApp: () => void;
}

export const AdminLoginScreen: React.FC<AdminLoginScreenProps> = ({
  onAdminAuthenticated,
  onReturnToPublicApp,
}) => {
  const [email, setEmail] = useState('ee7439699@gmail.com');
  const [password, setPassword] = useState('••••••••••••');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await loginAdminWithCredentials(email, password);
      if (result.success && result.profile) {
        onAdminAuthenticated(result.profile);
      } else {
        setError(result.error || 'Invalid credentials or unauthorized account.');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsLoading(true);

    try {
      const result = await loginAdminWithGoogle();
      if (result.success && result.profile) {
        onAdminAuthenticated(result.profile);
      } else {
        setError(result.error || 'Google account not authorized for administrative access.');
      }
    } catch (err: any) {
      setError(err.message || 'Google authentication error.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAdminDemo = () => {
    const profile = quickAuthenticateDesignatedAdmin();
    onAdminAuthenticated(profile);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-stone-950 font-sans overflow-hidden">
      {/* Background Matrix/Subtle Grid + Vignette */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-25 scale-105"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1920&q=80')`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/90 to-emerald-950/30" />

      {/* Main Admin Card */}
      <div className="relative z-10 max-w-md w-full bg-stone-900/95 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-emerald-500/30 shadow-2xl shadow-black/90 space-y-6">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center mb-1">
            <img
              src="/tourbots-logo.png"
              alt="TourBots Official Logo"
              className="w-24 h-24 sm:w-28 sm:h-28 object-contain rounded-2xl shadow-xl shadow-black/70 border border-emerald-500/30 bg-stone-950/60 p-1"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold uppercase tracking-wider">
            <KeyRound className="w-3 h-3" />
            <span>Private Operations Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            TourBots <span className="text-emerald-400">Admin Control</span>
          </h1>
          <p className="text-stone-400 text-xs font-medium">
            Botswana Tourism Platform Governance & Master Management
          </p>
        </div>

        {/* Security Warning / Protocol Banner */}
        <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-3.5 text-left space-y-2">
          <div className="flex items-center gap-2 text-emerald-300 font-semibold text-xs uppercase tracking-wider">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>Designated Administrator Access Only</span>
          </div>
          <p className="text-[11px] text-stone-300 leading-relaxed">
            Administrative access is restricted to the designated account (<span className="text-emerald-300 font-mono">ee7439699@gmail.com</span>). Unauthorized access attempts are monitored in the immutable audit log.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-rose-950/60 border border-rose-500/40 rounded-2xl p-3 text-rose-200 text-xs flex items-start gap-2.5 animate-shake">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-rose-300">Authentication Failed</p>
              <p className="text-[11px] leading-tight text-rose-200/90">{error}</p>
            </div>
          </div>
        )}

        {/* Admin Login Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1">
              Administrator Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ee7439699@gmail.com"
              className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 font-mono transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1">
              Security Key / Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 font-mono transition-colors"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-stone-950 font-bold rounded-xl shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-2 text-sm transition-all active:scale-98 disabled:opacity-50"
          >
            {isLoading ? (
              <span>Verifying Admin Credentials...</span>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>Sign In to Admin Portal</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Quick OAuth & One-Click Designated Admin Sign In */}
        <div className="space-y-2.5 pt-1">
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-stone-800" />
            <span className="flex-shrink mx-3 text-[10px] text-stone-500 uppercase tracking-wider font-bold">
              Or Administrator OAuth
            </span>
            <div className="flex-grow border-t border-stone-800" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full py-2.5 px-4 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 font-semibold rounded-xl flex items-center justify-center gap-2 text-xs transition-colors"
          >
            <Globe className="w-4 h-4 text-emerald-400" />
            <span>Continue with Google Administrator</span>
          </button>

          <button
            type="button"
            onClick={handleQuickAdminDemo}
            className="w-full py-2.5 px-4 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold rounded-xl flex items-center justify-center gap-2 text-xs transition-colors"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Quick Sign-In as Designated Admin (ee7439699@gmail.com)</span>
          </button>
        </div>

        {/* Return to Public Portal Footer */}
        <div className="pt-3 border-t border-stone-800 text-center space-y-2">
          <button
            type="button"
            onClick={onReturnToPublicApp}
            className="text-xs text-stone-400 hover:text-amber-400 font-medium flex items-center justify-center gap-1.5 mx-auto transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Public TourBots App</span>
          </button>
          <p className="text-[10px] text-stone-600">
            TourBots Botswana Platform Governance • Strictly Confidential
          </p>
        </div>
      </div>
    </div>
  );
};
