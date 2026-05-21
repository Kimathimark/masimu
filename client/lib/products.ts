export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductFAQ {
  q: string;
  a: string;
}

export interface ProductVariantOption {
  label: string;   // e.g. "Midnight Black", "256GB", "Case"
  value: string;   // slug/key
  hex?: string;    // for colors: "#1a1a1a"
  priceOffset?: number; // price difference from base
  inStock?: boolean;
}

export interface ProductVariantGroup {
  name: string;    // e.g. "Color", "Storage", "Accessories"
  type: "color" | "storage" | "accessory" | "other";
  options: ProductVariantOption[];
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  badge?: "SALE" | "NEW" | "PRE-ORDER" | "HOT";
  rating: number;
  reviews: number;
  preorder: boolean;
  category: string;
  subcategory?: string;
  inStock: boolean;
  description: string;
  brand: string;
  specs?: ProductSpec[];
  images?: string[];
  currency?: string;
  features?: string[];
  faqs?: ProductFAQ[];
  sku?: string;
  thingsToKnow?: string[];
  relatedProductIds?: string[];
  condition?: "new" | "ex-used";
  conditionGrade?: "A" | "B" | "C";
  conditionNotes?: string;
  variants?: ProductVariantGroup[];
  accessoryIds?: string[]; // IDs of accessory products to show on detail page
}

export const WHATSAPP_NUMBER = "254700000000";

export const categoryTree: Record<string, string[]> = {
  "Phones": ["All Phones", "Samsung", "iPhone", "Tecno", "Infinix", "Xiaomi", "Oppo", "Google Pixel"],
  "Tablets": ["All Tablets", "iPad", "Samsung Tab", "Android Tablets", "Kids Tablets"],
  "Laptops": ["All Laptops", "MacBook", "HP", "Dell", "Lenovo", "Asus"],
  "Audio": ["All Audio", "Earbuds", "Headphones", "Speakers", "Soundbars"],
  "Monitors": ["All Monitors", "Gaming Monitors", "Office Monitors", "4K Displays"],
  "Gaming": ["All Gaming", "Consoles", "Controllers", "Gaming Phones", "Headsets"],
  "Accessories": ["All Accessories", "Chargers", "Cases", "Power Banks", "Cables"],
  "Cameras": ["All Cameras", "DSLRs", "Action Cameras", "Drones", "Webcams"],
  "Wearables": ["All Wearables", "Smartwatches", "Fitness Bands", "Apple Watch", "Galaxy Watch"],
};

export const topCategories = Object.keys(categoryTree);

export const allProducts: Product[] = [
  // PHONES
  {
    id: "p1", name: "Samsung Galaxy S25 Ultra", price: 189999, originalPrice: 219999,
    image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&h=800&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&h=800&fit=crop&q=80",
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&h=800&fit=crop&q=80",
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=800&fit=crop&q=80",
    ],
    badge: "SALE", rating: 4.9, reviews: 1240, preorder: false, category: "Phones", subcategory: "Samsung", inStock: true, brand: "Samsung", sku: "SGS25U",
    description: "The ultimate Android flagship. 200MP camera, built-in S Pen, Snapdragon 8 Elite, and a massive 5000mAh battery.",
    variants: [
      { name: "Color", type: "color", options: [
        { label: "Titanium Black", value: "black", hex: "#1a1a1a", inStock: true },
        { label: "Titanium Gray", value: "gray", hex: "#6b7280", inStock: true },
        { label: "Titanium Whitesilver", value: "white", hex: "#e5e7eb", inStock: false },
      ]},
      { name: "Storage", type: "storage", options: [
        { label: "256GB", value: "256", inStock: true },
        { label: "512GB", value: "512", priceOffset: 10000, inStock: true },
        { label: "1TB", value: "1tb", priceOffset: 25000, inStock: true },
      ]},
    ],
    accessoryIds: ["ac1"],
    features: ["200MP quad-camera system with AI scene detection", "Built-in S Pen with 2.8ms latency", "Snapdragon 8 Elite — fastest mobile chip", "6.9\" Dynamic AMOLED 2X, 120Hz, 2600 nits peak", "5000mAh with 45W fast charge & 15W wireless"],
    specs: [
      { label: "Display", value: "6.9\" Dynamic AMOLED 2X, 3088×1440, 120Hz, 2600 nits" },
      { label: "Processor", value: "Qualcomm Snapdragon 8 Elite, 3nm" },
      { label: "RAM / Storage", value: "12GB / 256GB or 512GB or 1TB" },
      { label: "Main Camera", value: "200MP f/1.7 + 50MP ultrawide + 10MP 3x + 50MP 5x periscope" },
      { label: "Front Camera", value: "12MP f/2.2" },
      { label: "Battery", value: "5000mAh, 45W wired, 15W wireless, 4.5W reverse" },
      { label: "OS", value: "Android 15, One UI 7" },
      { label: "5G Bands", value: "n1/n3/n5/n7/n8/n20/n28/n38/n40/n41/n77/n78" },
      { label: "4G Bands", value: "B1/B2/B3/B4/B5/B7/B8/B12/B17/B20/B26/B28/B66" },
      { label: "Dimensions", value: "162.8 × 79.0 × 8.6mm, 218g" },
      { label: "Colors", value: "Titanium Black, Titanium Gray, Titanium Whitesilver" },
      { label: "SIM", value: "Dual Nano SIM + eSIM" },
    ],
    faqs: [
      { q: "Does it ship to my country?", a: "Yes, we ship worldwide with express and standard options." },
      { q: "Does it support Google Play?", a: "Yes, full Google Mobile Services and Play Store pre-installed." },
      { q: "What warranty is included?", a: "2-year manufacturer warranty on all units." },
    ],
    thingsToKnow: ["Global version with full Google Mobile Services", "S Pen included in the box", "Check 5G bands compatibility before ordering"],
  },
  {
    id: "p2", name: "iPhone 16 Pro Max", price: 219999, originalPrice: 249999,
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&h=800&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&h=800&fit=crop&q=80",
      "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=800&h=800&fit=crop&q=80",
      "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=800&h=800&fit=crop&q=80",
    ],
    badge: "HOT", rating: 4.9, reviews: 2100, preorder: false, category: "Phones", subcategory: "iPhone", inStock: true, brand: "Apple", sku: "IP16PM",
    description: "Apple's most powerful iPhone. A18 Pro chip, 48MP Fusion camera system, titanium design, and 4K 120fps ProRes video.",
    variants: [
      { name: "Color", type: "color", options: [
        { label: "Black Titanium", value: "black", hex: "#2d2d2d", inStock: true },
        { label: "White Titanium", value: "white", hex: "#f0ede8", inStock: true },
        { label: "Natural Titanium", value: "natural", hex: "#b8a99a", inStock: true },
        { label: "Desert Titanium", value: "desert", hex: "#c8a97a", inStock: false },
      ]},
      { name: "Storage", type: "storage", options: [
        { label: "256GB", value: "256", inStock: true },
        { label: "512GB", value: "512", priceOffset: 15000, inStock: true },
        { label: "1TB", value: "1tb", priceOffset: 30000, inStock: true },
      ]},
    ],
    accessoryIds: ["ac1"],
    features: ["A18 Pro chip — fastest iPhone chip ever", "48MP Fusion camera with 5x optical zoom", "4K 120fps ProRes video recording", "6.9\" Super Retina XDR OLED, ProMotion 120Hz", "Titanium frame — lighter and stronger than steel"],
    specs: [
      { label: "Display", value: "6.9\" Super Retina XDR OLED, 2868×1320, 120Hz ProMotion" },
      { label: "Processor", value: "Apple A18 Pro, 3nm" },
      { label: "RAM / Storage", value: "8GB / 256GB, 512GB, or 1TB" },
      { label: "Main Camera", value: "48MP Fusion f/1.78 + 48MP ultrawide + 12MP 5x periscope" },
      { label: "Front Camera", value: "12MP TrueDepth with autofocus" },
      { label: "Battery", value: "4685mAh, 27W MagSafe, 15W Qi2" },
      { label: "OS", value: "iOS 18" },
      { label: "5G Bands", value: "Sub-6GHz & mmWave (model dependent)" },
      { label: "Dimensions", value: "163.0 × 77.6 × 8.25mm, 227g" },
      { label: "Colors", value: "Black Titanium, White Titanium, Natural Titanium, Desert Titanium" },
      { label: "SIM", value: "Dual eSIM (nano SIM tray on some regions)" },
    ],
    faqs: [
      { q: "Does it come with a charger?", a: "Includes USB-C cable only. A 20W+ adapter is recommended." },
      { q: "Is it 5G compatible?", a: "Yes, supports Sub-6GHz 5G globally." },
      { q: "Does it support Google Play?", a: "No — iPhone uses the Apple App Store exclusively." },
    ],
    thingsToKnow: ["International model — works globally", "USB-C port (not Lightning)", "Supports Apple Intelligence AI features"],
  },
  {
    id: "p3", name: "Tecno Camon 40 Pro", price: 32999, originalPrice: 38999,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=800&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=800&fit=crop&q=80",
      "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&h=800&fit=crop&q=80",
    ],
    badge: "SALE", rating: 4.5, reviews: 567, preorder: false, category: "Phones", subcategory: "Tecno", inStock: true, brand: "Tecno", sku: "TC40P",
    description: "50MP AI triple camera, 5000mAh battery with 33W fast charge, and a stunning 6.78\" AMOLED display.",
    variants: [
      { name: "Color", type: "color", options: [
        { label: "Midnight Black", value: "black", hex: "#1a1a2e", inStock: true },
        { label: "Pearl White", value: "white", hex: "#f8f8f0", inStock: true },
        { label: "Lavender Purple", value: "purple", hex: "#9b7fc7", inStock: true },
      ]},
      { name: "Storage", type: "storage", options: [
        { label: "128GB", value: "128", inStock: true },
        { label: "256GB", value: "256", priceOffset: 4000, inStock: true },
      ]},
    ],
    features: ["50MP AI triple rear camera", "6.78\" curved AMOLED, 120Hz", "5000mAh + 33W fast charge", "MediaTek Helio G99 Ultimate", "Dual stereo speakers"],
    specs: [
      { label: "Display", value: "6.78\" AMOLED, 2400×1080, 120Hz" },
      { label: "Processor", value: "MediaTek Helio G99 Ultimate" },
      { label: "RAM / Storage", value: "8GB / 256GB (expandable)" },
      { label: "Main Camera", value: "50MP f/1.9 + 13MP ultrawide + 2MP depth" },
      { label: "Front Camera", value: "32MP f/2.0" },
      { label: "Battery", value: "5000mAh, 33W fast charge" },
      { label: "OS", value: "Android 14, HiOS 14" },
      { label: "4G Bands", value: "B1/B3/B5/B7/B8/B20/B28" },
      { label: "Dimensions", value: "165.5 × 75.8 × 7.9mm, 195g" },
      { label: "Colors", value: "Midnight Black, Pearl White, Lavender Purple" },
      { label: "SIM", value: "Dual Nano SIM + microSD" },
    ],
    faqs: [
      { q: "Does it support 5G?", a: "No, this model supports 4G LTE only." },
      { q: "Can I expand storage?", a: "Yes, via microSD card up to 1TB." },
    ],
    thingsToKnow: ["4G only — no 5G on this model", "Comes with charger in the box", "HiOS based on Android 14"],
  },
  {
    id: "p4", name: "Infinix Hot 50 Pro", price: 18999,
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&h=800&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&h=800&fit=crop&q=80",
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=800&fit=crop&q=80",
    ],
    badge: "NEW", rating: 4.3, reviews: 312, preorder: false, category: "Phones", subcategory: "Infinix", inStock: true, brand: "Infinix", sku: "IFX50P",
    description: "6.78\" AMOLED display, 108MP camera, and a 5000mAh battery — incredible value at this price.",
    features: ["108MP main camera", "6.78\" AMOLED 120Hz display", "5000mAh + 18W charge", "Side-mounted fingerprint sensor", "3.5mm headphone jack"],
    specs: [
      { label: "Display", value: "6.78\" AMOLED, 2460×1080, 120Hz" },
      { label: "Processor", value: "MediaTek Helio G100" },
      { label: "RAM / Storage", value: "8GB / 128GB (expandable)" },
      { label: "Main Camera", value: "108MP f/1.75 + 2MP depth" },
      { label: "Front Camera", value: "16MP" },
      { label: "Battery", value: "5000mAh, 18W fast charge" },
      { label: "OS", value: "Android 14, XOS 14" },
      { label: "4G Bands", value: "B1/B3/B5/B7/B8/B20/B28" },
      { label: "Dimensions", value: "164.3 × 75.6 × 8.1mm, 192g" },
      { label: "Colors", value: "Starfall Black, Horizon Gold, Misty Lilac" },
      { label: "SIM", value: "Dual Nano SIM + microSD" },
    ],
    faqs: [
      { q: "Does it have NFC?", a: "No, NFC is not available on this model." },
      { q: "Does it support 5G?", a: "No, 4G LTE only." },
    ],
    thingsToKnow: ["Budget flagship — great value", "MicroSD expandable storage", "Comes with 18W charger"],
  },
  {
    id: "p5", name: "Xiaomi 15 Pro 5G", price: 129999, originalPrice: 149999,
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&h=800&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&h=800&fit=crop&q=80",
      "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&h=800&fit=crop&q=80",
    ],
    badge: "SALE", rating: 4.7, reviews: 445, preorder: false, category: "Phones", subcategory: "Xiaomi", inStock: true, brand: "Xiaomi", sku: "XM15P",
    description: "Leica-tuned triple cameras, Snapdragon 8 Elite, 6000mAh battery with 90W HyperCharge.",
    features: ["Leica Summilux triple camera system", "Snapdragon 8 Elite processor", "6000mAh + 90W HyperCharge", "6.73\" LTPO AMOLED, 1-120Hz adaptive", "IP68 dust and water resistance"],
    specs: [
      { label: "Display", value: "6.73\" LTPO AMOLED, 3200×1440, 1-120Hz adaptive" },
      { label: "Processor", value: "Qualcomm Snapdragon 8 Elite, 3nm" },
      { label: "RAM / Storage", value: "12GB or 16GB / 256GB or 512GB" },
      { label: "Main Camera", value: "50MP Leica f/1.6 + 50MP ultrawide + 50MP 5x periscope" },
      { label: "Front Camera", value: "32MP f/2.0" },
      { label: "Battery", value: "6000mAh, 90W wired, 50W wireless" },
      { label: "OS", value: "Android 15, HyperOS 2" },
      { label: "5G Bands", value: "n1/n3/n5/n7/n8/n20/n28/n38/n40/n41/n77/n78/n79" },
      { label: "4G Bands", value: "B1/B2/B3/B4/B5/B7/B8/B12/B17/B20/B26/B28/B66" },
      { label: "Dimensions", value: "160.3 × 75.3 × 8.15mm, 213g" },
      { label: "Colors", value: "Black, White, Green" },
      { label: "SIM", value: "Dual Nano SIM" },
    ],
    faqs: [
      { q: "Does it come with Google Play?", a: "Yes, global version includes full Google Mobile Services." },
      { q: "Is it waterproof?", a: "Yes, IP68 rated — up to 2m for 30 minutes." },
    ],
    thingsToKnow: ["Global version with GMS", "Leica-certified camera system", "90W charger included in box"],
  },
  {
    id: "p6", name: "Google Pixel 9 Pro", price: 159999,
    image: "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=800&h=800&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=800&h=800&fit=crop&q=80",
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&h=800&fit=crop&q=80",
    ],
    badge: "NEW", rating: 4.8, reviews: 289, preorder: false, category: "Phones", subcategory: "Google Pixel", inStock: true, brand: "Google", sku: "GP9P",
    description: "Google's AI powerhouse. Tensor G4 chip, 50MP triple camera, 7 years of OS and security updates.",
    features: ["Google Tensor G4 chip with on-device AI", "50MP triple camera with Magic Eraser & Best Take", "7 years of Android OS + security updates", "6.3\" LTPO OLED, 1-120Hz, 3000 nits peak", "Temperature sensor + satellite SOS"],
    specs: [
      { label: "Display", value: "6.3\" LTPO OLED, 2856×1280, 1-120Hz, 3000 nits" },
      { label: "Processor", value: "Google Tensor G4" },
      { label: "RAM / Storage", value: "16GB / 128GB, 256GB, or 1TB" },
      { label: "Main Camera", value: "50MP f/1.68 + 48MP ultrawide + 48MP 5x periscope" },
      { label: "Front Camera", value: "10.5MP f/2.2" },
      { label: "Battery", value: "4700mAh, 27W wired, 21W wireless" },
      { label: "OS", value: "Android 15 (7 years guaranteed updates)" },
      { label: "5G Bands", value: "Sub-6GHz globally" },
      { label: "Dimensions", value: "152.8 × 72.0 × 8.5mm, 199g" },
      { label: "Colors", value: "Obsidian, Porcelain, Hazel, Rose Quartz" },
      { label: "SIM", value: "Dual eSIM or nano SIM + eSIM" },
    ],
    faqs: [
      { q: "How long will it receive updates?", a: "7 years of Android OS and security updates guaranteed." },
      { q: "Does it have a headphone jack?", a: "No, USB-C audio only." },
    ],
    thingsToKnow: ["Pure Android experience — no bloatware", "Best-in-class computational photography", "Satellite emergency SOS supported"],
  },
  {
    id: "p7", name: "Samsung Galaxy Z Fold 7", price: 299999,
    image: "https://images.unsplash.com/photo-1610945264803-c22b62d2a7b3?w=800&h=800&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1610945264803-c22b62d2a7b3?w=800&h=800&fit=crop&q=80",
      "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&h=800&fit=crop&q=80",
    ],
    badge: "PRE-ORDER", rating: 4.9, reviews: 89, preorder: true, category: "Phones", subcategory: "Samsung", inStock: false, brand: "Samsung", sku: "SGZ7",
    description: "The ultimate foldable. 7.6\" inner display, built-in S Pen, Snapdragon 8 Elite, and IPX8 water resistance.",
    features: ["7.6\" foldable Dynamic AMOLED inner display", "6.3\" cover display", "Built-in S Pen slot", "Snapdragon 8 Elite", "IPX8 water resistance"],
    specs: [
      { label: "Inner Display", value: "7.6\" Dynamic AMOLED 2X, 2176×1812, 120Hz" },
      { label: "Cover Display", value: "6.3\" Dynamic AMOLED 2X, 2376×968, 120Hz" },
      { label: "Processor", value: "Qualcomm Snapdragon 8 Elite" },
      { label: "RAM / Storage", value: "12GB / 256GB or 512GB or 1TB" },
      { label: "Main Camera", value: "200MP f/1.7 + 12MP ultrawide + 10MP 3x + 10MP 5x" },
      { label: "Battery", value: "4400mAh, 25W wired, 15W wireless" },
      { label: "OS", value: "Android 15, One UI 7" },
      { label: "Water Resistance", value: "IPX8 (1.5m for 30 min)" },
      { label: "Dimensions", value: "Folded: 68.1 × 154.9 × 12.1mm | Open: 132.6 × 154.9 × 5.6mm" },
      { label: "Colors", value: "Crafted Black, Silver Shadow, Navy" },
    ],
    faqs: [
      { q: "When will it ship?", a: "Pre-orders ship within 2–4 weeks of launch." },
      { q: "Is the S Pen included?", a: "Yes, S Pen is built-in and included." },
    ],
    thingsToKnow: ["Pre-order — ships on launch day", "S Pen included in the box", "IPX8 water resistant"],
  },
  {
    id: "p8", name: "iPhone 17 Series", price: 239999,
    image: "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=800&h=800&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=800&h=800&fit=crop&q=80",
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&h=800&fit=crop&q=80",
    ],
    badge: "PRE-ORDER", rating: 5.0, reviews: 45, preorder: true, category: "Phones", subcategory: "iPhone", inStock: false, brand: "Apple", sku: "IP17",
    description: "The thinnest iPhone ever. A19 chip, periscope camera on all models, and a redesigned aluminum frame.",
    features: ["A19 chip — next-gen performance", "Periscope telephoto on all Pro models", "Thinnest iPhone design ever", "Apple Intelligence 2.0 AI features", "USB 4 / Thunderbolt port"],
    specs: [
      { label: "Display", value: "6.3\" or 6.9\" Super Retina XDR OLED, ProMotion 120Hz" },
      { label: "Processor", value: "Apple A19 Pro, 3nm" },
      { label: "RAM / Storage", value: "8GB / 256GB, 512GB, 1TB" },
      { label: "Main Camera", value: "48MP Fusion + 48MP ultrawide + 12MP 5x periscope" },
      { label: "Battery", value: "Improved — exact capacity TBA" },
      { label: "OS", value: "iOS 19" },
      { label: "Port", value: "USB-C (USB 4 / Thunderbolt)" },
      { label: "Colors", value: "TBA at launch" },
    ],
    faqs: [
      { q: "When does it launch?", a: "Expected September 2026. Pre-order now to secure your unit." },
      { q: "Will it have a headphone jack?", a: "No, USB-C audio only." },
    ],
    thingsToKnow: ["Pre-order — ships on launch day", "Specs subject to change before launch", "10% pre-order discount applied"],
  },

  // TABLETS
  { id: "t1", name: "iPad Pro 13\" M4", price: 189999, originalPrice: 219999, image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.9, reviews: 678, preorder: false, category: "Tablets", subcategory: "iPad", inStock: true, description: "M4 chip, Ultra Retina XDR OLED, Apple Pencil Pro.", brand: "Apple" },
  { id: "t2", name: "Samsung Galaxy Tab S10 Ultra", price: 169999, image: "https://images.unsplash.com/photo-1561154464-82e9adf32764?w=500&h=500&fit=crop&q=80", badge: "NEW", rating: 4.8, reviews: 345, preorder: false, category: "Tablets", subcategory: "Samsung Tab", inStock: true, description: "14.6\" AMOLED, S Pen included, DeX mode.", brand: "Samsung" },
  { id: "t3", name: "Lenovo Tab P12 Pro", price: 89999, originalPrice: 109999, image: "https://images.unsplash.com/photo-1589739900243-4b52cd9b104e?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.6, reviews: 234, preorder: false, category: "Tablets", subcategory: "Android Tablets", inStock: true, description: "12.6\" AMOLED, Snapdragon 870, 10200mAh.", brand: "Lenovo" },

  // LAPTOPS
  { id: "l1", name: "MacBook Pro 16\" M4 Pro", price: 389999, originalPrice: 429999, image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.9, reviews: 892, preorder: false, category: "Laptops", subcategory: "MacBook", inStock: true, description: "M4 Pro chip, 24GB RAM, 22hr battery, Liquid Retina XDR.", brand: "Apple" },
  { id: "l2", name: "HP Spectre x360 14", price: 189999, originalPrice: 219999, image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.7, reviews: 456, preorder: false, category: "Laptops", subcategory: "HP", inStock: true, description: "Intel Core Ultra 7, 2-in-1, OLED touch display.", brand: "HP" },
  { id: "l3", name: "Dell XPS 15 OLED", price: 249999, image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500&h=500&fit=crop&q=80", badge: "NEW", rating: 4.8, reviews: 334, preorder: false, category: "Laptops", subcategory: "Dell", inStock: true, description: "Core i9, RTX 4070, 15.6\" 3.5K OLED, 86Wh battery.", brand: "Dell" },
  { id: "l4", name: "Lenovo ThinkPad X1 Carbon", price: 219999, originalPrice: 259999, image: "https://images.unsplash.com/photo-1588872657840-790ff3bde08c?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.8, reviews: 567, preorder: false, category: "Laptops", subcategory: "Lenovo", inStock: true, description: "Ultra-light 1.12kg, Core Ultra 7, 15hr battery.", brand: "Lenovo" },

  // AUDIO
  { id: "a1", name: "Sony WH-1000XM6", price: 44999, originalPrice: 54999, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.9, reviews: 1567, preorder: false, category: "Audio", subcategory: "Headphones", inStock: true, description: "Industry-best ANC, 40hr battery, LDAC Hi-Res.", brand: "Sony" },
  { id: "a2", name: "AirPods Pro 3", price: 34999, originalPrice: 39999, image: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=500&h=500&fit=crop&q=80", badge: "HOT", rating: 4.8, reviews: 2340, preorder: false, category: "Audio", subcategory: "Earbuds", inStock: true, description: "H2 chip, Adaptive ANC, 36hr total battery.", brand: "Apple" },
  { id: "a3", name: "JBL Charge 6", price: 18999, originalPrice: 22999, image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.7, reviews: 890, preorder: false, category: "Audio", subcategory: "Speakers", inStock: true, description: "360° sound, 24hr battery, IP67 waterproof.", brand: "JBL" },
  { id: "a4", name: "Samsung Galaxy Buds 3 Pro", price: 24999, image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&h=500&fit=crop&q=80", badge: "NEW", rating: 4.7, reviews: 445, preorder: false, category: "Audio", subcategory: "Earbuds", inStock: true, description: "Blade design, ANC, 360° audio, 30hr total.", brand: "Samsung" },

  // MONITORS
  { id: "m1", name: "LG UltraGear 27\" 4K 144Hz", price: 89999, originalPrice: 109999, image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.8, reviews: 567, preorder: false, category: "Monitors", subcategory: "Gaming Monitors", inStock: true, description: "4K IPS, 144Hz, G-Sync, HDR600, 1ms response.", brand: "LG" },
  { id: "m2", name: "Samsung Odyssey G9 49\"", price: 189999, image: "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=500&h=500&fit=crop&q=80", badge: "NEW", rating: 4.9, reviews: 234, preorder: false, category: "Monitors", subcategory: "Gaming Monitors", inStock: true, description: "49\" curved DQHD, 240Hz, 1ms, G-Sync Ultimate.", brand: "Samsung" },
  { id: "m3", name: "Dell UltraSharp 32\" 4K", price: 129999, originalPrice: 149999, image: "https://images.unsplash.com/photo-1616763355548-1b606f439f86?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.8, reviews: 389, preorder: false, category: "Monitors", subcategory: "Office Monitors", inStock: true, description: "4K IPS Black, 98% DCI-P3, USB-C 90W, KVM.", brand: "Dell" },

  // GAMING
  { id: "g1", name: "PlayStation 5 Pro", price: 89999, originalPrice: 99999, image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=500&h=500&fit=crop&q=80", badge: "HOT", rating: 4.9, reviews: 1890, preorder: false, category: "Gaming", subcategory: "Consoles", inStock: true, description: "8K gaming, 2TB SSD, DualSense Edge controller.", brand: "Sony" },
  { id: "g2", name: "Xbox Series X 2TB", price: 79999, image: "https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=500&h=500&fit=crop&q=80", badge: "NEW", rating: 4.8, reviews: 1234, preorder: false, category: "Gaming", subcategory: "Consoles", inStock: true, description: "4K 120fps, 2TB SSD, Game Pass Ultimate ready.", brand: "Microsoft" },
  { id: "g3", name: "ROG Ally X Gaming Handheld", price: 99999, originalPrice: 119999, image: "https://images.unsplash.com/photo-1535589611447-4f986cf80bae?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.7, reviews: 456, preorder: false, category: "Gaming", subcategory: "Consoles", inStock: true, description: "Ryzen Z1 Extreme, 7\" 120Hz, 24GB RAM.", brand: "ASUS" },

  // CAMERAS
  {
    id: "c1", name: "Sony A7R VI", price: 389999, originalPrice: 429999,
    image: "https://images.unsplash.com/photo-1606986628025-35d57e735ae0?w=500&h=500&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1606986628025-35d57e735ae0?w=500&h=500&fit=crop&q=80",
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&h=800&fit=crop&q=80",
      "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&h=800&fit=crop&q=80",
    ],
    badge: "PRE-ORDER", rating: 4.9, reviews: 123, preorder: true, category: "Cameras", subcategory: "DSLRs", inStock: false, brand: "Sony", sku: "ILCE-7RM6",
    description: "Sony's most advanced mirrorless camera. 61MP BSI full-frame sensor, 8K video recording, AI-powered autofocus, and 10fps continuous shooting.",
    features: [
      "61MP BSI full-frame Exmor R sensor",
      "8K 30fps & 4K 120fps video recording",
      "AI-powered real-time tracking autofocus",
      "10fps continuous shooting with AE/AF",
      "5-axis in-body image stabilization (8.5 stops)",
      "Dual CFexpress Type A / SD card slots",
    ],
    specs: [
      { label: "Sensor", value: "61MP BSI full-frame Exmor R CMOS" },
      { label: "Processor", value: "BIONZ XR + AI Processing Unit" },
      { label: "Autofocus", value: "759-point phase-detect, AI subject recognition" },
      { label: "Video", value: "8K 30fps, 4K 120fps, 10-bit 4:2:2 internal" },
      { label: "ISO Range", value: "100–32000 (expandable 50–102400)" },
      { label: "Stabilization", value: "5-axis IBIS, 8.5 stops compensation" },
      { label: "Burst Speed", value: "10fps mechanical / 15fps electronic" },
      { label: "Viewfinder", value: "9.44M-dot OLED EVF, 0.9x magnification" },
      { label: "LCD", value: "3.2\" 2.1M-dot fully articulating touchscreen" },
      { label: "Battery", value: "NP-FZ100, ~530 shots per charge" },
      { label: "Connectivity", value: "Wi-Fi 6, Bluetooth 5.3, USB-C (USB 3.2 Gen 2)" },
      { label: "Dimensions", value: "131.3 × 96.4 × 82.4mm, 737g (with battery)" },
    ],
    faqs: [
      { q: "When will it ship?", a: "Pre-orders ship within 2–4 weeks of the official launch date." },
      { q: "Does it work with existing Sony E-mount lenses?", a: "Yes, fully compatible with all Sony FE and E-mount lenses." },
      { q: "Is a lens included?", a: "Body only. Lenses are sold separately." },
      { q: "What memory cards does it support?", a: "Dual slots: CFexpress Type A and SD UHS-II." },
    ],
    thingsToKnow: [
      "Pre-order — ships on launch day",
      "Body only — no lens included",
      "Requires CFexpress Type A or UHS-II SD card for 8K recording",
      "10% pre-order discount applied at checkout",
    ],
  },
  { id: "c2", name: "DJI Mavic 4 Pro", price: 189999, originalPrice: 219999, image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.8, reviews: 345, preorder: false, category: "Cameras", subcategory: "Drones", inStock: true, description: "Hasselblad camera, 46min flight, 20km range.", brand: "DJI" },
  { id: "c3", name: "GoPro Hero 13 Black", price: 54999, originalPrice: 64999, image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.7, reviews: 678, preorder: false, category: "Cameras", subcategory: "Action Cameras", inStock: true, description: "5.3K60, HyperSmooth 7.0, 27m waterproof.", brand: "GoPro" },

  // WEARABLES
  { id: "w1", name: "Apple Watch Ultra 3", price: 129999, originalPrice: 149999, image: "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.9, reviews: 789, preorder: false, category: "Wearables", subcategory: "Apple Watch", inStock: true, description: "Titanium, 36hr battery, dual-frequency GPS.", brand: "Apple" },
  { id: "w2", name: "Samsung Galaxy Watch 8 Ultra", price: 89999, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop&q=80", badge: "NEW", rating: 4.8, reviews: 456, preorder: false, category: "Wearables", subcategory: "Galaxy Watch", inStock: true, description: "Titanium, health sensors, 4-day battery.", brand: "Samsung" },

  // ACCESSORIES
  { id: "ac1", name: "Anker 140W GaN Charger", price: 8999, originalPrice: 11999, image: "https://images.unsplash.com/photo-1591290621749-cd413eee3e10?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.7, reviews: 1234, preorder: false, category: "Accessories", subcategory: "Chargers", inStock: true, description: "3 ports, charges laptop + 2 phones simultaneously.", brand: "Anker" },

  // EX-USED
  { id: "eu1", name: "iPhone 13 Pro Max — Ex-Used", price: 89999, originalPrice: 149999, image: "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.7, reviews: 320, preorder: false, category: "Phones", subcategory: "iPhone", inStock: true, description: "Excellent condition. 256GB, Sierra Blue. Battery health 91%.", brand: "Apple", condition: "ex-used", conditionGrade: "A", conditionNotes: "Minor scuff on frame, screen perfect",
    variants: [{ name: "Storage", type: "storage", options: [{ label: "128GB", value: "128", inStock: true }, { label: "256GB", value: "256", priceOffset: 5000, inStock: true }]}]},
  { id: "eu2", name: "Samsung Galaxy S22 Ultra — Ex-Used", price: 69999, originalPrice: 129999, image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.5, reviews: 210, preorder: false, category: "Phones", subcategory: "Samsung", inStock: true, description: "Good condition. 256GB, Phantom Black. Battery health 85%.", brand: "Samsung", condition: "ex-used", conditionGrade: "B", conditionNotes: "Light scratches on back glass",
    variants: [{ name: "Color", type: "color", options: [{ label: "Phantom Black", value: "black", hex: "#1a1a1a", inStock: true }, { label: "Burgundy", value: "burgundy", hex: "#800020", inStock: false }]}]},
  { id: "eu3", name: "Google Pixel 7 Pro — Ex-Used", price: 49999, originalPrice: 89999, image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.4, reviews: 180, preorder: false, category: "Phones", subcategory: "Google Pixel", inStock: true, description: "Fair condition. 128GB, Obsidian. Fully functional.", brand: "Google", condition: "ex-used", conditionGrade: "C", conditionNotes: "Visible scratches on screen edges" },
  { id: "eu4", name: "iPhone 14 — Ex-Used", price: 79999, originalPrice: 119999, image: "https://images.unsplash.com/photo-1663499482523-1c0c1bae4ce1?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.6, reviews: 290, preorder: false, category: "Phones", subcategory: "iPhone", inStock: true, description: "Like new. 128GB, Midnight. Battery health 94%.", brand: "Apple", condition: "ex-used", conditionGrade: "A", conditionNotes: "No visible wear",
    variants: [{ name: "Color", type: "color", options: [{ label: "Midnight", value: "midnight", hex: "#1c1c1e", inStock: true }, { label: "Starlight", value: "starlight", hex: "#f5f0e8", inStock: true }, { label: "Blue", value: "blue", hex: "#4a90d9", inStock: false }]}]},
  { id: "eu5", name: "OnePlus 11 — Ex-Used", price: 44999, originalPrice: 79999, image: "https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.3, reviews: 145, preorder: false, category: "Phones", subcategory: "Oppo", inStock: true, description: "Good condition. 256GB, Titan Black. 100W charging.", brand: "OnePlus", condition: "ex-used", conditionGrade: "B", conditionNotes: "Small dent on corner" },

  // PRE-ORDERS
  { id: "po1", name: "Samsung Galaxy S25 FE", price: 79999, image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500&h=500&fit=crop&q=80", badge: "NEW", rating: 4.8, reviews: 0, preorder: true, category: "Phones", subcategory: "Samsung", inStock: false, description: "Fan Edition of the S25 series. Snapdragon 8 Elite, 50MP camera, 4500mAh.", brand: "Samsung",
    variants: [
      { name: "Color", type: "color", options: [{ label: "Graphite", value: "graphite", hex: "#4b5563", inStock: true }, { label: "Mint", value: "mint", hex: "#6ee7b7", inStock: true }, { label: "Lavender", value: "lavender", hex: "#c4b5fd", inStock: true }]},
      { name: "Storage", type: "storage", options: [{ label: "128GB", value: "128", inStock: true }, { label: "256GB", value: "256", priceOffset: 5000, inStock: true }]},
    ]},
  { id: "po2", name: "iPhone 17 Pro", price: 189999, image: "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=500&h=500&fit=crop&q=80", badge: "NEW", rating: 5.0, reviews: 0, preorder: true, category: "Phones", subcategory: "iPhone", inStock: false, description: "Next-gen A19 Pro chip, periscope camera, titanium design. Reserve yours now.", brand: "Apple",
    variants: [
      { name: "Color", type: "color", options: [{ label: "Space Black", value: "black", hex: "#1c1c1e", inStock: true }, { label: "Silver", value: "silver", hex: "#e8e8e8", inStock: true }, { label: "Gold", value: "gold", hex: "#d4a853", inStock: true }]},
      { name: "Storage", type: "storage", options: [{ label: "256GB", value: "256", inStock: true }, { label: "512GB", value: "512", priceOffset: 20000, inStock: true }, { label: "1TB", value: "1tb", priceOffset: 40000, inStock: true }]},
    ]},
  { id: "po3", name: "Google Pixel 10 Pro", price: 129999, image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&h=500&fit=crop&q=80", badge: "NEW", rating: 4.9, reviews: 0, preorder: true, category: "Phones", subcategory: "Google Pixel", inStock: false, description: "Tensor G5 chip, 7 years of updates, best-in-class AI photography.", brand: "Google",
    variants: [
      { name: "Color", type: "color", options: [{ label: "Obsidian", value: "obsidian", hex: "#1a1a1a", inStock: true }, { label: "Porcelain", value: "porcelain", hex: "#f0ede8", inStock: true }, { label: "Hazel", value: "hazel", hex: "#8b7355", inStock: true }]},
      { name: "Storage", type: "storage", options: [{ label: "128GB", value: "128", inStock: true }, { label: "256GB", value: "256", priceOffset: 10000, inStock: true }]},
    ]},
  { id: "po4", name: "Xiaomi 15 Ultra", price: 149999, image: "https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=500&h=500&fit=crop&q=80", badge: "NEW", rating: 4.8, reviews: 0, preorder: true, category: "Phones", subcategory: "Xiaomi", inStock: false, description: "Leica quad-camera, 90W wireless charging, Snapdragon 8 Elite.", brand: "Xiaomi",
    variants: [
      { name: "Color", type: "color", options: [{ label: "Black", value: "black", hex: "#111111", inStock: true }, { label: "White", value: "white", hex: "#f5f5f5", inStock: true }]},
      { name: "Storage", type: "storage", options: [{ label: "256GB", value: "256", inStock: true }, { label: "512GB", value: "512", priceOffset: 15000, inStock: true }]},
    ]},
  { id: "ac2", name: "Logitech MX Master 4", price: 14999, originalPrice: 17999, image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&h=500&fit=crop&q=80", badge: "SALE", rating: 4.8, reviews: 890, preorder: false, category: "Accessories", subcategory: "Accessories", inStock: true, description: "8K DPI, MagSpeed scroll, 70-day battery.", brand: "Logitech" },
];

// Deals — admin managed (placeholder)
export const deals = allProducts.filter((p) => p.originalPrice && p.badge === "SALE").slice(0, 8);

// Pre-orders
export const preorders = allProducts.filter((p) => p.preorder);

export const categories = ["All", ...Object.keys(categoryTree)];
export const PRODUCTS_PER_PAGE = 8;
