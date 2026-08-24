import React from 'react';
import { ShieldAlert, ArrowLeft, Lock, UserX, LogIn } from 'lucide-react';

interface AdminUnauthorizedScreenProps {
  userEmail?: string | null;
  onGoToAdminLogin: () => void;
  onReturnToPublicApp: () => void;
}

export const AdminUnauthorizedScreen: React.FC<AdminUnauthorizedScreenProps> = ({
  userEmail,
  onGoToAdminLogin,
  onReturnToPublicApp,
}) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-stone-950 font-sans text-stone-100">
      <div className="max-w-md w-full bg-stone-900 border border-rose-900/60 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-center">
        <div className="inline-flex p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 mb-1">
          <ShieldAlert className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black text-white">Access Denied</h1>
          <p className="text-sm text-stone-300">
            Administrative Privileges Required
          </p>
        </div>

        <div className="bg-stone-950/80 border border-stone-800 rounded-2xl p-4 text-left space-y-2 text-xs">
          <div className="flex items-center gap-2 text-rose-300 font-semibold">
            <UserX className="w-4 h-4" />
            <span>Unauthorized Account</span>
          </div>
          <p className="text-stone-400 leading-relaxed">
            {userEmail ? (
              <>
                The account <span className="text-amber-300 font-mono">{userEmail}</span> is not registered as an authorized administrator of TourBots Botswana.
              </>
            ) : (
              'You attempted to access the private administrative control center without administrative authorization.'
            )}
          </p>
          <p className="text-stone-500 text-[11px] pt-1">
            Protected administrative data, concessionaire queues, and financial records remain secure.
          </p>
        </div>

        <div className="space-y-3 pt-2">
          <button
            onClick={onGoToAdminLogin}
            className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow flex items-center justify-center gap-2 text-sm transition-colors"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In with Designated Admin Account</span>
          </button>

          <button
            onClick={onReturnToPublicApp}
            className="w-full py-3 px-4 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 font-semibold rounded-xl flex items-center justify-center gap-2 text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Public TourBots App</span>
          </button>
        </div>

        <div className="pt-2 text-center text-[11px] text-stone-500">
          Error Code: 403_ADMIN_FORBIDDEN • Security Audit Logged
        </div>
      </div>
    </div>
  );
};
