import connectDB from "../config/db.js";
import User from "../models/user.model.js";
import Property from "../models/property.model.js";
import PropertyConfiguration from "../models/propertyConfiguration.model.js";
import Lead from "../models/lead.model.js";
import Conversation from "../models/conversation.model.js";

export async function seedDatabase() {
  if (process.env.NODE_ENV === "production" && process.env.SEED_ALLOW_PRODUCTION !== "true") {
    console.error("Refusing to seed in production: this script DELETES all data. Set SEED_ALLOW_PRODUCTION=true to override.");
    process.exit(1);
  }

  try {
    console.log("🌱 Starting Vistara AI 10-Property Database Seeder...");
    await connectDB();

    // Clear existing collections
    await Promise.all([
      User.deleteMany({}),
      Property.deleteMany({}),
      PropertyConfiguration.deleteMany({}),
      Lead.deleteMany({}),
      Conversation.deleteMany({}),
    ]);
    console.log("🧹 Existing database collections cleared.");

    // 1. Create Default Admin & Employee Users
    const admin = await User.create({
      name: "Vistara Super Admin",
      email: "admin@vistara.ai",
      password: "Admin@123",
      role: "ADMIN",
      phone: "+91 98220 12345",
      isActive: true,
    });

    const employee = await User.create({
      name: "Pooja Deshmukh",
      email: "employee@vistara.ai",
      password: "Employee@123",
      role: "EMPLOYEE",
      phone: "+91 98220 67890",
      isActive: true,
    });

    console.log("👤 Default Users Created:");
    console.log("   Admin:    admin@vistara.ai / Admin@123");
    console.log("   Employee: employee@vistara.ai / Employee@123");

    // -------------------------------------------------------------
    // 10 Detailed Properties with Comprehensive Finance Information
    // -------------------------------------------------------------

    // Property 1: Green Valley Residency (Baramati)
    const p1 = await Property.create({
      siteName: "Green Valley Residency",
      tagline: "Eco-Luxury Nature Living at Baramati",
      description: `Green Valley Residency is a tranquil, master-planned residential community offering expansive greenery, verified clear-title documentation, and supreme construction quality in Baramati, Maharashtra. Located close to the MIDC technology corridor and reputed educational institutions, it offers high rental yield and serene family living.

🏦 Home Loan & Finance Information:
• RERA Registered: P52100048291
• Approved Banks: State Bank of India (SBI), HDFC Bank, Bank of Maharashtra, ICICI Bank, Axis Bank.
• Home Loan Assistance: Up to 90% home loan funding available from partner banks.
• Down Payment: Minimum 10% down payment required on booking.
• Estimated Starting EMI: ₹21,500/month on eligible tenures.
• Government Subsidy: Eligible for PMAY 2.0 (Pradhan Mantri Awas Yojana) interest subsidy up to ₹2.67 Lakhs for first-time buyers.
• Flexible Payment Scheme: 10:90 Construction-linked milestone plan with zero pre-EMI until roof slab completion.`,
      address: "Survey No. 42, Near MIDC Bypass, Baramati",
      city: "Baramati",
      district: "Pune",
      state: "Maharashtra",
      pincode: "413102",
      latitude: 18.1517,
      longitude: 74.5774,
      totalUnits: 96,
      availableUnits: 34,
      possessionDate: "December 2027",
      startingPrice: 2800000,
      reraNumber: "P52100048291",
      bankPartners: ["State Bank of India (SBI)", "HDFC Bank", "Bank of Maharashtra", "ICICI Bank", "Axis Bank"],
      financeDetails: {
        loanAvailablePercent: 90,
        downPaymentPercent: 10,
        emiStartingFrom: "₹21,500/mo",
        pmayEligible: true,
        specialOffers: "PMAY 2.0 subsidy up to ₹2.67L; 10:90 construction-linked plan; Zero processing fee on spot booking",
      },
      amenities: [
        "Covered Car Parking",
        "High-Speed Automatic Lifts",
        "Landscaped Garden & Jogging Track",
        "Children Play Area",
        "24/7 CCTV & Security",
        "Clubhouse & Indoor Games",
        "Rainwater Harvesting",
        "Solar Water Heating System",
        "Senior Citizen Gazebo",
      ],
      images: [
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80",
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80",
      ],
      brochure: "https://example.com/green-valley-brochure.pdf",
      status: "ACTIVE",
      createdBy: admin._id,
    });

    await PropertyConfiguration.create([
      {
        propertyId: p1._id,
        type: "1 BHK",
        area: "650 sq.ft",
        carpetArea: "485 sq.ft",
        price: 2800000,
        priceDisplay: "₹28,00,000",
        totalUnits: 32,
        availableUnits: 10,
        facing: "East",
        description: "Smart compact layout ideal for young professionals and small families.",
      },
      {
        propertyId: p1._id,
        type: "2 BHK",
        area: "950 sq.ft",
        carpetArea: "710 sq.ft",
        price: 4200000,
        priceDisplay: "₹42,00,000",
        totalUnits: 48,
        availableUnits: 18,
        facing: "East-West",
        description: "Spacious master bedroom with sunlit balcony and dedicated parking slot.",
      },
      {
        propertyId: p1._id,
        type: "3 BHK",
        area: "1350 sq.ft",
        carpetArea: "1020 sq.ft",
        price: 5800000,
        priceDisplay: "₹58,00,000",
        totalUnits: 16,
        availableUnits: 6,
        facing: "North-East",
        description: "Luxury corner residences with panoramic valley views and double balconies.",
      },
    ]);

    // Property 2: Vistara Prime Towers (Baner, Pune)
    const p2 = await Property.create({
      siteName: "Vistara Prime Towers",
      tagline: "Iconic High-Rise Urban Sanctuary on Baner Link Road",
      description: `Soaring 28 floors high in the vibrant cosmopolitan hub of Baner, Vistara Prime Towers represents the pinnacle of modern architectural luxury. Connected seamlessly to Mumbai-Pune Expressway, Balewadi High Street, and Hinjawadi IT corridor, it offers premium lifestyle amenities and smart-home automation.

🏦 Home Loan & Finance Information:
• RERA Registered: P52100051420
• Approved Banks: HDFC Bank, ICICI Bank, State Bank of India (SBI), Axis Bank, Kotak Mahindra Bank.
• Home Loan Assistance: Up to 80% funding available with competitive home loan interest rates starting at 8.35%.
• Down Payment: 20% down payment required.
• Estimated Starting EMI: ₹62,000/month.
• Exclusive Builder Scheme: 20:80 Possession-Linked Plan with No Pre-EMI interest charges for 12 months.
• Clear Title: 100% freehold land with all municipal approvals and Commencement Certificate (CC) in place.`,
      address: "Plot 88, Baner-Pashan Link Road, Baner",
      city: "Pune",
      district: "Pune",
      state: "Maharashtra",
      pincode: "411045",
      latitude: 18.559,
      longitude: 73.7868,
      totalUnits: 180,
      availableUnits: 52,
      possessionDate: "March 2027",
      startingPrice: 8500000,
      reraNumber: "P52100051420",
      bankPartners: ["HDFC Bank", "ICICI Bank", "State Bank of India (SBI)", "Axis Bank", "Kotak Mahindra Bank"],
      financeDetails: {
        loanAvailablePercent: 80,
        downPaymentPercent: 20,
        emiStartingFrom: "₹62,000/mo",
        pmayEligible: false,
        specialOffers: "No Pre-EMI for 12 months; Flexi 20:80 Payment Scheme; Complimentary modular kitchen",
      },
      amenities: [
        "Sky Lounge & Infinity Swimming Pool",
        "Multi-Tier Covered EV-Ready Parking",
        "Fully Equipped Modern Gymnasium",
        "Rooftop Yoga & Meditation Deck",
        "3-Tier Biometric Security & Intercom",
        "Banquet Hall & Guest Suites",
        "Squash & Badminton Courts",
        "High-Speed OTIS Elevators",
      ],
      images: [
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80",
        "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=1200&q=80",
        "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1200&q=80",
      ],
      brochure: "https://example.com/vistara-prime-brochure.pdf",
      status: "ACTIVE",
      createdBy: admin._id,
    });

    await PropertyConfiguration.create([
      {
        propertyId: p2._id,
        type: "2 BHK",
        area: "1120 sq.ft",
        carpetArea: "830 sq.ft",
        price: 8500000,
        priceDisplay: "₹85,00,000",
        totalUnits: 80,
        availableUnits: 25,
        facing: "East",
        description: "Contemporary smart-home enabled urban 2 BHK flat with wooden flooring in master suite.",
      },
      {
        propertyId: p2._id,
        type: "3 BHK",
        area: "1580 sq.ft",
        carpetArea: "1180 sq.ft",
        price: 12500000,
        priceDisplay: "₹1,25,00,000",
        totalUnits: 80,
        availableUnits: 22,
        facing: "North",
        description: "Expansive 3-side open luxury unit with designer deck and servant quarter.",
      },
      {
        propertyId: p2._id,
        type: "4 BHK Penthouse",
        area: "2450 sq.ft",
        carpetArea: "1900 sq.ft",
        price: 21000000,
        priceDisplay: "₹2,10,00,000",
        totalUnits: 20,
        availableUnits: 5,
        facing: "East-West",
        description: "Crown penthouse with private terrace jacuzzi, private elevator lobby, and panoramic city views.",
      },
    ]);

    // Property 3: Sahyadri Heights (Kothrud, Pune)
    const p3 = await Property.create({
      siteName: "Sahyadri Heights",
      tagline: "Ready-to-Move Traditional Luxury near Paud Road",
      description: `Sahyadri Heights offers ready-to-move luxury apartments in the cultural heart of Kothrud, Pune. Boasting immediate possession with zero construction risk, this boutique development is located near Vanaz Metro Station, renowned schools, and cultural landmarks.

🏦 Home Loan & Finance Information:
• RERA Registered: P52100039182 (Occupancy Certificate / OC Received)
• Approved Banks: Bank of Maharashtra, State Bank of India (SBI), HDFC Bank, Saraswat Co-op Bank.
• Home Loan Funding: Up to 85% loan available with ready disbursement.
• Ready Possession Advantage: 0% GST applicable — save up to ₹5 to 7 Lakhs on GST!
• Instant Loan Processing: Pre-approved project status ensures loan sanction in just 48 hours.
• Estimated Starting EMI: ₹68,500/month.`,
      address: "Lane No. 5, Near Vanaz Metro Station, Paud Road, Kothrud",
      city: "Pune",
      district: "Pune",
      state: "Maharashtra",
      pincode: "411038",
      latitude: 18.5074,
      longitude: 73.8077,
      totalUnits: 64,
      availableUnits: 16,
      possessionDate: "Immediate (Ready to Move)",
      startingPrice: 9200000,
      reraNumber: "P52100039182",
      bankPartners: ["Bank of Maharashtra", "State Bank of India (SBI)", "HDFC Bank", "Saraswat Bank"],
      financeDetails: {
        loanAvailablePercent: 85,
        downPaymentPercent: 15,
        emiStartingFrom: "₹68,500/mo",
        pmayEligible: false,
        specialOffers: "Zero GST (Ready Possession with OC); Fast-track loan sanction in 48 hours",
      },
      amenities: [
        "Grand Entrance Double-Height Lobby",
        "Dedicated Basement Covered Parking",
        "Rooftop Community Lounge",
        "Solar Water & Electricity Backup for Common Areas",
        "Video Door Phone & Security Cabin",
        "Organic Waste Composter",
      ],
      images: [
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80",
        "https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=1200&q=80",
      ],
      brochure: "https://example.com/sahyadri-heights-brochure.pdf",
      status: "ACTIVE",
      createdBy: admin._id,
    });

    await PropertyConfiguration.create([
      {
        propertyId: p3._id,
        type: "2 BHK",
        area: "1050 sq.ft",
        carpetArea: "790 sq.ft",
        price: 9200000,
        priceDisplay: "₹92,00,000",
        totalUnits: 40,
        availableUnits: 10,
        facing: "East",
        description: "Ready-to-move spacious 2 BHK with Italian marble flooring in living room.",
      },
      {
        propertyId: p3._id,
        type: "3 BHK",
        area: "1480 sq.ft",
        carpetArea: "1120 sq.ft",
        price: 14500000,
        priceDisplay: "₹1,45,00,000",
        totalUnits: 24,
        availableUnits: 6,
        facing: "North-East",
        description: "Premium corner 3 BHK with 3 attached bathrooms and unblocked view of Sahyadri hills.",
      },
    ]);

    // Property 4: Emerald Bayview Residences (Kharadi, Pune)
    const p4 = await Property.create({
      siteName: "Emerald Bayview Residences",
      tagline: "Riverfront Smart Homes Walking Distance to EON IT Park",
      description: `Emerald Bayview Residences is situated right along the Mula-Mutha river promenade in Kharadi, Pune's premier IT hub. Designed specifically for tech executives and forward-looking families, the project features biometric access, electric vehicle charging bays, and resort-style recreational facilities.

🏦 Home Loan & Finance Information:
• RERA Registered: P52100057812
• Approved Banks: ICICI Bank, HDFC Bank, State Bank of India (SBI), Standard Chartered, Axis Bank.
• Home Loan Funding: Up to 85% loan available with customized IT professional corporate packages.
• Down Payment: 15% booking deposit.
• Estimated Starting EMI: ₹48,000/month.
• PMAY Eligibility: Available for eligible 2 BHK applicants under middle-income group (MIG) criteria.
• Payment Plan: 25:25:25:25 Quad-Flexi payment schedule linked to structural construction stages.`,
      address: "Riverfront Road, Next to World Trade Center & EON Free Zone, Kharadi",
      city: "Pune",
      district: "Pune",
      state: "Maharashtra",
      pincode: "411014",
      latitude: 18.5515,
      longitude: 73.9348,
      totalUnits: 240,
      availableUnits: 88,
      possessionDate: "June 2028",
      startingPrice: 6500000,
      reraNumber: "P52100057812",
      bankPartners: ["ICICI Bank", "HDFC Bank", "State Bank of India (SBI)", "Standard Chartered", "Axis Bank"],
      financeDetails: {
        loanAvailablePercent: 85,
        downPaymentPercent: 15,
        emiStartingFrom: "₹48,000/mo",
        pmayEligible: true,
        specialOffers: "25:25:25:25 Quad-Flexi Plan; Special corporate IT discounts; Low 8.4% starting interest rate",
      },
      amenities: [
        "Olympic-Length Temperature-Controlled Pool",
        "Clubhouse with Co-Working Pods & High-Speed WiFi",
        "Children's Water Park & Play Oasis",
        "Squash & Tennis Courts",
        "Amphitheatre & Star-Gazing Deck",
        "EV Charging Station at Every Parking Level",
        "Multi-Tier Security with Facial Recognition",
      ],
      images: [
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80",
      ],
      brochure: "https://example.com/emerald-bayview-brochure.pdf",
      status: "ACTIVE",
      createdBy: admin._id,
    });

    await PropertyConfiguration.create([
      {
        propertyId: p4._id,
        type: "2 BHK",
        area: "980 sq.ft",
        carpetArea: "735 sq.ft",
        price: 6500000,
        priceDisplay: "₹65,00,000",
        totalUnits: 120,
        availableUnits: 45,
        facing: "East",
        description: "Optimal modern 2 BHK with smart lighting and modular kitchen provisions.",
      },
      {
        propertyId: p4._id,
        type: "2.5 BHK",
        area: "1210 sq.ft",
        carpetArea: "910 sq.ft",
        price: 8200000,
        priceDisplay: "₹82,00,000",
        totalUnits: 80,
        availableUnits: 28,
        facing: "North",
        description: "Includes dedicated work-from-home study room and extended sundeck.",
      },
      {
        propertyId: p4._id,
        type: "3 BHK",
        area: "1490 sq.ft",
        carpetArea: "1130 sq.ft",
        price: 10500000,
        priceDisplay: "₹1,05,00,000",
        totalUnits: 40,
        availableUnits: 15,
        facing: "River-Facing North-East",
        description: "Unobstructed river-view residence with two master bedrooms and walk-in wardrobe.",
      },
    ]);

    // Property 5: Silver Oak Estate (Wakad, Pune)
    const p5 = await Property.create({
      siteName: "Silver Oak Estate",
      tagline: "Walk-to-Work Tech Haven Next to Hinjawadi Phase 1",
      description: `Silver Oak Estate in Wakad is designed to eliminate long commutes for tech professionals working in Hinjawadi IT Park. Just 5 minutes from Bhumkar Chowk and Pune-Bangalore Highway, it features lush landscaped courtyards, modern security, and lifestyle amenities.

🏦 Home Loan & Finance Information:
• RERA Registered: P52100049015
• Approved Banks: State Bank of India (SBI), HDFC Bank, Axis Bank, Bank of Baroda, Canara Bank.
• Home Loan Funding: Up to 90% loan approved for 1 BHK & 2 BHK configurations.
• Down Payment: Just 10% required to book your home.
• Estimated Starting EMI: ₹39,500/month.
• PMAY 2.0 Interest Subsidy: Eligible for government subsidy benefits.
• Festive Offer: Zero Stamp Duty and Registration charges on select 2 BHK units booked this month!`,
      address: "Near Datta Mandir Road, Wakad, Pimpri-Chinchwad",
      city: "Pune",
      district: "Pune",
      state: "Maharashtra",
      pincode: "411057",
      latitude: 18.5987,
      longitude: 73.7684,
      totalUnits: 144,
      availableUnits: 42,
      possessionDate: "October 2027",
      startingPrice: 5500000,
      reraNumber: "P52100049015",
      bankPartners: ["State Bank of India (SBI)", "HDFC Bank", "Axis Bank", "Bank of Baroda", "Canara Bank"],
      financeDetails: {
        loanAvailablePercent: 90,
        downPaymentPercent: 10,
        emiStartingFrom: "₹39,500/mo",
        pmayEligible: true,
        specialOffers: "Zero Stamp Duty on spot booking; Up to 90% loan funding; Free AC in master bedroom",
      },
      amenities: [
        "Clubhouse with Aerobics & Zumba Studio",
        "Infinity Edge Pool with Sun Loungers",
        "Cricket Bowling Pitch & Basketball Half-Court",
        "Lush Central Green Park with Gazebos",
        "24/7 Security with Boom Barriers",
        "Covered Multi-Level Parking",
        "Rooftop Solar Panels for Common Lighting",
      ],
      images: [
        "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=1200&q=80",
        "https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?w=1200&q=80",
      ],
      brochure: "https://example.com/silver-oak-brochure.pdf",
      status: "ACTIVE",
      createdBy: admin._id,
    });

    await PropertyConfiguration.create([
      {
        propertyId: p5._id,
        type: "1 BHK",
        area: "680 sq.ft",
        carpetArea: "510 sq.ft",
        price: 5500000,
        priceDisplay: "₹55,00,000",
        totalUnits: 40,
        availableUnits: 12,
        facing: "East",
        description: "Efficient floor plan tailored for software engineers and young couples.",
      },
      {
        propertyId: p5._id,
        type: "2 BHK",
        area: "990 sq.ft",
        carpetArea: "750 sq.ft",
        price: 7600000,
        priceDisplay: "₹76,00,000",
        totalUnits: 72,
        availableUnits: 22,
        facing: "East-West",
        description: "Well-ventilated unit with modular kitchen fittings and scenic garden outlook.",
      },
      {
        propertyId: p5._id,
        type: "3 BHK",
        area: "1320 sq.ft",
        carpetArea: "1010 sq.ft",
        price: 9800000,
        priceDisplay: "₹98,00,000",
        totalUnits: 32,
        availableUnits: 8,
        facing: "North",
        description: "Spacious family residence with cross ventilation and two reserved covered car parks.",
      },
    ]);

    // Property 6: Grand Horizon Residences (Bandra West, Mumbai)
    const p6 = await Property.create({
      siteName: "Grand Horizon Residences",
      tagline: "Ultra-Luxury Sea-Facing Signature Suites at Carter Road",
      description: `Grand Horizon Residences is a bespoke coastal landmark in Bandra West, Mumbai. Offering uninterrupted Arabian Sea panoramas, private elevator vestibules, and personalized concierge services, it represents the epitome of high-net-worth luxury living.

🏦 Home Loan & Finance Information:
• RERA Registered: P51800062140
• Approved Financial Institutions: HDFC Bank Private Banking, ICICI Bank Wealth, Standard Chartered, HSBC, Kotak Private Banking.
• Luxury Mortgage Structuring: Up to 75% loan funding available with customized HNI wealth-management credit facilities.
• Down Payment: 25% initial booking tranche.
• Estimated Starting EMI: ₹3,15,000/month.
• Flexible Cashflow Plan: Staggered milestone installments aligned with slab construction schedules.`,
      address: "Off Carter Road, Bandra West",
      city: "Mumbai",
      district: "Mumbai Suburban",
      state: "Maharashtra",
      pincode: "400050",
      latitude: 19.0607,
      longitude: 72.8258,
      totalUnits: 36,
      availableUnits: 9,
      possessionDate: "December 2027",
      startingPrice: 45000000,
      reraNumber: "P51800062140",
      bankPartners: ["HDFC Bank Private Banking", "ICICI Bank Wealth", "Standard Chartered", "HSBC", "Kotak Private Banking"],
      financeDetails: {
        loanAvailablePercent: 75,
        downPaymentPercent: 25,
        emiStartingFrom: "₹3,15,000/mo",
        pmayEligible: false,
        specialOffers: "Custom HNI mortgage structuring; Private banking wealth advisory; Bespoke interior consultation",
      },
      amenities: [
        "Private Temperature-Controlled Plunge Pool on Deck",
        "Dedicated Valet & 4 Basements Reserved Stacks",
        "24/7 International Concierge Desk",
        "Private Screening Room / Cinema",
        "Wine Cellar & Cigar Lounge",
        "Rooftop Helipad & Sky Deck",
        "High-Speed Private Elevators with Biometric Keys",
      ],
      images: [
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80",
        "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=80",
      ],
      brochure: "https://example.com/grand-horizon-brochure.pdf",
      status: "ACTIVE",
      createdBy: admin._id,
    });

    await PropertyConfiguration.create([
      {
        propertyId: p6._id,
        type: "3 BHK Sea-View",
        area: "2100 sq.ft",
        carpetArea: "1650 sq.ft",
        price: 45000000,
        priceDisplay: "₹4,50,00,000",
        totalUnits: 16,
        availableUnits: 4,
        facing: "West (Sea-Facing)",
        description: "Full front-facing sea view with wraparound Italian marble deck.",
      },
      {
        propertyId: p6._id,
        type: "4 BHK Luxury Deck",
        area: "3100 sq.ft",
        carpetArea: "2450 sq.ft",
        price: 68000000,
        priceDisplay: "₹6,80,00,000",
        totalUnits: 12,
        availableUnits: 3,
        facing: "West",
        description: "Grand master suite with his-and-her walk-in wardrobes and private jacuzzi deck.",
      },
      {
        propertyId: p6._id,
        type: "5 BHK Presidential Duplex",
        area: "5200 sq.ft",
        carpetArea: "4100 sq.ft",
        price: 115000000,
        priceDisplay: "₹11,50,00,000",
        totalUnits: 8,
        availableUnits: 2,
        facing: "360 Sea & City View",
        description: "Palatial multi-level sky penthouse with private infinity pool and private elevator.",
      },
    ]);

    // Property 7: Aura Skylife (Thane West)
    const p7 = await Property.create({
      siteName: "Aura Skylife",
      tagline: "Sky-High Scenic Living overlooking Yeoor Hills & Ulhas River",
      description: `Aura Skylife is a signature residential township rising on Ghodbunder Road, Thane West. Embraced by the greenery of Sanjay Gandhi National Park on one side and city conveniences on the other, it delivers clean air, excellent metro connectivity, and resort amenities.

🏦 Home Loan & Finance Information:
• RERA Registered: P51700055201
• Approved Banks: State Bank of India (SBI), HDFC Bank, Bank of Baroda, ICICI Bank, Punjab National Bank.
• Home Loan Funding: Up to 85% approved with pre-sanctioned corporate banking offers.
• Down Payment: 15% booking amount.
• Estimated Starting EMI: ₹57,000/month.
• PMAY Subsidy: Applicable for first-time buyers under credit-linked subsidy criteria.
• Payment Offer: Subvention plan with subsidized interest rate of 8.35% for the first 24 months.`,
      address: "Off Ghodbunder Road, Near Viviana Mall Extension, Thane West",
      city: "Thane",
      district: "Thane",
      state: "Maharashtra",
      pincode: "400615",
      latitude: 19.2437,
      longitude: 72.9734,
      totalUnits: 210,
      availableUnits: 65,
      possessionDate: "September 2028",
      startingPrice: 7800000,
      reraNumber: "P51700055201",
      bankPartners: ["State Bank of India (SBI)", "HDFC Bank", "Bank of Baroda", "ICICI Bank", "Punjab National Bank"],
      financeDetails: {
        loanAvailablePercent: 85,
        downPaymentPercent: 15,
        emiStartingFrom: "₹57,000/mo",
        pmayEligible: true,
        specialOffers: "Subsidized 8.35% home loan rate for 24 months; PMAY subsidy eligible; Easy 15:85 payment plan",
      },
      amenities: [
        "Grand 25,000 sq.ft Club Mirage with Heated Pool",
        "Sky Walk on the 32nd Floor with Viewing Deck",
        "Rock Climbing Wall & Skate Park",
        "Kids Daycare & Montessori Play School on Premises",
        "EV Charging Stations in Multi-Level Parking",
        "Pharmacy & Daily Supermarket Store",
      ],
      images: [
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
        "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1200&q=80",
      ],
      brochure: "https://example.com/aura-skylife-brochure.pdf",
      status: "ACTIVE",
      createdBy: admin._id,
    });

    await PropertyConfiguration.create([
      {
        propertyId: p7._id,
        type: "1 BHK",
        area: "710 sq.ft",
        carpetArea: "530 sq.ft",
        price: 7800000,
        priceDisplay: "₹78,00,000",
        totalUnits: 60,
        availableUnits: 20,
        facing: "East",
        description: "Optimal city view 1 BHK flat with vitrified tile flooring and french windows.",
      },
      {
        propertyId: p7._id,
        type: "2 BHK",
        area: "1040 sq.ft",
        carpetArea: "790 sq.ft",
        price: 11500000,
        priceDisplay: "₹1,15,00,000",
        totalUnits: 100,
        availableUnits: 30,
        facing: "Yeoor Hills (West)",
        description: "Hill-facing 2 BHK apartment with balcony and cross-ventilation.",
      },
      {
        propertyId: p7._id,
        type: "3 BHK",
        area: "1480 sq.ft",
        carpetArea: "1140 sq.ft",
        price: 16500000,
        priceDisplay: "₹1,65,00,000",
        totalUnits: 50,
        availableUnits: 15,
        facing: "North-West",
        description: "Corner luxury 3 BHK with 3 attached baths and dedicated covered parking.",
      },
    ]);

    // Property 8: Palm Groves Oceanview (Seawoods, Navi Mumbai)
    const p8 = await Property.create({
      siteName: "Palm Groves Oceanview",
      tagline: "Coastal Serenity Seconds from Seawoods Grand Central Mall",
      description: `Palm Groves Oceanview in Seawoods, Navi Mumbai is a master-planned CIDCO-tendered project offering luxury coastal living. Steps away from Seawoods Railway Station and Grand Central Mall, it connects effortlessly to the upcoming Navi Mumbai International Airport (NMIA).

🏦 Home Loan & Finance Information:
• RERA Registered: P52000049923 (CIDCO Clear Title Approved)
• Approved Banks: State Bank of India (SBI), HDFC Bank, ICICI Bank, Union Bank of India, Axis Bank.
• Home Loan Assistance: Up to 80% funding available with leading public and private banks.
• Down Payment: 20% on agreement.
• Estimated Starting EMI: ₹69,000/month.
• Clear Documentation: CIDCO Tripartite Agreement ready; Zero legal ambiguities.
• Payment Scheme: 20% on booking, 70% construction progress milestones, 10% on key handover.`,
      address: "Sector 48, Near Seawoods Grand Central, Seawoods, Navi Mumbai",
      city: "Navi Mumbai",
      district: "Thane",
      state: "Maharashtra",
      pincode: "400706",
      latitude: 19.0195,
      longitude: 73.0184,
      totalUnits: 110,
      availableUnits: 28,
      possessionDate: "August 2027",
      startingPrice: 9500000,
      reraNumber: "P52000049923",
      bankPartners: ["State Bank of India (SBI)", "HDFC Bank", "ICICI Bank", "Union Bank of India", "Axis Bank"],
      financeDetails: {
        loanAvailablePercent: 80,
        downPaymentPercent: 20,
        emiStartingFrom: "₹69,000/mo",
        pmayEligible: false,
        specialOffers: "CIDCO clear-title property; 20:70:10 Milestone linked plan; Pre-approved home loans with instant disbursement",
      },
      amenities: [
        "Infinity Rooftop Pool with Flamingo Bay Views",
        "Air-Conditioned Banquet Hall & Clubhouse",
        "Fully Outfitted Fitness Hub with Steam & Sauna",
        "Jogging Track & Zen Meditation Garden",
        "Multi-Tier Security with 24/7 Monitoring",
        "Stack & Surface EV-Ready Parking",
      ],
      images: [
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80",
      ],
      brochure: "https://example.com/palm-groves-brochure.pdf",
      status: "ACTIVE",
      createdBy: admin._id,
    });

    await PropertyConfiguration.create([
      {
        propertyId: p8._id,
        type: "2 BHK",
        area: "1080 sq.ft",
        carpetArea: "815 sq.ft",
        price: 9500000,
        priceDisplay: "₹95,00,000",
        totalUnits: 65,
        availableUnits: 18,
        facing: "East",
        description: "Modern seaside 2 BHK with full height French sliding windows and utility area.",
      },
      {
        propertyId: p8._id,
        type: "3 BHK",
        area: "1540 sq.ft",
        carpetArea: "1190 sq.ft",
        price: 15500000,
        priceDisplay: "₹1,55,00,000",
        totalUnits: 45,
        availableUnits: 10,
        facing: "Flamingo Bay West",
        description: "Luxury 3 BHK with panoramic water views and master bedroom with wooden flooring.",
      },
    ]);

    // Property 9: Godavari Meadows (Gangapur Road, Nashik)
    const p9 = await Property.create({
      siteName: "Godavari Meadows",
      tagline: "Vineyard-Facing Premium Gated Villa & Apartment Community",
      description: `Nestled on the prestigious Gangapur Road in Nashik, Godavari Meadows offers a peaceful wine-country lifestyle surrounded by landscaped orchards and the Godavari river basin. Designed with Mediterranean architecture, it features independent row houses and low-density luxury flats.

🏦 Home Loan & Finance Information:
• RERA Registered: P51600047118
• Approved Banks: Bank of Maharashtra, State Bank of India (SBI), HDFC Bank, Central Bank of India.
• Home Loan Funding: Up to 90% loan approved for flats, 80% for row houses.
• Down Payment: Only 10% required on booking.
• Estimated Starting EMI: ₹27,500/month.
• PMAY Scheme: PMAY 2.0 subsidy eligible up to ₹2.67 Lakhs.
• Special Offer: Free customized kitchen cabinets and solar water heater installation on early bookings.`,
      address: "Gangapur-Savargaon Road, Near Sula Vineyards, Gangapur Road",
      city: "Nashik",
      district: "Nashik",
      state: "Maharashtra",
      pincode: "422013",
      latitude: 20.0063,
      longitude: 73.7423,
      totalUnits: 85,
      availableUnits: 27,
      possessionDate: "November 2027",
      startingPrice: 3800000,
      reraNumber: "P51600047118",
      bankPartners: ["Bank of Maharashtra", "State Bank of India (SBI)", "HDFC Bank", "Central Bank of India"],
      financeDetails: {
        loanAvailablePercent: 90,
        downPaymentPercent: 10,
        emiStartingFrom: "₹27,500/mo",
        pmayEligible: true,
        specialOffers: "PMAY subsidy up to ₹2.67L; Attractive 10% booking token; Free modular kitchen on booking",
      },
      amenities: [
        "Clubhouse with Vineyard Terrace View",
        "Swimming Pool with Kids Wading Basin",
        "Acupressure Walking Path & Yoga Lawn",
        "Pickleball & Badminton Court",
        "Individual Solar Water Heating",
        "24/7 Gated Security with CCTV",
      ],
      images: [
        "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1200&q=80",
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
      ],
      brochure: "https://example.com/godavari-meadows-brochure.pdf",
      status: "ACTIVE",
      createdBy: admin._id,
    });

    await PropertyConfiguration.create([
      {
        propertyId: p9._id,
        type: "2 BHK",
        area: "890 sq.ft",
        carpetArea: "670 sq.ft",
        price: 3800000,
        priceDisplay: "₹38,00,000",
        totalUnits: 45,
        availableUnits: 14,
        facing: "East",
        description: "Spacious country home with large balcony overlooking vineyard fields.",
      },
      {
        propertyId: p9._id,
        type: "3 BHK",
        area: "1280 sq.ft",
        carpetArea: "980 sq.ft",
        price: 5400000,
        priceDisplay: "₹54,00,000",
        totalUnits: 30,
        availableUnits: 9,
        facing: "North-East",
        description: "Open 3-side airy apartment with pooja room and separate dry balcony.",
      },
      {
        propertyId: p9._id,
        type: "4 BHK Luxury Row House",
        area: "2100 sq.ft",
        carpetArea: "1700 sq.ft",
        price: 8800000,
        priceDisplay: "₹88,00,000",
        totalUnits: 10,
        availableUnits: 4,
        facing: "East",
        description: "Independent duplex row house with private front garden and covered car porch.",
      },
    ]);

    // Property 10: Surabhi Panorama (Hadapsar, Pune)
    const p10 = await Property.create({
      siteName: "Surabhi Panorama",
      tagline: "Family-Centric Township Living Close to Magarpatta Cybercity",
      description: `Surabhi Panorama is a gated residential township conveniently situated in Hadapsar, right next to Magarpatta City and SP Infocity. Offering seamless connectivity to Pune Railway Station and Pune-Solapur Highway, it is the ideal home for IT professionals and growing families.

🏦 Home Loan & Finance Information:
• RERA Registered: P52100053309
• Approved Banks: State Bank of India (SBI), HDFC Bank, ICICI Bank, Canara Bank, Axis Bank.
• Home Loan Assistance: Up to 90% loan funding with zero processing charges from partner banks.
• Down Payment: 10% easy down payment.
• Estimated Starting EMI: ₹34,500/month.
• PMAY Subsidy: Approved under Pradhan Mantri Awas Yojana for interest subsidy benefits.
• Early Booking Offer: Free designer modular kitchen + Zero floor-rise charges on all floors!`,
      address: "Magarpatta City Bypass Road, Hadapsar",
      city: "Pune",
      district: "Pune",
      state: "Maharashtra",
      pincode: "411028",
      latitude: 18.5089,
      longitude: 73.926,
      totalUnits: 160,
      availableUnits: 45,
      possessionDate: "May 2027",
      startingPrice: 4800000,
      reraNumber: "P52100053309",
      bankPartners: ["State Bank of India (SBI)", "HDFC Bank", "ICICI Bank", "Canara Bank", "Axis Bank"],
      financeDetails: {
        loanAvailablePercent: 90,
        downPaymentPercent: 10,
        emiStartingFrom: "₹34,500/mo",
        pmayEligible: true,
        specialOffers: "Zero floor-rise charges; Free modular kitchen; 90% home loan funding with zero processing fees",
      },
      amenities: [
        "Clubhouse with Indoor Table Tennis & Billiards",
        "Large Swimming Pool with Sunken Deck",
        "Cricket Pitch with Automatic Bowling Machine",
        "Kids Adventure Play Zone & Sandpit",
        "Multi-Tier 24/7 Security with CCTV",
        "EV Charging Stations in Basement Parking",
        "Lush Central Podium Garden with Amphitheatre",
      ],
      images: [
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80",
      ],
      brochure: "https://example.com/surabhi-panorama-brochure.pdf",
      status: "ACTIVE",
      createdBy: admin._id,
    });

    await PropertyConfiguration.create([
      {
        propertyId: p10._id,
        type: "1.5 BHK",
        area: "740 sq.ft",
        carpetArea: "560 sq.ft",
        price: 4800000,
        priceDisplay: "₹48,00,000",
        totalUnits: 40,
        availableUnits: 15,
        facing: "East",
        description: "Clever layout with master bedroom plus dedicated kids room or work study.",
      },
      {
        propertyId: p10._id,
        type: "2 BHK",
        area: "960 sq.ft",
        carpetArea: "730 sq.ft",
        price: 6400000,
        priceDisplay: "₹64,00,000",
        totalUnits: 80,
        availableUnits: 20,
        facing: "North-East",
        description: "Spacious 2 BHK with two large balconies and dedicated covered car parking.",
      },
      {
        propertyId: p10._id,
        type: "3 BHK",
        area: "1340 sq.ft",
        carpetArea: "1025 sq.ft",
        price: 8800000,
        priceDisplay: "₹88,00,000",
        totalUnits: 40,
        availableUnits: 10,
        facing: "East-West",
        description: "Premium corner 3 BHK with extensive living dining hall and separate utility space.",
      },
    ]);

    // -------------------------------------------------------------
    // Sample Leads & Conversation History
    // -------------------------------------------------------------
    const lead1 = await Lead.create({
      propertyId: p1._id,
      name: "Rahul Patil",
      phone: "+91 98234 56789",
      email: "rahul.patil@example.com",
      gender: "Male",
      language: "mr",
      configuration: "2 BHK",
      budget: "₹40 - 45 Lakhs",
      purpose: "Self Use",
      preferredContactTime: "Evening 6 PM",
      message: "Looking for 2 BHK flat for family in Baramati. Need details about home loan from SBI and site visit on Sunday.",
      status: "SITE_VISIT",
      leadScore: 88,
      scoreReasons: [
        "+20 Specifically interested in 2 BHK flat",
        "+20 Budget matches listed ₹42L price",
        "+25 Requested site visit for Sunday 11:00 AM",
        "+15 Inquired about SBI home loan and down payment",
        "+8 High engagement on amenities and parking",
      ],
      leadTemperature: "HOT",
      aiCallStatus: "COMPLETED",
      assignedEmployee: employee._id,
      notes: [
        {
          note: "Customer completed AI voice session in Marathi. Confirmed 2 BHK interest and requested Sunday 11 AM site visit. Asked about 90% loan from SBI.",
          addedBy: employee._id,
          addedAt: new Date(Date.now() - 3600000 * 2),
        },
      ],
    });

    await Conversation.create({
      leadId: lead1._id,
      propertyId: p1._id,
      startedAt: new Date(Date.now() - 3600000 * 2),
      endedAt: new Date(Date.now() - 3600000 * 2 + 154000),
      duration: 154,
      status: "COMPLETED",
      endReason: "USER_ENDED",
      direction: "INBOUND",
      language: "mr",
      recordingConsent: true,
      summaryStatus: "DONE",
      customerContext: { name: "Rahul Patil", gender: "Male", language: "mr", configuration: "2 BHK", budget: "₹40 - 45 Lakhs", purpose: "Self Use" },
      messages: [
        {
          speaker: "AI",
          text: "नमस्कार राहुलजी! मी विस्तारा AI कडून बोलतेय. तुम्ही Green Valley Residency साठी enquiry केली होती. मी तुम्हाला कशी मदत करू शकते?",
          timestamp: new Date(Date.now() - 3600000 * 2),
        },
        {
          speaker: "USER",
          text: "हो, मला 2 BHK बद्दल माहिती पाहिजे आणि बँक लोन मिळेल का?",
          timestamp: new Date(Date.now() - 3600000 * 2 + 15000),
        },
        {
          speaker: "AI",
          text: "नक्कीच राहुल सर! आमच्याकडे 2 BHK फ्लॅट 950 sq.ft एरियामध्ये उपलब्ध आहे आणि त्याची किंमत ₹42 लाख आहे. या प्रोजेक्टला SBI, HDFC, आणि Bank of Maharashtra कडून 90 टक्क्यांपर्यंत होम लोन मंजूर आहे, फक्त 10% down payment आवश्यक आहे.",
          timestamp: new Date(Date.now() - 3600000 * 2 + 25000),
        },
        {
          speaker: "USER",
          text: "छान! Parking आहे का आणि मी रविवारी site visit करू शकतो का?",
          timestamp: new Date(Date.now() - 3600000 * 2 + 45000),
        },
        {
          speaker: "AI",
          text: "होय, प्रत्येक 2 BHK साठी dedicated covered car parking उपलब्ध आहे. आणि तुम्ही रविवारी नक्कीच व्हिजिट करू शकता! तुमचा सोयीचा वेळ सांगा, मी नोंदवून घेते.",
          timestamp: new Date(Date.now() - 3600000 * 2 + 55000),
        },
        {
          speaker: "USER",
          text: "मी रविवारी सकाळी 11 वाजता येतो.",
          timestamp: new Date(Date.now() - 3600000 * 2 + 80000),
        },
        {
          speaker: "AI",
          text: "मी तुमची रविवारची सकाळी 11 ची वेळ नोंदवून घेतली आहे. आमची टीम तुम्हाला लोकेशन आणि माहिती पाठवेल. धन्यवाद राहुल सर!",
          timestamp: new Date(Date.now() - 3600000 * 2 + 95000),
        },
      ],
      summary:
        "ग्राहक राहुल पाटील यांनी Green Valley Residency मधील 2 BHK फ्लॅटची सविस्तर माहिती घेतली. बजेट ₹42 लाख जुळत असून बँकेचे 90% लोन व 10% डाऊन पेमेंटची माहिती दिली. त्यांनी रविवारी सकाळी 11 वाजता साईट व्हिजिट निश्चित केली आहे.",
      interestedConfiguration: "2 BHK",
      budget: "₹40 - 45 Lakhs",
      purpose: "Self Use",
      buyingTimeline: "1-2 Months",
      siteVisitInterested: true,
      preferredVisitDate: "Sunday 11:00 AM",
      leadScore: 88,
      scoreReasons: [
        "+20 Specifically interested in 2 BHK flat",
        "+20 Budget matches listed ₹42L price",
        "+25 Requested site visit for Sunday 11:00 AM",
        "+15 Inquired about loan eligibility and down payment",
        "+8 High engagement on amenities and parking",
      ],
      leadTemperature: "HOT",
      nextAction: "Confirm the Sunday 11 AM site visit and send SBI pre-approval loan checklist on WhatsApp.",
    });

    console.log("✅ Database seeded with 10 detailed properties & finance information successfully!");
    return { success: true };
  } catch (err) {
    console.error("❌ Seed failed:", err);
    throw err;
  }
}

// Auto-run when executed directly
seedDatabase()
  .then(() => {
    console.log("Database seeded successfully.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });

