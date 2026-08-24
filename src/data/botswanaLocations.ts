export interface WardData {
  name: string;
  settlements: string[];
}

export interface TownData {
  name: string;
  wards: WardData[];
}

export interface DistrictData {
  name: string;
  towns: TownData[];
}

export const BOTSWANA_LOCATION_HIERARCHY: DistrictData[] = [
  {
    name: 'Chobe District',
    towns: [
      {
        name: 'Kasane',
        wards: [
          {
            name: 'Kazungula Riverfront',
            settlements: [
              'Chobe National Park Gate',
              'Kabuika Craft Village',
              'Chobe Safari Waterfront',
              'Kasane Commercial Mall',
              'Sedudu Island Viewpoint',
            ],
          },
          {
            name: 'Plateau Ward',
            settlements: [
              'Plateau Kgotla',
              'Kasane Senior Secondary Area',
              'Kubu Lodge Precinct',
              'Plateau Heights Estate',
            ],
          },
          {
            name: 'Chobe Enclave Sector',
            settlements: [
              'Kasane Hunters Gate',
              'Chobe Forest Reserve Edge',
              'Kasane Airport Enclave',
            ],
          },
        ],
      },
      {
        name: 'Kazungula',
        wards: [
          {
            name: 'Kazungula Border Ward',
            settlements: [
              'Kazungula One-Stop Border Post',
              'Zambezi River Lookout',
              'Kazungula Ferry Point',
              'Quad-Point Border Junction',
            ],
          },
          {
            name: 'Lesoma Corridor',
            settlements: [
              'Lesoma Bush Camp Zone',
              'Kazungula Main Kgotla',
              'Zambezi Eco-Lodge Belt',
            ],
          },
        ],
      },
      {
        name: 'Pandamatenga',
        wards: [
          {
            name: 'Commercial Farms Ward',
            settlements: [
              'Pandamatenga Grain Silos',
              'Panda Commercial Agro Zone',
              'Panda Border Post',
              'Wilderness Buffer Zone',
            ],
          },
        ],
      },
      {
        name: 'Lesoma',
        wards: [
          {
            name: 'Lesoma Valley Ward',
            settlements: [
              'Lesoma Monument Site',
              'Lesoma Memorial Kgotla',
              'Elephant Waterhole Sanctuary',
            ],
          },
        ],
      },
      {
        name: 'Kachikau',
        wards: [
          {
            name: 'Kachikau Enclave Ward',
            settlements: [
              'Kachikau Craft Basket Centre',
              'Kachikau Kgotla',
              'Linyanti River Marsh Access',
            ],
          },
        ],
      },
    ],
  },
  {
    name: 'North-West (Okavango & Ngamiland)',
    towns: [
      {
        name: 'Maun',
        wards: [
          {
            name: 'Disana Ward',
            settlements: [
              'Thamalakane Riverbank',
              'Disana Primary Grounds',
              'Maun Wildlife Sanctuary Area',
              'SADC Hydrology Station',
            ],
          },
          {
            name: 'Boseja Ward',
            settlements: [
              'Boseja Main Kgotla',
              'Maun International Airport Hub',
              'Old Mall Business Precinct',
              'Riley’s Hotel Promenade',
            ],
          },
          {
            name: 'Kubung Ward',
            settlements: [
              'Kubung Kgotla',
              'Kavango Safari Junction',
              'Shorobe Transit Gate',
            ],
          },
          {
            name: 'Sedie Ward',
            settlements: [
              'Sedie Junior Area',
              'Old Bridge Backpacker Precinct',
              'Matlapana Bridge Viewpoint',
            ],
          },
          {
            name: 'Matlapaneng Ward',
            settlements: [
              'Matlapaneng Kgotla',
              'Sexaxa Delta Access',
              'Thamalakane North Channel',
            ],
          },
        ],
      },
      {
        name: 'Shorobe',
        wards: [
          {
            name: 'Shorobe Central Ward',
            settlements: [
              'Shorobe Basket Weavers Co-op',
              'South Gate Moremi Entry',
              'Shorobe Kgotla',
            ],
          },
        ],
      },
      {
        name: 'Gumare',
        wards: [
          {
            name: 'Gumare Central Ward',
            settlements: [
              'Gumare Sub-District HQ',
              'Gumare Primary Hospital',
              'Okavango Crafts Centre',
            ],
          },
        ],
      },
      {
        name: 'Nokaneng',
        wards: [
          {
            name: 'Nokaneng Ward',
            settlements: [
              'Nokaneng Airstrip Zone',
              'Nokaneng Kgotla',
              'Tsodilo Hills Western Route',
            ],
          },
        ],
      },
      {
        name: 'Sehitwa',
        wards: [
          {
            name: 'Sehitwa Ward',
            settlements: [
              'Lake Ngami Heritage Point',
              'Sehitwa Cattle Trail Gate',
              'Ghanzi Highway Junction',
            ],
          },
        ],
      },
    ],
  },
  {
    name: 'Central District',
    towns: [
      {
        name: 'Palapye',
        wards: [
          {
            name: 'Lotsane Ward',
            settlements: [
              'BIUST University Campus',
              'Palapye Railway Junction Mall',
              'Morupule Power Station Zone',
            ],
          },
          {
            name: 'Extension 4 Ward',
            settlements: ['Palapye Main Bus Rank', 'Boikago Primary Area'],
          },
        ],
      },
      {
        name: 'Serowe',
        wards: [
          {
            name: 'Barton Ward',
            settlements: [
              'Khama III Memorial Museum',
              'Serowe Royal Kgotla',
              'Thataganyana Rock Site',
            ],
          },
          {
            name: 'Swaneng Ward',
            settlements: ['Swaneng Hill School Area', 'Serowe Farmers Market'],
          },
        ],
      },
      {
        name: 'Mahalapye',
        wards: [
          {
            name: 'Xhosa Ward',
            settlements: ['Mahalapye Rail Station Area', 'Madiba Kgotla'],
          },
        ],
      },
      {
        name: 'Nata',
        wards: [
          {
            name: 'Nata Central Ward',
            settlements: [
              'Nata Bird Sanctuary Gate',
              'Sua Pan Access Point',
              'Nata Delta Oasis',
            ],
          },
        ],
      },
      {
        name: 'Gweta',
        wards: [
          {
            name: 'Gweta Central Ward',
            settlements: [
              'Planet Baobab Trail',
              'Makgadikgadi Salt Pans Gate',
              'Gweta Kgotla',
            ],
          },
        ],
      },
      {
        name: 'Letlhakane',
        wards: [
          {
            name: 'Letlhakane Ward',
            settlements: [
              'Orapa Diamond Mine Security Gate',
              'Letlhakane Mall',
              'Mopipi Pan Outlook',
            ],
          },
        ],
      },
    ],
  },
  {
    name: 'South-East District',
    towns: [
      {
        name: 'Gaborone',
        wards: [
          {
            name: 'Central Business District (CBD)',
            settlements: [
              'iTowers Financial Square',
              'Three Dikgosi Monument Park',
              'Square Mart Plaza',
            ],
          },
          {
            name: 'Extension 9 & 11 Enclave',
            settlements: [
              'State House Enclave',
              'Gaborone Private Hospital Precinct',
              'Diplomatic Quarter',
            ],
          },
          {
            name: 'Village Ward',
            settlements: [
              'National Museum & Art Gallery',
              'University of Botswana (UB) Main Campus',
              'Gaborone Sun Enclave',
            ],
          },
          {
            name: 'Gaborone West Ward',
            settlements: [
              'Game City Shopping Centre',
              'Kgale Hill Footpath Trail',
              'G-West Phase 1 Kgotla',
            ],
          },
          {
            name: 'Broadhurst Ward',
            settlements: [
              'Broadhurst Industrial Complex',
              'Broadhurst Mall Square',
              'Segoditshane River Park',
            ],
          },
        ],
      },
      {
        name: 'Tlokweng',
        wards: [
          {
            name: 'Metsimotlhabe Ward',
            settlements: ['Tlokweng Main Kgotla', 'Border Post Highway Corridor'],
          },
        ],
      },
      {
        name: 'Ramotswa',
        wards: [
          {
            name: 'Magopane Ward',
            settlements: ['Ramotswa Royal Kgotla', 'Taung Junction'],
          },
        ],
      },
      {
        name: 'Otse',
        wards: [
          {
            name: 'Moeding Ward',
            settlements: [
              'Mannyelanong Vulture Reserve Gate',
              'Moeding College Hill',
              'Otse Police College Precinct',
            ],
          },
        ],
      },
    ],
  },
  {
    name: 'Ghanzi District',
    towns: [
      {
        name: 'Ghanzi',
        wards: [
          {
            name: 'Ghanzi Central Ward',
            settlements: [
              'Ghanzi Farmers Showgrounds',
              'Kalahari Bushman San Cultural Hub',
              'Ghanzi Airstrip Precinct',
            ],
          },
        ],
      },
      {
        name: 'Charles Hill',
        wards: [
          {
            name: 'Charles Hill Ward',
            settlements: [
              'Mamuno Namibia Border Post',
              'Charles Hill Sub-District Kgotla',
            ],
          },
        ],
      },
    ],
  },
  {
    name: 'Kgalagadi District',
    towns: [
      {
        name: 'Tshabong',
        wards: [
          {
            name: 'Tshabong Central Ward',
            settlements: [
              'Tshabong Camel Park Reserve',
              'Kgalagadi Transfrontier Park Access',
              'Tshabong Sand Dunes Site',
            ],
          },
        ],
      },
      {
        name: 'Kang',
        wards: [
          {
            name: 'Kang Central Ward',
            settlements: [
              'Trans-Kalahari Highway Service Oasis',
              'Kang Brigade Campus',
            ],
          },
        ],
      },
    ],
  },
  {
    name: 'Kweneng District',
    towns: [
      {
        name: 'Molepolole',
        wards: [
          {
            name: 'Borakalalo Ward',
            settlements: [
              'Molepolole Paramount Kgotla',
              'Scottish Livingstone Hospital Area',
              'Kweneng Sub-HQ',
            ],
          },
        ],
      },
      {
        name: 'Thamaga',
        wards: [
          {
            name: 'Thamaga Ward',
            settlements: ['Thamaga Pottery Craft Centre', 'Thamaga Kgotla Square'],
          },
        ],
      },
    ],
  },
  {
    name: 'Southern District',
    towns: [
      {
        name: 'Kanye',
        wards: [
          {
            name: 'Ntsweng Ward',
            settlements: [
              'Kanye Gorge Hilltop Outlook',
              'Bangwaketse Paramount Kgotla',
              'Mookane Heritage Site',
            ],
          },
        ],
      },
      {
        name: 'Jwaneng',
        wards: [
          {
            name: 'Unit 1 Ward',
            settlements: [
              'Jwaneng Diamond Mine Security Gate',
              'Jwaneng Town Mall',
              'Jwaneng Golf Estate',
            ],
          },
        ],
      },
      {
        name: 'Lobatse',
        wards: [
          {
            name: 'Bosowelatlou Ward',
            settlements: [
              'High Court of Botswana Precinct',
              'Lobatse Meat Commission Site',
            ],
          },
        ],
      },
    ],
  },
  {
    name: 'North-East District',
    towns: [
      {
        name: 'Francistown',
        wards: [
          {
            name: 'CBD & Light Industrial',
            settlements: [
              'Nswazwi Mall Plaza',
              'Gold Diggers Heritage Museum',
              'Tati River Promenade',
            ],
          },
          {
            name: 'Somelo / Gerald Estate',
            settlements: [
              'Nyangabgwe Referral Hospital Area',
              'Gerald Estates Main Kgotla',
              'Francistown International Airport Precinct',
            ],
          },
        ],
      },
      {
        name: 'Masunga',
        wards: [
          {
            name: 'Masunga Central Ward',
            settlements: [
              'Masunga Royal Kgotla',
              'Domboshaba Ruins Access Gate',
            ],
          },
        ],
      },
    ],
  },
];

// Backwards-compatible simple BOTSWANA_DISTRICTS mapping
export const BOTSWANA_DISTRICTS = BOTSWANA_LOCATION_HIERARCHY.map((d) => ({
  name: d.name,
  towns: d.towns.map((t) => t.name),
}));
