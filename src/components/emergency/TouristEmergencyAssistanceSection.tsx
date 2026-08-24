import React, { useState } from 'react';
import {
  AlertTriangle,
  Send,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  PhoneCall,
  User,
  Home,
  MessageSquare,
} from 'lucide-react';
import { BusinessListing, EmergencyEscalationSubject, EmergencyEscalation } from '../../types';
import {
  submitEmergencyEscalation,
  getEmergencyWhatsAppGroupUrl,
} from '../../services/firestoreService';

interface TouristEmergencyAssistanceSectionProps {
  business: BusinessListing;
  initialExpanded?: boolean;
  onSuccess?: (escalation: EmergencyEscalation) => void;
}

const EMERGENCY_SUBJECTS: EmergencyEscalationSubject[] = [
  'Medical Emergency',
  'Safety Concern',
  'Accommodation Issue',
  'Service Issue',
  'Lost Property',
  'Tour Guide Issue',
  'Urgent Assistance',
  'Other',
];

export const TouristEmergencyAssistanceSection: React.FC<TouristEmergencyAssistanceSectionProps> = ({
  business,
  initialExpanded = true,
  onSuccess,
}) => {
  const [isExpanded, setIsExpanded] = useState(initialExpanded);
  const [subject, setSubject] = useState<EmergencyEscalationSubject>('Medical Emergency');
  const [message, setMessage] = useState('');
  const [guestName, setGuestName] = useState('');
  const [lodgeOrRoomNumber, setLodgeOrRoomNumber] = useState('');
  const [callbackNumber, setCallbackNumber] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setErrorMsg('Please describe your emergency or assistance request.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      // 1. Submit message to database and retrieve configured WhatsApp escalation group
      const res = await submitEmergencyEscalation({
        businessId: business.id,
        businessName: business.businessName,
        subject,
        message,
        guestName,
        lodgeOrRoomNumber,
        callbackNumber,
      });

      // 2. Retrieve the WhatsApp group URL configured by the business for management delivery
      const groupUrl = await getEmergencyWhatsAppGroupUrl(business.id);

      // 3. Mark delivery success
      setSubmittedSuccess(true);
      if (onSuccess && res.escalation) {
        onSuccess(res.escalation);
      }
    } catch (err: any) {
      console.error('Failed to dispatch emergency escalation:', err);
      setErrorMsg('Failed to deliver message. Please retry or contact front reception desk.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setMessage('');
    setGuestName('');
    setLodgeOrRoomNumber('');
    setCallbackNumber('');
    setSubmittedSuccess(false);
    setErrorMsg('');
  };

  return (
    <div className="bg-rose-50/70 border border-rose-200 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xs">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-rose-600 text-white rounded-xl shadow-xs">
              <ShieldAlert className="w-4 h-4" />
            </span>
            <h3 className="font-extrabold text-stone-900 text-base">
              Emergency & Guest Assistance
            </h3>
          </div>
          <h4 className="text-xs font-bold text-rose-900 pt-0.5">Need urgent assistance?</h4>
          <p className="text-xs text-stone-600 leading-relaxed">
            If you are experiencing an emergency or need immediate assistance, please send us a
            message. Your message will be delivered directly to the management team currently on duty.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1.5 rounded-xl bg-white hover:bg-stone-100 text-stone-700 border border-rose-200 transition-colors shrink-0 cursor-pointer"
          title={isExpanded ? 'Collapse form' : 'Expand form'}
        >
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Confirmation State */}
      {submittedSuccess && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-5 space-y-3 animate-fade-in text-emerald-950">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <h5 className="font-extrabold text-sm text-emerald-900">
                Message Delivered Successfully
              </h5>
              <p className="text-xs font-medium text-emerald-800 leading-relaxed">
                Your message has been successfully delivered to our management team.
              </p>
              <p className="text-xs font-bold text-emerald-900">
                We will respond as quickly as possible.
              </p>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleReset}
              className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              Send Another Message
            </button>
          </div>
        </div>
      )}

      {/* Active Form */}
      {isExpanded && !submittedSuccess && (
        <form onSubmit={handleSendMessage} className="space-y-4 pt-1">
          {errorMsg && (
            <div className="bg-rose-100 border border-rose-300 text-rose-900 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Subject Dropdown */}
          <div>
            <label className="block text-xs font-bold text-stone-800 mb-1">
              Subject <span className="text-rose-600">*</span>
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as EmergencyEscalationSubject)}
              className="w-full py-2.5 px-3.5 bg-white border border-stone-300 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:border-rose-500 shadow-xs cursor-pointer"
            >
              {EMERGENCY_SUBJECTS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj === 'Medical Emergency' ? '🚨 Medical Emergency' : subj}
                </option>
              ))}
            </select>
          </div>

          {/* Multi-line Message Textarea */}
          <div>
            <label className="block text-xs font-bold text-stone-800 mb-1">
              Message <span className="text-rose-600">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Explain the issue or assistance required in detail..."
              className="w-full py-2.5 px-3.5 bg-white border border-stone-300 rounded-xl text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-rose-500 shadow-xs"
            />
          </div>

          {/* Optional Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Guest Name */}
            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1 flex items-center gap-1">
                <User className="w-3 h-3 text-stone-500" /> Guest Name <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="e.g. John Doe"
                className="w-full py-2 px-3 bg-white border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-none focus:border-rose-500 shadow-xs"
              />
            </div>

            {/* Lodge / Room Number */}
            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1 flex items-center gap-1">
                <Home className="w-3 h-3 text-stone-500" /> Lodge/Room No. <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={lodgeOrRoomNumber}
                onChange={(e) => setLodgeOrRoomNumber(e.target.value)}
                placeholder="e.g. Tent 12 / Suite 4"
                className="w-full py-2 px-3 bg-white border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-none focus:border-rose-500 shadow-xs"
              />
            </div>

            {/* Callback Number */}
            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1 flex items-center gap-1">
                <PhoneCall className="w-3 h-3 text-stone-500" /> Callback Number <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <input
                type="tel"
                value={callbackNumber}
                onChange={(e) => setCallbackNumber(e.target.value)}
                placeholder="+267 ... or roaming"
                className="w-full py-2 px-3 bg-white border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-none focus:border-rose-500 shadow-xs"
              />
            </div>
          </div>

          {/* Privacy Notice */}
          <div className="text-[10px] text-stone-500 bg-stone-100/80 p-2.5 rounded-xl border border-stone-200">
            🔒 <strong>Confidential Escalation:</strong> This message routes instantly and securely to the duty management team.
          </div>

          {/* Submit Button */}
          <div className="pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? 'Delivering to Management...' : 'Send Message'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
