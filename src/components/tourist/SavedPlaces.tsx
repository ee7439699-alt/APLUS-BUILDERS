import React from 'react';
import { Bookmark, Compass, Eye, MapPin, Star, Calendar } from 'lucide-react';
import { BusinessListing } from '../../types';

interface SavedPlacesProps {
  businesses: BusinessListing[];
  onSelectBusiness: (biz: BusinessListing) => void;
}

export const SavedPlaces: React.FC<SavedPlacesProps> = ({
  businesses,
  onSelectBusiness,
}) => {
  const saved = businesses.slice(0, 3);

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Personal Bookmarks
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Saved Places & Lodges</h2>
        <p className="text-xs text-stone-400 mt-1">
          Quickly access your saved safari camps, lodges, and tour operators.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {saved.map((biz) => (
          <div key={biz.id} className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
            <div>
              <div className="relative h-44">
                <img src={biz.coverImage} alt={biz.businessName} className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2 bg-stone-900/80 text-amber-300 font-bold text-[10px] px-2 py-0.5 rounded">
                  {biz.category}
                </span>
              </div>
              <div className="p-4 space-y-1">
                <h3 className="font-bold text-stone-900 text-base">{biz.businessName}</h3>
                <p className="text-xs text-stone-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-600" /> {biz.location.townVillage}
                </p>
              </div>
            </div>
            <div className="p-4 pt-0">
              <button
                id={`btn-saved-book-${biz.id}`}
                onClick={() => onSelectBusiness(biz)}
                className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs rounded-xl shadow cursor-pointer"
              >
                View Details & Book
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
