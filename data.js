window.BMW_DATA = {
  phoneDisplay: "077 956 026",
  phoneTel: "077956026",
  waNumber: "9477956026",
  categories: [
    { slug: "basic-exterior-wash", name: "Basic Exterior Wash", image: "images/services/basic-wash.jpg", count: 8 },
    { slug: "full-wash", name: "Full Exterior & Interior", image: "images/services/full-wash.jpg", count: 9 },
    { slug: "premium-wash", name: "Premium Car Wash", image: "images/services/premium-wash.jpg", count: 7 },
    { slug: "interior-deep-cleaning", name: "Interior Deep Cleaning", image: "images/services/interior-cleaning.jpg", count: 7 },
    { slug: "exterior-detailing", name: "Exterior Detailing", image: "images/services/exterior-detailing.jpg", count: 5 },
    { slug: "paint-polishing", name: "Paint Polishing", image: "images/services/paint-polishing.jpg", count: 4 },
    { slug: "ceramic-coating", name: "Ceramic Coating", image: "images/services/ceramic-coating.jpg", count: 4 },
    { slug: "waxing", name: "Waxing", image: "images/services/waxing.jpg", count: 6 },
    { slug: "engine-bay-cleaning", name: "Engine Bay Cleaning", image: "images/services/engine-bay.jpg", count: 6 },
    { slug: "motorcycle-washing", name: "Motorcycle Washing", image: "images/services/motorcycle-wash.jpg", count: 5 },
    { slug: "suv-van-cleaning", name: "SUV & Van Cleaning", image: "images/services/suv-van-wash.jpg", count: 8 },
    { slug: "full-vehicle-detailing", name: "Full Vehicle Detailing", image: "images/services/full-detailing.jpg", count: 4 }
  ],
  shops: [
    {
      id: "shinelab", name: "ShineLab Detailing Studio", city: "Colombo", address: "45 Galle Road, Kollupitiya, Colombo 03",
      lat: 6.9106, lng: 79.8507, rating: 4.9, reviews: 142, open: true, featured: true, startingPrice: 6000, dist: 1.8,
      cover: "images/shops/shinelab-colombo.jpg",
      desc: "Climate-controlled detailing studio in Kollupitiya trusted for multi-stage paint correction, 9H ceramic coatings and luxury interior restoration.",
      categories: ["premium-wash","interior-deep-cleaning","exterior-detailing","paint-polishing","ceramic-coating","waxing","full-vehicle-detailing"],
      services: [
        { name: "Premium Snow Foam Wash", price: 6000, dur: 75 },
        { name: "Interior Deep Clean & Shampoo", price: 11500, dur: 180 },
        { name: "2-Stage Paint Correction", price: 29500, dur: 300 },
        { name: "9H Ceramic Coating (2-Year)", price: 85000, dur: 480 }
      ]
    },
    {
      id: "aquaprime", name: "AquaPrime Car Wash", city: "Nugegoda", address: "112 High Level Road, Nugegoda",
      lat: 6.8723, lng: 79.889, rating: 4.7, reviews: 98, open: true, featured: true, startingPrice: 1500, dist: 5.2,
      cover: "images/shops/aquaprime-nugegoda.jpg",
      desc: "Family-run car wash with three bays, RO-purified spot-free rinse water and express lanes along High Level Road.",
      categories: ["basic-exterior-wash","full-wash","premium-wash","interior-deep-cleaning","waxing","motorcycle-washing","suv-van-cleaning"],
      services: [
        { name: "Express Exterior Wash", price: 1500, dur: 30 },
        { name: "Wash & Vacuum Combo", price: 2800, dur: 60 },
        { name: "SUV / Van Full Wash", price: 3800, dur: 75 },
        { name: "Carnauba Hand Wax", price: 6000, dur: 90 }
      ]
    },
    {
      id: "coastal", name: "Coastal Auto Spa", city: "Dehiwala", address: "28 Galle Road, Dehiwala",
      lat: 6.856, lng: 79.864, rating: 4.6, reviews: 76, open: true, featured: false, startingPrice: 1600, dist: 6.4,
      cover: "images/shops/coastal-dehiwala.jpg",
      desc: "Salt-air protection specialists offering underbody washes, hand waxing and coastal paint sealants.",
      categories: ["basic-exterior-wash","full-wash","premium-wash","waxing","exterior-detailing","suv-van-cleaning"],
      services: [
        { name: "Express Exterior Wash", price: 1600, dur: 30 },
        { name: "Wash & Vacuum Combo", price: 3000, dur: 60 },
        { name: "Premium Snow Foam Wash", price: 4700, dur: 75 }
      ]
    },
    {
      id: "speedywash", name: "SpeedyWash Express", city: "Maharagama", address: "210 High Level Road, Maharagama",
      lat: 6.847, lng: 79.927, rating: 4.4, reviews: 112, open: true, featured: false, startingPrice: 800, dist: 9.1,
      cover: "images/shops/speedywash-maharagama.jpg",
      desc: "Four parallel bays built for busy commuters — in and out in 30 minutes with great value pricing.",
      categories: ["basic-exterior-wash","full-wash","motorcycle-washing","suv-van-cleaning","engine-bay-cleaning"],
      services: [
        { name: "Motorcycle Foam Wash", price: 800, dur: 30 },
        { name: "Express Exterior Wash", price: 1200, dur: 30 },
        { name: "Wash & Vacuum Combo", price: 2200, dur: 50 }
      ]
    },
    {
      id: "hillcountry", name: "Hill Country Car Care", city: "Kandy", address: "77 Peradeniya Road, Kandy",
      lat: 7.2855, lng: 80.625, rating: 4.8, reviews: 84, open: true, featured: true, startingPrice: 1400, dist: 94.0,
      cover: "images/shops/hillcountry-kandy.jpg",
      desc: "Serving Kandy with thorough underbody mud washes, interior deep cleans and Ceylon tea in the waiting lounge.",
      categories: ["basic-exterior-wash","full-wash","interior-deep-cleaning","engine-bay-cleaning","suv-van-cleaning","waxing"],
      services: [
        { name: "Express Exterior Wash", price: 1400, dur: 30 },
        { name: "Wash & Vacuum Combo", price: 2600, dur: 60 },
        { name: "Engine Bay Detailing", price: 3300, dur: 45 }
      ]
    },
    {
      id: "fortgloss", name: "Fort Gloss Detailing", city: "Galle", address: "15 Wakwella Road, Galle",
      lat: 6.042, lng: 80.217, rating: 4.9, reviews: 61, open: true, featured: true, startingPrice: 5400, dist: 108.0,
      cover: "images/shops/fortgloss-galle.jpg",
      desc: "Restored colonial garage minutes from Galle Fort specialising in concours polishing and classic cars.",
      categories: ["premium-wash","exterior-detailing","paint-polishing","waxing","ceramic-coating","full-vehicle-detailing"],
      services: [
        { name: "Premium Snow Foam Wash", price: 5400, dur: 75 },
        { name: "Carnauba Hand Wax", price: 7200, dur: 90 },
        { name: "Complete Showroom Detail", price: 42000, dur: 360 }
      ]
    },
    {
      id: "lagoon", name: "Lagoon Auto Wash", city: "Negombo", address: "340 Colombo Road, Negombo",
      lat: 7.208, lng: 79.84, rating: 4.5, reviews: 69, open: true, featured: false, startingPrice: 1300, dist: 34.0,
      cover: "images/shops/lagoon-negombo.jpg",
      desc: "Airport-side wash yard built for family cars, KDH vans, tour fleets and double cabs.",
      categories: ["basic-exterior-wash","full-wash","suv-van-cleaning","interior-deep-cleaning","engine-bay-cleaning"],
      services: [
        { name: "Express Exterior Wash", price: 1300, dur: 30 },
        { name: "SUV / Van Full Wash", price: 3400, dur: 75 },
        { name: "Interior Deep Clean", price: 7600, dur: 180 }
      ]
    },
    {
      id: "elite", name: "Elite Auto Boutique", city: "Mount Lavinia", address: "5 Hotel Road, Mount Lavinia",
      lat: 6.838, lng: 79.865, rating: 4.9, reviews: 53, open: true, featured: true, startingPrice: 6750, dist: 8.5,
      cover: "images/shops/elite-mountlavinia.jpg",
      desc: "By-appointment detailing atelier with epoxy floors, filtered air and ceramic curing booths.",
      categories: ["premium-wash","paint-polishing","ceramic-coating","full-vehicle-detailing","interior-deep-cleaning"],
      services: [
        { name: "Premium Snow Foam Wash", price: 6750, dur: 75 },
        { name: "Complete Showroom Detail", price: 52500, dur: 360 },
        { name: "9H Ceramic Coating", price: 97500, dur: 480 }
      ]
    }
  ]
};
