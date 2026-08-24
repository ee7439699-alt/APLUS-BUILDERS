import React, { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Send,
  CheckCircle2,
  Phone,
  User,
  Building,
} from 'lucide-react';
import { BusinessListing, EmergencyEscalationSubject } from '../../types';
import { submitEmergencyEscalation } from '../../services/firestoreService';
import { trackAnalyticsEvent } from '../../services/analyticsService';

interface EmergencyAssistanceAccordionProps {
  business: BusinessListing;
  isOpen: boolean;
  onToggle: () => void;
}

const EMERGENCY_SUBJECTS: EmergencyEscalationSubject[] = [
  'Medical Emergency',
  'Safety Concern',
  'Accommodation Issue',
  'Lost Property',
  'Tour Guide Issue',
  'Urgent Assistance',
  'Other',
];

export const EmergencyAssistanceAccordion: React.FC<EmergencyAssistanceAccordionProps> = ({
  business,
  isOpen,
  onToggle,
}) => {
  const [emergencySubject, setEmergencySubject] =
    useState<EmergencyEscalationSubject>('Urgent Assistance');
  const [emergencyMessage, setEmergencyMessage] = useState('');
  const [emergencyGuestName, setEmergencyGuestName] = useState('');
  const [emergencyRoomNumber, setEmergencyRoomNumber] = useState('');
  const [emergencyCallbackNumber, setEmergencyCallbackNumber] = useState('');
  const [emergencySubmitting, setEmergencySubmitting] = useState(false);
  const [emergencySuccess, setEmergencySuccess] = useState(false);

  const handleSendEmergency = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emergencyMessage.trim()) return;

    setEmergencySubmitting(true);
    try {
      await submitEmergencyEscalation({
        businessId: business.id,
        businessName: business.businessName,
        subject: emergencySubject,
        message: emergencyMessage,
        guestName: emergencyGuestName.trim() || undefined,
        lodgeOrRoomNumber: emergencyRoomNumber.trim() || undefined,
        callbackNumber: emergencyCallbackNumber.trim() || undefined,
      });

      trackAnalyticsEvent({
        businessId: business.id,
        type: 'enquiry',
        source: 'Emergency Escalation',
      });

      setEmergencySuccess(true);
      setEmergencyMessage('');
      setEmergencyGuestName('');
      setEmergencyRoomNumber('');
      setEmergencyCallbackNumber('');
    } catch (err) {
      console.error('Failed to submit emergency escalation:', err);
      alert('Unable to deliver message right now. Please notify on-site lodge staff immediately.');
    } finally {
      setEmergencySubmitting(false);
    }
  };

  return (
    <section
      id="section-emergency-assistance"
      className="rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-xs transition-all"
    >
      {/* Accordion Header */}
      <button
        id="accordion-toggle-emergency"
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full px-5 py-4 flex items-center justify-between text-left bg-stone-50 hover:bg-stone-100/80 transition-colors cursor-pointer select-none group"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-800 font-black text-xs flex items-center justify-center border border-rose-200 shrink-0">
            5
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-extrabold text-stone-900 group-hover:text-rose-700 transition-colors flex items-center gap-2">
              <span>Emergency & Guest Assistance</span>
            </h3>
            <p className="text-[11px] text-stone-500 hidden sm:block">
              Immediate escalation dispatch to lodge duty managers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-flex text-[10px] font-bold bg-rose-100 text-rose-900 px-2.5 py-1 rounded-lg border border-rose-200 uppercase">
            Duty Escalation
          </span>
          <div className="p-1.5 rounded-lg bg-white border border-stone-200 text-stone-600 group-hover:text-stone-900 group-hover:border-stone-300 transition-all shadow-2xs">
            {isOpen ? (
              <ChevronDown className="w-4 h-4 text-rose-600" />
            ) : (
              <ChevronRight className="w-4 h-4 text-stone-500" />
            )}
          </div>
        </div>
      </button>

      {/* Accordion Body - Lazy loaded only when expanded */}
      {isOpen && (
        <div className="p-5 sm:p-6 border-t border-stone-200 bg-rose-50/40 space-y-4 animate-fade-in">
          <div className="space-y-1">
            <h4 className="text-sm sm:text-base font-extrabold text-rose-950 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-rose-600 shrink-0" />
              Need urgent assistance?
            </h4>
            <p className="text-xs text-rose-900/80 leading-relaxed">
              If you are experiencing an emergency or require immediate assistance, please send us a message.
              Our duty management team will be immediately notified through the escalation dispatch system.
            </p>
          </div>

          {emergencySuccess ? (
            <div className="bg-white rounded-2xl p-5 border border-emerald-200 text-center space-y-2 shadow-xs">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h5 className="font-extrabold text-emerald-950 text-sm">Escalation Delivered</h5>
              <p className="text-xs text-emerald-800">
                Your message has been successfully delivered to our management team. We will respond as quickly as possible.
              </p>
              <button
                type="button"
                id="emergency-send-another-btn"
                onClick={() => setEmergencySuccess(false)}
                className="mt-2 text-xs font-bold text-stone-700 hover:text-stone-900 underline cursor-pointer"
              >
                Send another assistance request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSendEmergency} className="bg-white rounded-2xl p-4 sm:p-5 border border-rose-200 shadow-2xs space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-900 mb-1">
                    Assistance Subject *
                  </label>
                  <select
                    id="emergency-subject-select"
                    value={emergencySubject}
                    onChange={(e) => setEmergencySubject(e.target.value as EmergencyEscalationSubject)}
                    className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:border-rose-500 focus:bg-white transition-colors"
                    required
                  >
                    {EMERGENCY_SUBJECTS.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-900 mb-1">
                    Your Name (Optional)
                  </label>
                  <div className="relative">
                    <input
                      id="emergency-guest-name-input"
                      type="text"
                      placeholder="e.g. John Smith"
                      value={emergencyGuestName}
                      onChange={(e) => setEmergencyGuestName(e.target.value)}
                      className="w-full py-2.5 pl-9 pr-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:border-rose-500 focus:bg-white transition-colors"
                    />
                    <User className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-900 mb-1">
                    Room / Lodge / Tent # (Optional)
                  </label>
                  <div className="relative">
                    <input
                      id="emergency-room-input"
                      type="text"
                      placeholder="e.g. Luxury Tent 4"
                      value={emergencyRoomNumber}
                      onChange={(e) => setEmergencyRoomNumber(e.target.value)}
                      className="w-full py-2.5 pl-9 pr-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:border-rose-500 focus:bg-white transition-colors"
                    />
                    <Building className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-900 mb-1">
                    Callback Phone Number (Optional)
                  </label>
                  <div className="relative">
                    <input
                      id="emergency-callback-input"
                      type="tel"
                      placeholder="e.g. +267 72 000 000"
                      value={emergencyCallbackNumber}
                      onChange={(e) => setEmergencyCallbackNumber(e.target.value)}
                      className="w-full py-2.5 pl-9 pr-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:border-rose-500 focus:bg-white transition-colors"
                    />
                    <Phone className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-900 mb-1">
                  Urgent Situation Message *
                </label>
                <textarea
                  id="emergency-message-textarea"
                  rows={3}
                  placeholder="Please describe your immediate emergency or urgent assistance requirement in detail..."
                  value={emergencyMessage}
                  onChange={(e) => setEmergencyMessage(e.target.value)}
                  className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:border-rose-500 focus:bg-white transition-colors"
                  required
                />
              </div>

              <button
                id="submit-emergency-btn"
                type="submit"
                disabled={emergencySubmitting || !emergencyMessage.trim()}
                className="w-full py-3 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {emergencySubmitting ? 'Delivering Escalation...' : 'Send Urgent Message to Duty Management'}
              </button>
            </form>
          )}
        </div>
      )}
    </section>
  );
};
