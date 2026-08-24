import React, { useState } from 'react';
import { User, Settings, Globe, Phone, Mail, ShieldCheck, DollarSign } from 'lucide-react';

export const ProfileSettings: React.FC = () => {
  const [name, setName] = useState('Teedzani M.');
  const [email, setEmail] = useState('teedzani@example.com');
  const [phone, setPhone] = useState('+267 71 234 567');
  const [currency, setCurrency] = useState('BWP');
  const [language, setLanguage] = useState('English / Setswana');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    alert('✅ Profile preferences saved successfully.');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-3xl mx-auto">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          User Account
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Profile Settings</h2>
        <p className="text-xs text-stone-400 mt-1">
          Manage currency, contact information, and Setswana / English language preferences.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center gap-4 pb-4 border-b border-stone-200">
            <div className="w-16 h-16 rounded-2xl bg-amber-600 text-stone-950 font-black text-xl flex items-center justify-center shadow">
              TM
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-lg">{name}</h3>
              <p className="text-xs text-stone-500">Registered Tourist Profile</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Phone Number (WhatsApp)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Preferred Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
              >
                <option value="BWP">BWP (Botswana Pula)</option>
                <option value="USD">USD (US Dollar)</option>
                <option value="EUR">EUR (Euro)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full py-2.5 px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
            >
              <option value="English / Setswana">English / Setswana (Dumela)</option>
              <option value="French">French</option>
              <option value="German">German</option>
            </select>
          </div>

          <div className="pt-3">
            <button
              type="submit"
              className="py-3 px-6 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs rounded-xl shadow transition-colors"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
