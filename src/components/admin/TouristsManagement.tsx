import React from 'react';
import { Users, Mail, Phone, Calendar } from 'lucide-react';

export const TouristsManagement: React.FC = () => {
  const tourists = [
    { name: 'Teedzani M.', email: 'teedzani@example.com', origin: 'Botswana (Gaborone)', status: 'Active Explorer' },
    { name: 'Lindiwe K.', email: 'lindiwe@example.co.za', origin: 'South Africa (Johannesburg)', status: 'Active Explorer' },
    { name: 'Mark Stevens', email: 'mstevens@example.com', origin: 'United States', status: 'Active Explorer' },
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          User Management
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Tourists Directory</h2>
        <p className="text-xs text-stone-400 mt-1">Manage registered tourists and view activity engagement.</p>
      </div>

      <div className="space-y-3">
        {tourists.map((t, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex justify-between items-center">
            <div>
              <h3 className="font-bold text-stone-900 text-base">{t.name}</h3>
              <p className="text-xs text-stone-500">{t.email} • Origin: {t.origin}</p>
            </div>
            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
              {t.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
