export const MOCK_PROPERTIES = [
  // BEACHFRONT
  {
    _id: 'bf1', title: 'Maldives Overwater Villa', category: 'beachfront',
    location: { city: 'Malé', country: 'Maldives' },
    images: [{ url: 'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 420 }, capacity: { bedrooms: 2, maxGuests: 4, bathrooms: 2 },
    ratings: { average: 4.97, count: 132 }, isFeatured: true, instantBook: true,
    description: 'Luxurious overwater bungalow with direct lagoon access and stunning sunsets.', amenities: ['wifi','pool','air-conditioning','breakfast-included']
  },
  {
    _id: 'bf2', title: 'Goa Beachfront Shack', category: 'beachfront',
    location: { city: 'Goa', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 85 }, capacity: { bedrooms: 1, maxGuests: 2, bathrooms: 1 },
    ratings: { average: 4.7, count: 56 }, isFeatured: true, instantBook: false,
    description: 'Cozy beachfront cottage steps away from Calangute Beach.', amenities: ['wifi','kitchen']
  },
  {
    _id: 'bf3', title: 'Santorini Cliffside Suite', category: 'beachfront',
    location: { city: 'Santorini', country: 'Greece' },
    images: [{ url: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 310 }, capacity: { bedrooms: 1, maxGuests: 2, bathrooms: 1 },
    ratings: { average: 4.95, count: 89 }, isFeatured: true, instantBook: true,
    description: 'Iconic white-washed suite with caldera views and infinity pool.', amenities: ['wifi','pool','air-conditioning']
  },
  // MOUNTAIN
  {
    _id: 'mt1', title: 'Swiss Alpine Chalet', category: 'mountain',
    location: { city: 'Zermatt', country: 'Switzerland' },
    images: [{ url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 280 }, capacity: { bedrooms: 3, maxGuests: 6, bathrooms: 2 },
    ratings: { average: 4.94, count: 89 }, isFeatured: true, instantBook: true,
    description: 'Classic wooden chalet with Matterhorn views and a roaring fireplace.', amenities: ['wifi','fireplace','parking','kitchen']
  },
  {
    _id: 'mt2', title: 'Himachal Mountain Retreat', category: 'mountain',
    location: { city: 'Manali', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 65 }, capacity: { bedrooms: 2, maxGuests: 4, bathrooms: 1 },
    ratings: { average: 4.82, count: 47 }, isFeatured: false, instantBook: true,
    description: 'Cozy cottage amid Himalayan peaks, perfect for trekkers and nature lovers.', amenities: ['wifi','kitchen','parking']
  },
  {
    _id: 'mt3', title: 'Shimla Heritage Bungalow', category: 'mountain',
    location: { city: 'Shimla', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 90 }, capacity: { bedrooms: 3, maxGuests: 6, bathrooms: 2 },
    ratings: { average: 4.78, count: 63 }, isFeatured: true, instantBook: false,
    description: 'Colonial-era bungalow with panoramic Himalayan views and lush gardens.', amenities: ['wifi','fireplace','parking','breakfast-included']
  },
  {
    _id: 'mt4', title: 'Mussoorie Cloud Villa', category: 'mountain',
    location: { city: 'Mussoorie', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 75 }, capacity: { bedrooms: 2, maxGuests: 4, bathrooms: 2 },
    ratings: { average: 4.85, count: 38 }, isFeatured: false, instantBook: true,
    description: 'Stunning villa above the clouds with valley views and bonfire evenings.', amenities: ['wifi','kitchen','fireplace']
  },
  // CITY
  {
    _id: 'ct1', title: 'Mumbai Sky Penthouse', category: 'city',
    location: { city: 'Mumbai', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 150 }, capacity: { bedrooms: 2, maxGuests: 4, bathrooms: 2 },
    ratings: { average: 4.88, count: 74 }, isFeatured: true, instantBook: true,
    description: 'Stunning high-rise penthouse with city views, modern interiors and rooftop access.', amenities: ['wifi','gym','air-conditioning','parking']
  },
  {
    _id: 'ct2', title: 'Delhi Heritage Haveli', category: 'city',
    location: { city: 'New Delhi', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 95 }, capacity: { bedrooms: 2, maxGuests: 4, bathrooms: 2 },
    ratings: { average: 4.76, count: 52 }, isFeatured: false, instantBook: false,
    description: 'Restored 200-year-old haveli in the heart of Old Delhi with rooftop dining.', amenities: ['wifi','air-conditioning','breakfast-included']
  },
  {
    _id: 'ct3', title: 'Chandigarh Rock Garden Suite', category: 'city',
    location: { city: 'Chandigarh', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 55 }, capacity: { bedrooms: 1, maxGuests: 2, bathrooms: 1 },
    ratings: { average: 4.65, count: 29 }, isFeatured: false, instantBook: true,
    description: 'Modern studio near Sector 17 and Rock Garden. Great food scene and planned city charm.', amenities: ['wifi','air-conditioning','parking']
  },
  {
    _id: 'ct4', title: 'Chandigarh Lake View Apartment', category: 'city',
    location: { city: 'Chandigarh', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 70 }, capacity: { bedrooms: 2, maxGuests: 4, bathrooms: 1 },
    ratings: { average: 4.72, count: 41 }, isFeatured: true, instantBook: true,
    description: 'Spacious apartment with Sukhna Lake views, perfect for exploring Chandigarh.', amenities: ['wifi','kitchen','air-conditioning','parking']
  },
  // CABIN
  {
    _id: 'ca1', title: 'Coorg Coffee Cabin', category: 'cabin',
    location: { city: 'Coorg', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 80 }, capacity: { bedrooms: 1, maxGuests: 2, bathrooms: 1 },
    ratings: { average: 4.9, count: 33 }, isFeatured: true, instantBook: false,
    description: 'Rustic wooden cabin in the middle of a coffee estate with morning mist and bird songs.', amenities: ['wifi','kitchen','fireplace','breakfast-included']
  },
  {
    _id: 'ca2', title: 'Kodaikanal Pine Forest Cabin', category: 'cabin',
    location: { city: 'Kodaikanal', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 60 }, capacity: { bedrooms: 1, maxGuests: 2, bathrooms: 1 },
    ratings: { average: 4.83, count: 28 }, isFeatured: false, instantBook: true,
    description: 'Quaint cabin surrounded by pine trees with a fireplace and misty mountain views.', amenities: ['wifi','fireplace','kitchen']
  },
  // TREEHOUSE
  {
    _id: 'th1', title: 'Kerala Rainforest Treehouse', category: 'treehouse',
    location: { city: 'Wayanad', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 110 }, capacity: { bedrooms: 1, maxGuests: 2, bathrooms: 1 },
    ratings: { average: 4.93, count: 61 }, isFeatured: true, instantBook: false,
    description: 'Magical treehouse nestled 30ft high in the rainforest canopy of Wayanad.', amenities: ['wifi','breakfast-included']
  },
  {
    _id: 'th2', title: 'Bali Jungle Treehouse', category: 'treehouse',
    location: { city: 'Ubud', country: 'Indonesia' },
    images: [{ url: 'https://images.unsplash.com/photo-1504474298956-06f84a612876?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 135 }, capacity: { bedrooms: 1, maxGuests: 2, bathrooms: 1 },
    ratings: { average: 4.91, count: 48 }, isFeatured: true, instantBook: true,
    description: 'Iconic bamboo treehouse above Ubud rice terraces with jungle sounds and infinity pool.', amenities: ['wifi','pool','breakfast-included']
  },
  // VILLA
  {
    _id: 'vl1', title: 'Udaipur Lake Palace Villa', category: 'villa',
    location: { city: 'Udaipur', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 220 }, capacity: { bedrooms: 3, maxGuests: 6, bathrooms: 3 },
    ratings: { average: 4.96, count: 112 }, isFeatured: true, instantBook: false,
    description: 'Regal lakeside villa with private pool, lake views, and royal Rajasthani architecture.', amenities: ['wifi','pool','air-conditioning','breakfast-included','parking']
  },
  {
    _id: 'vl2', title: 'Tuscany Vineyard Villa', category: 'villa',
    location: { city: 'Florence', country: 'Italy' },
    images: [{ url: 'https://images.unsplash.com/photo-1523531294919-4bcd7c65e216?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 380 }, capacity: { bedrooms: 4, maxGuests: 8, bathrooms: 3 },
    ratings: { average: 4.98, count: 78 }, isFeatured: true, instantBook: true,
    description: 'Stunning stone villa amid rolling Tuscan vineyards with private pool and wine cellar.', amenities: ['wifi','pool','kitchen','parking']
  },
  // TROPICAL
  {
    _id: 'tr1', title: 'Phuket Beachside Retreat', category: 'tropical',
    location: { city: 'Phuket', country: 'Thailand' },
    images: [{ url: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 175 }, capacity: { bedrooms: 2, maxGuests: 4, bathrooms: 2 },
    ratings: { average: 4.89, count: 95 }, isFeatured: true, instantBook: true,
    description: 'Tropical paradise with emerald waters, white sand and a private villa experience.', amenities: ['wifi','pool','air-conditioning','breakfast-included']
  },
  {
    _id: 'tr2', title: 'Andaman Island Hideout', category: 'tropical',
    location: { city: 'Port Blair', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1506953823976-52e1fdc0149a?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 130 }, capacity: { bedrooms: 1, maxGuests: 2, bathrooms: 1 },
    ratings: { average: 4.87, count: 44 }, isFeatured: false, instantBook: false,
    description: 'Secluded tropical hideout near Radhanagar Beach with crystal clear waters.', amenities: ['wifi','air-conditioning','breakfast-included']
  },
  // CASTLE
  {
    _id: 'cs1', title: 'Scottish Highland Castle', category: 'castle',
    location: { city: 'Inverness', country: 'Scotland' },
    images: [{ url: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 450 }, capacity: { bedrooms: 5, maxGuests: 10, bathrooms: 4 },
    ratings: { average: 4.99, count: 67 }, isFeatured: true, instantBook: false,
    description: 'Majestic 16th-century castle with turrets, great hall and sweeping loch views.', amenities: ['wifi','fireplace','parking','kitchen']
  },
  {
    _id: 'cs2', title: 'Rajasthan Fort Haveli', category: 'castle',
    location: { city: 'Jaisalmer', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 185 }, capacity: { bedrooms: 3, maxGuests: 6, bathrooms: 2 },
    ratings: { average: 4.92, count: 83 }, isFeatured: true, instantBook: true,
    description: 'Stay inside the golden fort walls of Jaisalmer in a heritage sandstone haveli.', amenities: ['wifi','air-conditioning','breakfast-included','parking']
  },
  // FARM
  {
    _id: 'fm1', title: 'Punjab Farmhouse Retreat', category: 'farm',
    location: { city: 'Amritsar', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 50 }, capacity: { bedrooms: 2, maxGuests: 5, bathrooms: 1 },
    ratings: { average: 4.75, count: 32 }, isFeatured: false, instantBook: true,
    description: 'Authentic Punjab farmhouse with mustard fields, bullock cart rides and home-cooked food.', amenities: ['wifi','kitchen','parking','breakfast-included','pets-allowed']
  },
  // SKI
  {
    _id: 'sk1', title: 'Auli Ski Lodge', category: 'ski',
    location: { city: 'Auli', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1551524559-8af4e6624178?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 95 }, capacity: { bedrooms: 2, maxGuests: 4, bathrooms: 1 },
    ratings: { average: 4.8, count: 25 }, isFeatured: false, instantBook: false,
    description: "India's best ski resort stay with slopes, ski rentals, and Nanda Devi views.", amenities: ['wifi','fireplace','breakfast-included','parking']
  },
  // ISLAND
  {
    _id: 'is1', title: 'Lakshadweep Island Cottage', category: 'island',
    location: { city: 'Agatti', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 160 }, capacity: { bedrooms: 1, maxGuests: 2, bathrooms: 1 },
    ratings: { average: 4.93, count: 19 }, isFeatured: true, instantBook: false,
    description: 'Remote island bliss on pristine coral reefs with snorkeling and dolphin watching.', amenities: ['wifi','air-conditioning','breakfast-included']
  },
  // HISTORIC
  {
    _id: 'hs1', title: 'Pondicherry French Quarter Villa', category: 'historic',
    location: { city: 'Pondicherry', country: 'India' },
    images: [{ url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80', isPrimary: true }],
    pricing: { perNight: 115 }, capacity: { bedrooms: 2, maxGuests: 4, bathrooms: 2 },
    ratings: { average: 4.87, count: 55 }, isFeatured: true, instantBook: true,
    description: 'Charming colonial villa in the French Quarter with heritage architecture and café culture.', amenities: ['wifi','air-conditioning','breakfast-included','kitchen']
  },
];

export const searchProperties = (query = '', filters = {}) => {
  let results = [...MOCK_PROPERTIES];
  if (query) {
    const q = query.toLowerCase();
    results = results.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.location.city.toLowerCase().includes(q) ||
      p.location.country.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  }
  if (filters.category) results = results.filter(p => p.category === filters.category);
  if (filters.minPrice) results = results.filter(p => p.pricing.perNight >= +filters.minPrice);
  if (filters.maxPrice) results = results.filter(p => p.pricing.perNight <= +filters.maxPrice);
  if (filters.instantBook === 'true') results = results.filter(p => p.instantBook);
  if (filters.featured === 'true') results = results.filter(p => p.isFeatured);
  return results;
};

export const getFeaturedProperties = () => MOCK_PROPERTIES.filter(p => p.isFeatured).slice(0, 8);
export const getPropertyById = (id) => MOCK_PROPERTIES.find(p => p._id === id) || null;
