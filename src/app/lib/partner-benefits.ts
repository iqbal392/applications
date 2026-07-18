export const PARTNER_CATEGORIES = [
  { id: "hotels", label: "Hotels" },
  { id: "cultural", label: "Cultural & Experiential" },
  { id: "travel", label: "Travel & Aviation" },
  { id: "restaurants", label: "Restaurants" },
  { id: "products", label: "Products" },
  { id: "lifestyle", label: "Lifestyle & Wellness" },
] as const;

export type PartnerCategoryId = (typeof PARTNER_CATEGORIES)[number]["id"];

export type PartnerBenefitItem = {
  readonly hasInput: boolean;
  readonly hint?: string;
  readonly id: string;
  readonly label: string;
  readonly placeholder?: string;
};

const HOTEL_BENEFITS = [
  { id: "member-rate", label: "Member Rate", hasInput: true, placeholder: "Discount Rate e.g $200 or 20%", hint: "(Flat rate or percentage off) per night" },
  { id: "room-upgrade", label: "Complimentary room upgrade (if available)", hasInput: false },
  { id: "early-checkin", label: "Early check-in (subject to availability)", hasInput: false },
  { id: "late-checkout", label: "Late check-out (subject to availability)", hasInput: false },
  { id: "wifi", label: "Complimentary Wi-Fi", hasInput: false },
  { id: "parking", label: "Free parking", hasInput: false },
  { id: "pool-gym-spa", label: "Complimentary Access to pool / gym / spa", hasInput: false },
  { id: "hotel-airport-shuttle", label: "Complimentary shuttle to airport", hasInput: false },
  { id: "hotel-food-beverage", label: "10% off food & beverage", hasInput: false },
  { id: "hotel-work-pass", label: "20% off Work-from-Hotel day pass", hasInput: false },
  { id: "hotel-venue-site-fee", label: "$100XCD Venue/site-fee for non-commercial photo/content shoots", hasInput: false },
] as const satisfies readonly PartnerBenefitItem[];

const TRAVEL_BENEFITS = [
  { id: "travel-discount", label: "20% Discount on flights, transfers, or travel services", hasInput: false },
  { id: "travel-upgrade", label: "Complimentary upgrade (if available)", hasInput: false },
  { id: "travel-priority-boarding", label: "Priority boarding", hasInput: false },
  { id: "travel-flexible-booking", label: "Flexible booking or softer cancellation policies", hasInput: false },
  { id: "travel-lounge-access", label: "Complimentary lounge access", hasInput: false },
  { id: "travel-luggage-allowance", label: "Luggage allowance (1st bag free)", hasInput: false },
] as const satisfies readonly PartnerBenefitItem[];

const PRODUCT_BENEFITS = [
  { id: "products-discount", label: "Exclusive 20% Discount on Products / Services", hasInput: false },
  { id: "products-early-access", label: "Complimentary early access to samples, trials, or demos for ii Members", hasInput: false },
  { id: "products-expedited-delivery", label: "Expedited delivery (within 24 hours of purchase)", hasInput: false },
  { id: "products-member-lines", label: "Exclusive member-only product lines or bundles", hasInput: false },
] as const satisfies readonly PartnerBenefitItem[];

const CULTURAL_BENEFITS = [
  { id: "cultural-discount", label: "20% Discount on experiences", hasInput: false },
  { id: "cultural-admission", label: "Complimentary admission or participation (where applicable)", hasInput: false },
  { id: "cultural-other", label: "Other - please describe", hasInput: true, placeholder: "Describe your benefit offer" },
] as const satisfies readonly PartnerBenefitItem[];

const LIFESTYLE_BENEFITS = [
  { id: "lifestyle-discount", label: "20% Discount on services", hasInput: false },
  { id: "lifestyle-consultation", label: "Complimentary consultation / trial session", hasInput: false },
  { id: "lifestyle-upgrade", label: "Complimentary upgrade (if available)", hasInput: false },
] as const satisfies readonly PartnerBenefitItem[];

const RESTAURANT_BENEFITS = [
  { id: "restaurant-total-bill", label: "15% off total bill", hasInput: false },
  { id: "restaurant-welcome-drink", label: "Welcome drink / mocktail (one per member)", hasInput: false },
  { id: "restaurant-appetizer", label: "Complimentary appetizer/amuse bouche (per table)", hasInput: false },
  { id: "restaurant-dessert", label: "Complimentary dessert (per table)", hasInput: false },
  { id: "restaurant-private-room", label: "25% off Private room / venue fee", hasInput: false },
  { id: "restaurant-corkage", label: "Corkage fee waived (up to 2 bottles per party)", hasInput: false },
  { id: "restaurant-birthday", label: "Birthday perk (month of birthday) - complimentary dessert or $50XCD credit", hasInput: false },
  { id: "restaurant-wifi", label: "Complimentary Wi-Fi for dine-in members", hasInput: false },
] as const satisfies readonly PartnerBenefitItem[];

export const DEFAULT_PARTNER_BENEFIT_CATEGORY: PartnerCategoryId = "hotels";

export const PARTNER_BENEFIT_ITEMS_BY_CATEGORY = {
  cultural: CULTURAL_BENEFITS,
  hotels: HOTEL_BENEFITS,
  lifestyle: LIFESTYLE_BENEFITS,
  products: PRODUCT_BENEFITS,
  restaurants: RESTAURANT_BENEFITS,
  travel: TRAVEL_BENEFITS,
} satisfies Readonly<Record<PartnerCategoryId, readonly PartnerBenefitItem[]>>;

export const PARTNER_CATEGORY_LABELS: Readonly<Record<string, string>> = Object.fromEntries(
  PARTNER_CATEGORIES.map(({ id, label }) => [id, label]),
);

export const PARTNER_BENEFIT_LABELS: Readonly<Record<string, string>> = Object.fromEntries(
  [
    ...HOTEL_BENEFITS,
    ...TRAVEL_BENEFITS,
    ...PRODUCT_BENEFITS,
    ...CULTURAL_BENEFITS,
    ...LIFESTYLE_BENEFITS,
    ...RESTAURANT_BENEFITS,
  ].map(({ id, label }) => [id, label]),
);
