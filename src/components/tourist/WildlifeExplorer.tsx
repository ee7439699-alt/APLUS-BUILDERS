import React from 'react';
import { TreePine, Compass, Eye, MapPin, Volume2 } from 'lucide-react';

export const WildlifeExplorer: React.FC = () => {
  const wildlife = [
    {
      name: 'African Elephant',
      setswanaName: 'Tlou',
      hotspot: 'Chobe National Park & Savuti',
      count: '~130,000 Elephants (World Largest)',
      image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80',
      description: 'Botswana harbors Africa’s largest continuous elephant population. Chobe riverboat safaris get remarkably close as herds bathe.',
    },
    {
      name: 'Black & White Rhino',
      setswanaName: 'Tukuh / Tshukudu',
      hotspot: 'Khama Rhino Sanctuary & Moremi',
      count: 'Protected Reserves',
      image: 'https://images.unsplash.com/photo-1534177616072-ef7dc120449d?auto=format&fit=crop&w=600&q=80',
      description: 'Khama Rhino Sanctuary in Serowe is a community trust dedicated to protecting white and black rhinos.',
    },
    {
      name: 'African Lion',
      setswanaName: 'Tau',
      hotspot: 'Moremi Game Reserve & Central Kalahari',
      count: 'Black-maned Kalahari Lions',
      image: 'https://images.unsplash.com/photo-1534188753412-3e26d0d618d6?auto=format&fit=crop&w=600&q=80',
      description: 'Famous for hunting big game in Savuti and the vast open desert plains of the Central Kalahari.',
    },
    {
      name: 'Red Lechwe & Sitatunga',
      setswanaName: 'Lechwe',
      hotspot: 'Okavango Delta Channels',
      count: 'Water Antelopes',
      image: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=600&q=80',
      description: 'Aquatic antelopes adapted with elongated hooves to leap through swamp channels.',
    },
    {
      name: 'Habituated Meerkats',
      setswanaName: 'Mothose',
      hotspot: 'Makgadikgadi Salt Pans (Gweta)',
      count: 'Wild Desert Families',
      image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80',
      description: 'Friendly wild meerkats that perch on tourists’ heads at sunrise to scout for predators.',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Botswana Wildlife Guide
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Wildlife & Big 5 Explorer</h2>
        <p className="text-xs text-stone-400 mt-1">
          Discover Botswana’s iconic animal species, Setswana names, and top viewing hotspots.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {wildlife.map((item, i) => (
          <div key={i} className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition-all">
            <div className="relative h-48">
              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              <span className="absolute top-3 left-3 bg-stone-900/80 text-amber-300 font-bold text-xs px-2.5 py-1 rounded-full">
                Setswana: {item.setswanaName}
              </span>
            </div>

            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-stone-900 text-lg">{item.name}</h3>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  {item.count}
                </span>
              </div>

              <p className="text-xs text-amber-800 font-semibold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-600" /> Hotspot: {item.hotspot}
              </p>

              <p className="text-xs text-stone-600 leading-relaxed pt-1">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
