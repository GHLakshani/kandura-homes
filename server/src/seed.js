// Seed data loaded into the database on first run. All listings, agents and prices are fictional.

export const CITIES = ['Colombo 7', 'Colombo 3', 'Rajagiriya', 'Kandy', 'Galle', 'Negombo', 'Nuwara Eliya', 'Battaramulla'];
export const TYPES = ['House', 'Apartment', 'Villa', 'Land', 'Commercial'];

export const AGENTS = {
  ap: { name: 'Anusha Perera', phone: '+94 77 555 0142' },
  rf: { name: 'Rizwan Farook', phone: '+94 71 555 0188' },
  dk: { name: 'Dilani Karunaratne', phone: '+94 76 555 0123' },
};

// Photo used for listings added from the dashboard, by property type.
export const DEFAULT_IMAGES = {
  House: '/images/contemporary-house.jpg',
  Apartment: '/images/apartment-block.jpg',
  Villa: '/images/modern-villa-pool.jpg',
  Land: '/images/green-hills.jpg',
  Commercial: '/images/office-towers.jpg',
};

export const LISTINGS = [
  { id: 101, title: 'Modern family home near Viharamahadevi Park', type: 'House', purpose: 'Sale', city: 'Colombo 7', price: 185000000, beds: 4, baths: 4, size: 3400, land: 12, year: 2019, status: 'Active', featured: true, listed: '2026-11-28', agent: 'ap', images: ['/images/modern-home-exterior.jpg', '/images/open-living-room.jpg', '/images/white-kitchen.jpg'],
    features: ['Air conditioning', 'Solar panels', 'Garden', '2-car garage', 'CCTV', 'Servant quarters'],
    desc: 'A bright two-storey home on a quiet lane, a short walk from the park and leading schools. Open-plan living and dining open onto a landscaped garden, with a large kitchen, an upstairs family lounge and a master suite with a walk-in wardrobe.' },
  { id: 102, title: 'Sea-view apartment on Galle Road', type: 'Apartment', purpose: 'Sale', city: 'Colombo 3', price: 92500000, beds: 3, baths: 2, size: 1650, land: 0, year: 2022, status: 'Active', featured: true, listed: '2026-12-02', agent: 'rf', images: ['/images/apartment-tower.jpg', '/images/bright-lounge.jpg', '/images/apartment-living.jpg'],
    features: ['Ocean view', 'Rooftop pool', 'Gym', '24h security', 'Backup generator', 'Covered parking'],
    desc: 'A 3-bedroom unit on the 18th floor with full-width balconies facing the Indian Ocean. The building has a rooftop infinity pool, gym and residents’ lounge, and sits minutes from Kollupitiya station and Liberty Plaza.' },
  { id: 103, title: 'Colonial-style villa with pool, Unawatuna', type: 'Villa', purpose: 'Sale', city: 'Galle', price: 148000000, beds: 5, baths: 5, size: 4200, land: 40, year: 2016, status: 'Active', featured: true, listed: '2026-11-19', agent: 'dk', images: ['/images/colonial-villa-pool.jpg', '/images/villa-living-room.jpg', '/images/villa-lounge.jpg'],
    features: ['Private pool', 'Tropical garden', 'Furnished', 'Staff quarters', '5 min to beach', 'Rental licence'],
    desc: 'A restored colonial villa set in 40 perches of tropical garden, five minutes from Unawatuna beach. Five en-suite bedrooms, wide verandahs and a 12 m pool make it ideal as a family home or a boutique holiday rental.' },
  { id: 104, title: 'Residential land facing Diyawanna Lake', type: 'Land', purpose: 'Sale', city: 'Battaramulla', price: 4200000, priceUnit: 'perch', beds: 0, baths: 0, size: 0, land: 22, year: 0, status: 'Active', featured: false, listed: '2026-11-30', agent: 'rf', images: ['/images/green-land-aerial.jpg', '/images/green-hills.jpg'],
    features: ['Lake view', 'Clear deeds', 'Water and power', '20 ft road access', 'Approved plan'],
    desc: 'A flat, clear-titled 22-perch block with views over Diyawanna Lake, ready to build. Water and electricity are available at the boundary, and the plot is close to Parliament Road and the Battaramulla town centre.' },
  { id: 105, title: 'Furnished 2-bed apartment for rent', type: 'Apartment', purpose: 'Rent', city: 'Rajagiriya', price: 275000, beds: 2, baths: 2, size: 1150, land: 0, year: 2021, status: 'Active', featured: false, listed: '2026-12-05', agent: 'ap', images: ['/images/apartment-block.jpg', '/images/plant-filled-living.jpg', '/images/apartment-living.jpg'],
    features: ['Fully furnished', 'Pool', 'Gym', 'Washing machine', 'Fibre internet'],
    desc: 'A fully furnished apartment in a modern complex with a pool and gym. Two bedrooms with fitted wardrobes, a modern kitchen and a balcony over the courtyard. Minimum 1-year lease, 6 months’ advance.' },
  { id: 106, title: 'Hill-country bungalow with tea estate views', type: 'House', purpose: 'Sale', city: 'Nuwara Eliya', price: 68000000, beds: 3, baths: 3, size: 2600, land: 30, year: 1998, status: 'Pending', featured: false, listed: '2026-10-21', agent: 'dk', images: ['/images/hill-cottage.jpg', '/images/hill-country-railway.jpg', '/images/green-hills.jpg'],
    features: ['Fireplace', 'Mountain views', 'Hot water', 'Vegetable garden', 'Parking for 3'],
    desc: 'A cosy bungalow with a fireplace lounge and wide windows looking across tea estates. Includes a covered verandah, a vegetable garden and a separate annex that can serve as a guest room or office.' },
  { id: 107, title: 'Two-storey house near Kandy Lake', type: 'House', purpose: 'Rent', city: 'Kandy', price: 180000, beds: 4, baths: 3, size: 2900, land: 15, year: 2012, status: 'Active', featured: false, listed: '2026-11-12', agent: 'dk', images: ['/images/two-storey-house.jpg', '/images/staircase-hall.jpg', '/images/family-kitchen.jpg'],
    features: ['Partly furnished', 'Garden', 'Hot water', 'Parking', 'Near schools'],
    desc: 'A spacious family home ten minutes from Kandy Lake and the city centre. Four bedrooms, a separate study, a large garden and parking for two cars. Suits a family or a company residence.' },
  { id: 108, title: 'Beachfront villa, Negombo lagoon', type: 'Villa', purpose: 'Rent', city: 'Negombo', price: 650000, beds: 4, baths: 4, size: 3100, land: 25, year: 2018, status: 'Active', featured: true, listed: '2026-12-01', agent: 'rf', images: ['/images/beach-villa.jpg', '/images/palm-pool.jpg', '/images/resort-deck-pool.jpg'],
    features: ['Beach access', 'Private pool', 'Fully furnished', '20 min to airport', 'Housekeeping'],
    desc: 'A furnished villa between the beach and the lagoon, 20 minutes from Bandaranaike International Airport. Four en-suite bedrooms, an open pavilion lounge and a private pool. Monthly or long-term lets.' },
  { id: 109, title: 'Office space in a Grade A tower', type: 'Commercial', purpose: 'Rent', city: 'Colombo 3', price: 1450000, beds: 0, baths: 4, size: 5200, land: 0, year: 2020, status: 'Active', featured: false, listed: '2026-11-25', agent: 'ap', images: ['/images/office-towers.jpg', '/images/office-interior.jpg'],
    features: ['Open plan', 'Central AC', 'Backup power', '8 parking bays', 'Lobby reception'],
    desc: 'A full floor of open-plan office space in a Grade A building on Galle Road, with central air conditioning, full backup power and eight reserved parking bays. Ready for fit-out.' },
  { id: 110, title: 'Compact starter home in Battaramulla', type: 'House', purpose: 'Sale', city: 'Battaramulla', price: 38500000, beds: 3, baths: 2, size: 1700, land: 8, year: 2015, status: 'Sold', featured: false, listed: '2026-09-14', agent: 'rf', images: ['/images/white-house.jpg', '/images/reading-corner.jpg', '/images/family-kitchen.jpg'],
    features: ['Garden', 'Parking', 'Water tank', 'Quiet lane'],
    desc: 'A well-kept single-storey home on 8 perches, close to the expressway and Battaramulla town. Three bedrooms, a tiled roof, a small garden and parking for one car.' },
  { id: 111, title: 'Penthouse with skyline terrace', type: 'Apartment', purpose: 'Sale', city: 'Colombo 7', price: 265000000, beds: 4, baths: 4, size: 3800, land: 0, year: 2024, status: 'Active', featured: false, listed: '2026-12-06', agent: 'ap', images: ['/images/glass-living-terrace.jpg', '/images/open-living-room.jpg', '/images/white-kitchen.jpg'],
    features: ['Private terrace', 'Jacuzzi', 'Smart home', 'Concierge', '3 parking bays'],
    desc: 'A duplex penthouse with a 900 sq ft terrace overlooking the city skyline. Smart-home controls, a private jacuzzi, imported fittings and three reserved parking bays.' },
  { id: 112, title: 'Coconut land near Galle Fort', type: 'Land', purpose: 'Sale', city: 'Galle', price: 1150000, priceUnit: 'perch', beds: 0, baths: 0, size: 0, land: 80, year: 0, status: 'Active', featured: false, listed: '2026-11-08', agent: 'dk', images: ['/images/coconut-palms.jpg', '/images/tropical-beach.jpg'],
    features: ['Coconut trees', 'Clear deeds', 'Road frontage', '10 min to Fort'],
    desc: 'An 80-perch coconut land with road frontage, ten minutes from Galle Fort. Suitable for a villa project or subdivision, with clear deeds and electricity nearby.' },
];

export const SAMPLE_ENQUIRIES = [
  { id: 1, listingId: 102, name: 'Kevin Fernando', email: 'kevin@example.com', message: 'Is the unit available for viewing this Saturday?', date: '2026-12-06' },
  { id: 2, listingId: 103, name: 'Sarah Mills', email: 'sarah@example.com', message: 'Does the villa come with its furniture? Interested as a holiday rental.', date: '2026-12-04' },
];
