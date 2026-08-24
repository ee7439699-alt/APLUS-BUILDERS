import React from 'react';
import { Luggage, Compass, Calendar, Clock, MapPin } from 'lucide-react';
import { BusinessListing } from '../../types';

interface SafariExperiencesProps {
  businesses: BusinessListing[];
  onBookBusiness: (biz: BusinessListing) => void;
}

export const SafariExperiences: React.FC<SafariExperiencesProps> = ({
  businesses,
  onBookBusiness,
}) => {
  const experiences = [
    {
      title: 'Sunset Chobe Elephant Riverboat Cruise',
      operator: 'Chobe Riverfront Game Lodge',
      location: 'Kasane / Chobe River',
      duration: '3.5 Hours',
      price: 'BWP 750 / person',
      image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80',
      description: 'Hop aboard a custom river safari boat to observe hundreds of elephants swimming across the Chobe river to Namibia at golden hour.',
      bizId: 'biz-001',
    },
    {
      title: 'Okavango Mokoro Canoe Excursion',
      operator: 'Okavango Delta Mokoro Safaris',
      location: 'Maun / Boro Poling Station',
      duration: 'Full Day',
      price: 'BWP 1,200 / person',
      image: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=600&q=80',
      description: 'Glide silently through waterlily channels powered by expert Bayei polers, followed by a guided island walking safari.',
      bizId: 'biz-002',
    },
    {
      title: 'Scenic Aerial Delta Flight (45 Min)',
      operator: 'Kavango Scenic Aviation',
      location: 'Maun Airport Hangar',
      duration: '45 Minutes',
      price: 'BWP 1,850 / person',
      image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=600&q=80',
      description: 'Soar low over Chief’s Island and the Okavango waterways, photographing herds of buffaloes, hippos, and giraffes.',
      bizId: 'biz-004',
    },
    {
      title: 'Makgadikgadi Quad Biking & Meerkat Trail',
      operator: 'Makgadikgadi Meerkat Expeditions',
      location: 'Gweta / Salt Pans',
      duration: '1 Day + Overnight',
      price: 'BWP 2,400 / person',
      image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80',
      description: 'Ride quads into the vast white pan, stargaze under total darkness, and sit among friendly wild meerkats at dawn.',
      bizId: 'biz-003',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Bookable Activities
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Safari & Adventure Experiences</h2>
        <p className="text-xs text-stone-400 mt-1">
          Top-rated guided activities across Okavango, Chobe, Makgadikgadi, and Ghanzi.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {experiences.map((exp, i) => {
          const matchedBiz = businesses.find((b) => b.id === exp.bizId) || businesses[0];
          return (
            <div key={i} className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="relative h-52">
                  <img src={exp.image} alt={exp.title} className="w-full h-full object-cover" />
                  <span className="absolute top-3 right-3 bg-amber-500 text-stone-950 font-black text-xs px-3 py-1 rounded-lg shadow">
                    {exp.price}
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <h3 className="font-bold text-stone-900 text-lg leading-tight">{exp.title}</h3>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-600" /> {exp.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-stone-400" /> {exp.duration}
                    </span>
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed pt-1">{exp.description}</p>
                </div>
              </div>

              <div className="p-5 pt-0">
                <button
                  id={`btn-exp-book-${exp.bizId || i}`}
                  onClick={() => onBookBusiness(matchedBiz)}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Calendar className="w-4 h-4" /> View Details & Book
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
