// ==================== IMAGE ASSETS ====================
    const IMG = {
      hero: "assets/images/hero-villa.jpg",
      penthouse: "assets/images/penthouse.jpg",
      villa: "assets/images/coastal-villa.jpg",
      townhouse: "assets/images/townhouse.jpg",
      lakehouse: "assets/images/lakehouse.jpg",
      loft: "assets/images/loft.jpg",
      commercial: "assets/images/commercial.jpg",
      aerial: "assets/images/neighborhood-aerial.jpg"
    };

    // ==================== DATA STORE ====================
    const PROPERTIES = [
      {
        id: "p1", title: "Solstice Cliffside Villa", mode: "buy", type: "Villa", neighborhood: "Harborview Marina",
        address: "14 Promontory Way, Harborview Marina", price: 6850000, beds: 5, baths: 6, sqft: 6420, lot: "0.78 Acres", year: 2024, hoa: 620,
        status: "Featured", featured: true, agentId: "a1",
        images: [IMG.hero, IMG.villa, IMG.aerial],
        amenities: ["Pool", "Waterfront", "Smart Home", "Wine Cellar", "3-Car Garage"],
        description: "Cantilevered above the bay, Solstice Cliffside Villa blends board-formed concrete, warm cedar soffits, and 12-foot pocketing glass walls that dissolve the boundary between living salon and infinity terrace.",
        floorPlans: {
          "Ground Level": ["Great Room & Fireplace — 38' x 24'", "Chef's Culinary Kitchen — 22' x 18'", "Infinity Pool & Sunken Fire Lounge — 65' Terrace"],
          "Upper Level": ["Primary Ocean Suite — 26' x 20'", "3 En-Suite Guest Bedrooms", "Panoramic Sky Study — 16' x 14'"],
          "Lower Retreat": ["Temperature-Controlled Wine Room (600 bottles)", "Wellness Spa & Cedar Sauna", "Private 3-Car EV Gallery"]
        }
      },
      {
        id: "p2", title: "The Aurelia Crown Penthouse", mode: "buy", type: "Penthouse", neighborhood: "Skyline Heights",
        address: "880 Meridian Ave, PH-A, Skyline Heights", price: 4950000, beds: 4, baths: 4.5, sqft: 4380, lot: "Full Floor", year: 2025, hoa: 1850,
        status: "New Release", featured: true, agentId: "a2",
        images: [IMG.penthouse, IMG.loft, IMG.aerial],
        amenities: ["Smart Home", "Private Elevator", "Concierge", "Wrap Terrace"],
        description: "Occupying the entire 52nd floor with direct keyed elevator access, this double-height residence frames 360-degree sunset vistas around a monolithic travertine hearth and wide-plank white oak floors.",
        floorPlans: {
          "Main Salon": ["Double-Height Corner Living Room — 34' x 26'", "Travertine Fireplace & Bar", "Sunset Dining Terrace — 42' x 10'"],
          "Private Wing": ["Primary Suite with Dual Dressing Rooms", "3 Guest Suites with City Views", "Acoustic Media Lounge"],
          "Service & Storage": ["Private Elevator Vestibule", "Butler's Pantry & Laundry", "2 Deeded Valet Spaces"]
        }
      },
      {
        id: "p3", title: "Villa Maris Limestone Estate", mode: "buy", type: "Villa", neighborhood: "Harborview Marina",
        address: "72 Olive Crest Road, Harborview Marina", price: 5400000, beds: 5, baths: 5, sqft: 5600, lot: "0.64 Acres", year: 2023, hoa: 480,
        status: "Open Sunday", featured: true, agentId: "a1",
        images: [IMG.villa, IMG.hero, IMG.aerial],
        amenities: ["Pool", "Waterfront", "Smart Home", "Guest Casita"],
        description: "Sun-drenched Mediterranean modernism crafted in hand-troweled lime plaster and honed travertine. Terraced olive groves descend toward a 55-foot lap pool overlooking the sheltered cove.",
        floorPlans: {
          "Main Residence": ["Indoor-Outdoor Loggia — 40' x 18'", "Sculptural Limestone Kitchen", "Library & Garden Salon"],
          "Upper Quarters": ["Primary Sea-View Suite + Balcony", "3 Sunlit Guest Suites"],
          "Grounds": ["Detached 1-Bed Guest Casita", "55-ft Saltwater Infinity Pool", "Outdoor Wood-Fired Kitchen"]
        }
      },
      {
        id: "p4", title: "19th-Century Restored Brownstone", mode: "buy", type: "Townhouse", neighborhood: "Heritage Row",
        address: "214 Linden Terrace, Heritage Row", price: 3250000, beds: 4, baths: 4, sqft: 3920, lot: "22' x 100'", year: 1898, hoa: 0,
        status: "Architectural Gem", featured: true, agentId: "a3",
        images: [IMG.townhouse, IMG.loft, IMG.penthouse],
        amenities: ["Smart Home", "Private Garden", "Radiant Floors"],
        description: "A landmarked brick townhouse reimagined with blackened steel casement windows, a sun-filled double-height rear conservatory, and a landscaped walled garden on Heritage Row's quietest tree-lined block.",
        floorPlans: {
          "Garden & Parlor": ["Chef's Kitchen Opening to Private Garden", "12-ft Ceiling Parlor Living Room", "Mudroom & Powder Room"],
          "Bedroom Floors": ["Full-Floor Primary Suite with Fireplace", "3 Secondary Bedrooms + Study"],
          "Rooftop": ["Planted Cedar Roof Deck with Outdoor Shower"]
        }
      },
      {
        id: "p5", title: "Pinehaven Cedar Lakefront", mode: "buy", type: "Lakehouse", neighborhood: "Cedar Lake Reserve",
        address: "904 Mirror Lake Drive, Cedar Lake Reserve", price: 2790000, beds: 4, baths: 3.5, sqft: 3650, lot: "1.9 Acres", year: 2024, hoa: 180,
        status: "Private Dock", featured: true, agentId: "a4",
        images: [IMG.lakehouse, IMG.hero, IMG.aerial],
        amenities: ["Waterfront", "Smart Home", "Private Dock", "Wood Fireplace"],
        description: "Nestled among old-growth white pines on 240 feet of calm shoreline, Pinehaven pairs horizontal western red cedar with triple-glazed glass walls and a deep-water timber dock.",
        floorPlans: {
          "Lake Level": ["Glass Boathouse Lounge", "2 Lake-View Guest Suites", "Covered Cedar Porch"],
          "Main Level": ["Vaulted Timber Great Room", "Chef's Kitchen & Walk-In Pantry", "Primary Suite with Sunrise Deck"],
          "Shoreline": ["Private 40-ft Deep-Water Dock", "Stone Firepit Terrace"]
        }
      },
      {
        id: "p6", title: "The Foundry Arched-Window Loft", mode: "rent", type: "Loft", neighborhood: "Foundry Arts District",
        address: "55 Mercer Mill Lane, Loft 4B, Foundry Arts District", price: 9800, beds: 2, baths: 2.5, sqft: 2680, lot: "Mezzanine Loft", year: 1912, hoa: 0,
        status: "Executive Lease", featured: true, agentId: "a5",
        images: [IMG.loft, IMG.penthouse, IMG.townhouse],
        amenities: ["Smart Home", "Private Elevator", "24/7 Doorman"],
        description: "Dramatic 18-foot timber-truss ceilings, original masonry walls, and three monumental arched factory windows flood this furnished architectural loft with warm southern light.",
        floorPlans: {
          "Main Floor": ["Gallery Living & Dining — 42' x 28'", "Stainless Chef's Island Kitchen", "Primary Suite + Wet-Room Bath"],
          "Mezzanine": ["Steel-Framed Library & Studio", "Guest Suite & Full Bath"]
        }
      },
      {
        id: "p7", title: "Meridian Courtyard Plaza", mode: "commercial", type: "Commercial", neighborhood: "Meridian Quarter",
        address: "1100 Meridian Commons, Meridian Quarter", price: 9400000, beds: 0, baths: 8, sqft: 18500, lot: "0.92 Acres", year: 2025, hoa: 2400,
        status: "6.4% Cap Rate", featured: false, agentId: "a6",
        images: [IMG.commercial, IMG.aerial, IMG.penthouse],
        amenities: ["Smart Home", "Private Elevator", "LEED Platinum", "Courtyard"],
        description: "Class-A limestone and glass mixed-use flagship featuring ground-floor boutique retail wrapped around a reflecting-pool courtyard and three floors of high-ceiling creative offices.",
        floorPlans: {
          "Ground Plaza": ["6,200 sq ft Flagship Retail & Cafe Spaces", "Landscaped Water-Feature Courtyard"],
          "Floors 2–4": ["12,300 sq ft Column-Free Office Plates", "Rooftop Landscaped Tenant Terrace"]
        }
      },
      {
        id: "p8", title: "Marina Point Residence", mode: "rent", type: "Penthouse", neighborhood: "Harborview Marina",
        address: "310 Yacht Club Way, PH-2, Harborview Marina", price: 14500, beds: 3, baths: 3.5, sqft: 3100, lot: "Penthouse", year: 2024, hoa: 0,
        status: "Furnished Lease", featured: false, agentId: "a1",
        images: [IMG.penthouse, IMG.aerial, IMG.hero],
        amenities: ["Pool", "Waterfront", "Private Elevator", "Smart Home"],
        description: "Turnkey waterfront penthouse lease with private marina slip privileges, resort-style infinity pool deck, and sunset views over the harbor breakwater.",
        floorPlans: {
          "Interior": ["Corner Glass Living Salon", "Italian Scavolini Kitchen", "3 En-Suite Bedrooms"],
          "Amenities": ["Private Marina Slip Included", "Valet Parking & Concierge"]
        }
      },
      {
        id: "p9", title: "Linden Carriage Townhome", mode: "buy", type: "Townhouse", neighborhood: "Heritage Row",
        address: "88 Carriage Mews, Heritage Row", price: 2150000, beds: 3, baths: 3, sqft: 2740, lot: "20' x 80'", year: 2021, hoa: 220,
        status: "Move-In Ready", featured: false, agentId: "a3",
        images: [IMG.townhouse, IMG.loft, IMG.villa],
        amenities: ["Smart Home", "Private Garage", "Courtyard"],
        description: "Quiet mews living with a private drive-in garage, sunlit atrium staircase, and warm brick craftsmanship steps from Heritage Row cafes and parks.",
        floorPlans: {
          "Level 1": ["Private Garage & Studio Office", "Walled Bluestone Patio"],
          "Levels 2–3": ["Open-Plan Living & Kitchen", "3 Bedrooms & 2.5 Baths"]
        }
      },
      {
        id: "p10", title: "Birch Cove Modern Cabin", mode: "rent", type: "Lakehouse", neighborhood: "Cedar Lake Reserve",
        address: "412 Birch Point, Cedar Lake Reserve", price: 7600, beds: 3, baths: 2.5, sqft: 2450, lot: "1.2 Acres", year: 2023, hoa: 0,
        status: "Seasonal / Annual", featured: false, agentId: "a4",
        images: [IMG.lakehouse, IMG.villa, IMG.hero],
        amenities: ["Waterfront", "Smart Home", "Sauna"],
        description: "Serene architectural lakehouse available for 12-month lease with heated slate floors, barrel sauna, and private kayak launch.",
        floorPlans: {
          "Main": ["Open Great Room with Lake Views", "3 Bedrooms + Bunk Loft", "Wraparound Cedar Deck"]
        }
      },
      {
        id: "p11", title: "Atrium Lofts Penthouse 8A", mode: "buy", type: "Loft", neighborhood: "Foundry Arts District",
        address: "190 Ironworks Blvd, Unit 8A, Foundry Arts District", price: 1890000, beds: 3, baths: 2.5, sqft: 2520, lot: "Duplex Loft", year: 2022, hoa: 940,
        status: "Price Improved", featured: false, agentId: "a5",
        images: [IMG.loft, IMG.penthouse, IMG.commercial],
        amenities: ["Private Elevator", "Smart Home", "Roof Terrace"],
        description: "Sun-drenched corner duplex loft blending steel beams, whitewashed brick, and a 900 sq ft private landscaped terrace overlooking the gallery district.",
        floorPlans: {
          "Lower": ["24-ft Ceiling Living Room", "Chef's Kitchen & Dining", "2 Guest Bedrooms"],
          "Upper": ["Primary Suite + Landscaped Roof Terrace"]
        }
      },
      {
        id: "p12", title: "Meridian Boutique Office Suite", mode: "commercial", type: "Commercial", neighborhood: "Meridian Quarter",
        address: "1150 Meridian Commons, Floor 3, Meridian Quarter", price: 18500, beds: 0, baths: 4, sqft: 5400, lot: "Full Floor Lease", year: 2025, hoa: 0,
        status: "Commercial Lease", featured: false, agentId: "a6",
        images: [IMG.commercial, IMG.loft, IMG.aerial],
        amenities: ["Smart Home", "Private Elevator", "Conference Center"],
        description: "Turnkey full-floor executive headquarters with acoustic glass boardrooms, private terrace overlooking the plaza gardens, and fiber redundancy.",
        floorPlans: {
          "Suite Layout": ["Reception & Lounge", "3 Glass Boardrooms", "Open Studio for 32 Workstations", "Kitchenette & Wellness Room"]
        }
      }
    ];

    const NEIGHBORHOODS = [
      {
        name: "Harborview Marina", tagline: "Waterfront Estates & Yachting", walk: 78, transit: 72, growth: "+8.4%", median: "$4.8M",
        image: IMG.aerial,
        description: "Defined by sheltered deep-water coves, tree-lined waterfront promenades, and architect-designed coastal villas. Residents enjoy private marina clubs, coastal dining, and effortless highway access.",
        highlights: ["Private Marina & Yacht Club", "3.5-Mile Waterfront Trail", "Top-Rated Coastal Academy", "Boutique Waterfront Dining"],
        trend: [3.6, 3.9, 4.15, 4.45, 4.8]
      },
      {
        name: "Skyline Heights", tagline: "Full-Floor Penthouses & Cultural Core", walk: 96, transit: 98, growth: "+6.9%", median: "$3.9M",
        image: IMG.penthouse,
        description: "The vertical heart of the city, pairing supertall architectural towers with Michelin-starred dining, symphony halls, and private sky clubs.",
        highlights: ["96 Walk Score", "Direct Express Rail", "Fine Dining & Opera House", "24/7 White-Glove Towers"],
        trend: [3.1, 3.25, 3.45, 3.65, 3.9]
      },
      {
        name: "Heritage Row", tagline: "Historic Brownstones & Leafy Squares", walk: 92, transit: 89, growth: "+7.2%", median: "$2.9M",
        image: IMG.townhouse,
        description: "Beloved for its 19th-century brick facades, gas-lamp sidewalks, and pocket parks. A serene residential enclave prized by families and architectural preservationists.",
        highlights: ["Landmark Architecture", "Saturday Farmers Market", "Shaded Pocket Parks", "Independent Bookshops"],
        trend: [2.2, 2.38, 2.55, 2.71, 2.9]
      },
      {
        name: "Cedar Lake Reserve", tagline: "Private Shoreline & Pine Sanctuary", walk: 48, transit: 42, growth: "+9.1%", median: "$2.6M",
        image: IMG.lakehouse,
        description: "A protected freshwater basin ringed by towering evergreens and contemporary timber retreats, just 35 minutes from the downtown core.",
        highlights: ["240-Acre Motor-Quiet Lake", "Private Timber Docks", "18 Miles of Forest Trails", "Low-Density Zoning"],
        trend: [1.85, 2.02, 2.2, 2.38, 2.6]
      },
      {
        name: "Foundry Arts District", tagline: "Converted Lofts & Contemporary Galleries", walk: 94, transit: 91, growth: "+7.8%", median: "$1.85M",
        image: IMG.loft,
        description: "Former 1900s brick warehouses transformed into sun-filled double-height residences, design showrooms, and specialty coffee roasteries.",
        highlights: ["Historic Timber Lofts", "40+ Art Galleries", "Design & Architecture Studios", "Vibrant Culinary Scene"],
        trend: [1.38, 1.48, 1.6, 1.72, 1.85]
      },
      {
        name: "Meridian Quarter", tagline: "Class-A Commercial & Mixed-Use Hub", walk: 91, transit: 95, growth: "+6.2%", median: "$6.2M",
        image: IMG.commercial,
        description: "The premier institutional corridor combining LEED-certified office campuses, landscaped public plazas, and high-yield mixed-use investment assets.",
        highlights: ["LEED Platinum Campuses", "Central Transit Hub", "High-Yield Retail Plazas", "Institutional Tenancy"],
        trend: [4.9, 5.2, 5.5, 5.85, 6.2]
      }
    ];

    const AGENTS = [
      { id: "a1", name: "Elena Vance", role: "Managing Partner · Waterfront", specialty: "Waterfront", initials: "EV", volume: "$420M+", active: 14, languages: "English, Italian", bio: "Specializes in coastal architectural estates and private off-market harborfront acquisitions." },
      { id: "a2", name: "Marcus Chen", role: "Director of New Development", specialty: "Penthouses", initials: "MC", volume: "$310M+", active: 11, languages: "English, Mandarin", bio: "Advises domestic and international buyers on trophy penthouses and pre-completion tower releases." },
      { id: "a3", name: "Clara Beaumont", role: "Senior Historic Specialist", specialty: "Historic", initials: "CB", volume: "$245M+", active: 9, languages: "English, French", bio: "Architectural historian and broker guiding brownstone restorations and landmark townhouse sales." },
      { id: "a4", name: "Daniel Lindqvist", role: "Lakefront & Land Advisor", specialty: "Waterfront", initials: "DL", volume: "$180M+", active: 8, languages: "English, Swedish", bio: "Dedicated to shoreline zoning, conservation estates, and modern timber retreats across Cedar Lake." },
      { id: "a5", name: "Nadia Al-Mansoor", role: "Urban Loft & Design Broker", specialty: "Penthouses", initials: "NA", volume: "$215M+", active: 12, languages: "English, Arabic", bio: "Connects creative founders and collectors with double-height lofts and gallery-grade residences." },
      { id: "a6", name: "Julian Mercer", role: "Head of Commercial Capital", specialty: "Commercial", initials: "JM", volume: "$590M+", active: 7, languages: "English, German", bio: "Leads institutional mixed-use acquisitions, cap-rate underwriting, and boutique office leasing." }
    ];

    const ARTICLES = [
      {
        id: "art1", category: "Market Report", date: "Dec 18, 2026", readTime: "5 min read", image: IMG.aerial,
        title: "2026 Coastal & Waterfront Appreciation: Why Inventory Remains Tight",
        excerpt: "Low-density shoreline zoning and cash-buyer resilience pushed prime waterfront values up 8.4% year over year.",
        body: [
          "Across Harborview Marina and Cedar Lake Reserve, supply of turnkey architectural waterfront homes remained near decade lows throughout 2026. Buyers increasingly prioritize energy-autonomous systems, private dockage, and indoor-outdoor living terraces.",
          "Properties that completed pre-listing architectural staging and full mechanical pre-inspections closed 34% faster than unimproved comparables, frequently within 2% of initial asking price.",
          "Heading into 2027, institutional and family-office buyers are watching newly permitted coastal infill parcels, though strict setback regulations mean existing waterfront estates retain a durable scarcity premium."
        ]
      },
      {
        id: "art2", category: "Architecture", date: "Dec 10, 2026", readTime: "4 min read", image: IMG.hero,
        title: "Warm Minimalism: How Limestone & Cedar Replaced Cold Glass Boxes",
        excerpt: "Today's luxury buyers want tactile natural materials, acoustic calm, and biophilic courtyards rather than sterile white interiors.",
        body: [
          "Over the past three years, architectural residential design has shifted decisively away from stark high-gloss minimalism toward organic warmth. Honed travertine, lime plaster, smoked oak, and western red cedar now anchor the most sought-after listings.",
          "Lighting design plays an equally pivotal role: concealed warm-dim cove illumination paired with operable glass walls lets spaces transition effortlessly from sunlit daytime studios to intimate evening sanctuaries."
        ]
      },
      {
        id: "art3", category: "Buyer Guide", date: "Nov 29, 2026", readTime: "6 min read", image: IMG.townhouse,
        title: "The Complete Checklist for Buying a Historic Urban Townhouse",
        excerpt: "From masonry pointing and landmark facade rules to hidden mechanical upgrades, here is what to inspect before making an offer.",
        body: [
          "Owning a 19th-century brick townhouse offers unmatched character, private outdoor space, and zero condo HOA dues—but due diligence looks very different from a modern high-rise purchase.",
          "Focus your inspection on roof flashing, brownstone stoop integrity, sewer lateral lines, and modern HVAC ductwork routing. When a heritage facade has already been paired with radiant floors and triple-pane steel windows, long-term operating costs drop dramatically."
        ]
      },
      {
        id: "art4", category: "Investment", date: "Nov 15, 2026", readTime: "5 min read", image: IMG.commercial,
        title: "Evaluating Cap Rates in Mixed-Use Courtyard Commercial Assets",
        excerpt: "Why flight-to-quality tenants are paying record rents for daylight-filled, landscaped commercial plazas.",
        body: [
          "While legacy enclosed office towers face elevated vacancies, boutique mixed-use plazas with outdoor courtyards, natural ventilation, and ground-floor culinary anchors have maintained occupancy above 94%.",
          "Investors targeting stabilized 6%+ cap rates should evaluate weighted average lease terms (WALT), ESG/LEED certifications, and flexible floor plates that easily convert between studio, medical, and executive uses."
        ]
      }
    ];

    const FAQS = [
      { q: "How do I schedule a private in-person or virtual tour?", a: "Open any property page and use the Schedule Private Tour card to choose an In-Person or Live Video walkthrough date. An advisor confirms within two hours." },
      { q: "Are all properties on Aurelia Estates pre-inspected?", a: "Yes. Every represented listing undergoes an architectural measurement audit, title check, and mechanical review prior to publication." },
      { q: "Can I compare multiple listings before booking tours?", a: "Click the Compare icon on up to three property cards to open our side-by-side comparison matrix covering price per sq ft, HOA dues, and amenities." },
      { q: "Do you handle both residential and commercial transactions?", a: "Yes. Our dedicated Commercial Capital desk handles mixed-use acquisitions, full-floor leases, and investment underwriting alongside our residential brokerage." }
    ];
