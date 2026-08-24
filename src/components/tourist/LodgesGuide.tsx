import React from 'react';
import { Building2, MapPin, Star, Calendar, CheckCircle2 } from 'lucide-react';
import { BusinessListing } from '../../types';

interface LodgesGuideProps {
  businesses: BusinessListing[];
  onBookBusiness: (biz: BusinessListing) => void;
  onRateExperience?: (biz: BusinessListing) => void;
}

export const LodgesGuide: React.FC<LodgesGuideProps> = ({
  businesses,
  onBookBusiness,
  onRateExperience,
}) => {
  const lodges = businesses.filter(
    (b) => b.category === 'Safari Camps' || b.category === 'Lodges' || b.category === 'Camping Sites'
  );


  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Accommodation Guide
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Lodges, Camps & Wilderness Stays</h2>
        <p className="text-xs text-stone-400 mt-1">
          Explore eco-certified safari camps in Chobe, Okavango Delta luxury suites, and mobile tented camps.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {lodges.map((lodge) => (
          <div key={lodge.id} className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row">
            <div className="sm:w-1/2 h-52 sm:h-auto relative">
              <img src={lodge.coverImage} alt={lodge.businessName} className="w-full h-full object-cover" />
              <span className="absolute top-2 left-2 bg-stone-900/80 text-amber-300 font-bold text-[10px] px-2 py-0.5 rounded">
                {lodge.category}
              </span>
            </div>

            <div className="sm:w-1/2 p-5 flex flex-col justify-between space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                    {lodge.priceRange}
                  </span>
                  <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{lodge.rating}</span>
                  </div>
                </div>

                <h3 className="font-bold text-stone-900 text-base leading-tight">
                  {lodge.businessName}
                </h3>

                <p className="text-xs text-stone-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  {lodge.location.townVillage}, {lodge.location.district}
                </p>

                <p className="text-xs text-stone-600 line-clamp-2">{lodge.miniBio}</p>
              </div>

              <div className="flex gap-2">
                {onRateExperience && (
                  <button
                    id={`btn-rate-${lodge.id}`}
                    onClick={() => onRateExperience(lodge)}
                    className="w-1/2 py-2 px-3 bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs rounded-xl border border-amber-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-600" /> Rate Stay & Guide
                  </button>
                )}
                <button
                  id={`btn-view-book-${lodge.id}`}
                  onClick={() => onBookBusiness(lodge)}
                  className={`${onRateExperience ? 'w-1/2' : 'w-full'} py-2 px-3 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1.5 transition-colors cursor-pointer`}
                >
                  <Calendar className="w-3.5 h-3.5" /> View Details & Book
                </button>
              </div>

            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
