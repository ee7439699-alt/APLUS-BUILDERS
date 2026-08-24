import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Save,
  CheckCircle2,
  AlertTriangle,
  Link2,
  Users,
  EyeOff,
  HelpCircle,
  ExternalLink,
  MessageSquare,
  Lock,
} from 'lucide-react';
import {
  getEmergencyWhatsAppGroupUrl,
  saveEmergencyWhatsAppGroupUrl,
  validateWhatsAppGroupUrl,
  getBusinessPrivateData,
} from '../../services/firestoreService';

interface EmergencyAssistanceSettingsSectionProps {
  businessId: string;
  onSaved?: () => void;
}

export const EmergencyAssistanceSettingsSection: React.FC<EmergencyAssistanceSettingsSectionProps> = ({
  businessId,
  onSaved,
}) => {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const currentUrl = await getEmergencyWhatsAppGroupUrl(businessId);
        setUrl(currentUrl || '');
      } catch (e) {
        console.error('Failed to load emergency WhatsApp group URL:', e);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [businessId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const validation = validateWhatsAppGroupUrl(url);
    if (!validation.valid) {
      setErrorMsg(validation.error || 'Please enter a valid WhatsApp URL.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await saveEmergencyWhatsAppGroupUrl(businessId, url);
      if (res.success) {
        setSuccessMsg('Emergency & Guest Assistance WhatsApp group URL saved securely!');
        if (onSaved) onSaved();
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        setErrorMsg(res.error || 'Failed to save settings.');
      }
    } catch (e: any) {
      setErrorMsg(e.message || 'An error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-rose-600 text-white rounded-xl shadow-xs">
              <ShieldAlert className="w-4 h-4" />
            </span>
            <h3 className="text-base font-extrabold text-stone-900">
              Emergency & Guest Assistance Settings
            </h3>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Configure the dedicated on-duty management WhatsApp group for receiving message-based guest escalations.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-rose-50 text-rose-900 px-3 py-1.5 rounded-xl border border-rose-200 text-[11px] font-bold shrink-0">
          <Lock className="w-3.5 h-3.5 text-rose-700" />
          <span>Authorized Operators Only</span>
        </div>
      </div>

      {/* Status Messages */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-300 text-rose-900 p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* URL Configuration Input */}
        <div className="space-y-2">
          <label className="block text-xs font-extrabold text-stone-800 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-amber-700" />
              Emergency Escalation WhatsApp Group URL
            </span>
            <span className="text-[10px] text-stone-400 font-normal">
              e.g. https://chat.whatsapp.com/ABC123xyz...
            </span>
          </label>

          <input
            type="url"
            required
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="https://chat.whatsapp.com/..."
            className="w-full py-3 px-4 bg-stone-50 border border-stone-300 rounded-2xl text-xs font-bold text-stone-900 placeholder-stone-400 focus:outline-none focus:border-rose-500 focus:bg-white transition-all shadow-xs"
          />

          <p className="text-[11px] text-stone-500 leading-relaxed">
            Paste the WhatsApp group invitation URL for your management team. When a tourist submits an urgent assistance message, it will be automatically delivered directly to this group.
          </p>
        </div>

        {/* Security & Access Guidelines Card */}
        <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-2.5 text-xs text-stone-700">
          <h4 className="font-bold text-stone-900 flex items-center gap-1.5 text-xs">
            <Users className="w-4 h-4 text-stone-700" />
            Security & Team Composition Rules
          </h4>
          <ul className="space-y-1.5 text-[11px] text-stone-600 list-disc list-inside">
            <li>
              <strong>Management Only:</strong> The management WhatsApp group should contain only selected management and on-duty personnel.
            </li>
            <li>
              <strong>Exclusion Rule:</strong> Tour guides should <em>not</em> automatically be included in this group to protect guest escalation privacy.
            </li>
            <li>
              <strong>Privacy Protection:</strong> Phone numbers, WhatsApp contacts, and group members are <em>never</em> shown to tourists.
            </li>
          </ul>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving || isLoading}
            className="py-3 px-6 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-extrabold text-xs rounded-2xl shadow-md flex items-center gap-2 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving URL...' : 'Save Emergency Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};
