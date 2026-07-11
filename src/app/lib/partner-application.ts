import { z } from "zod";

export const partnerUploadFileSchema = z.object({
  data: z.string().min(1),
  name: z.string().min(1),
  type: z.string().min(1),
});

export const partnerApplicationPayloadSchema = z.object({
  application_type: z.literal("partner"),
  submitted_at: z.string().min(1),
  contact_full_name: z.string().min(1),
  contact_email: z.string().email(),
  contact_whatsapp: z.string().min(1),
  contact_whatsapp_country: z.string().min(1),
  contact_whatsapp_dial_code: z.string().min(1),
  organization_name: z.string().min(1),
  year_founded: z.string(),
  headquarters_location: z.string(),
  organization_email: z.string().email(),
  organization_telephone: z.string(),
  organization_telephone_country: z.string().min(1),
  organization_telephone_dial_code: z.string().min(1),
  industry_field: z.string().min(1),
  website_url: z.string(),
  linkedin_profile: z.string(),
  organization_logo: partnerUploadFileSchema.nullable(),
  business_category: z.string().min(1),
  benefits: z.string().min(1),
  benefit_values: z.string(),
  agreed_terms: z.boolean(),
  agreed_privacy: z.boolean(),
});

export type PartnerApplicationPayload = z.infer<typeof partnerApplicationPayloadSchema>;

export type PartnerUploadFile = z.infer<typeof partnerUploadFileSchema>;

export const PARTNER_CATEGORY_LABELS: Readonly<Record<string, string>> = {
  cultural: "Cultural & Experiential",
  hotels: "Hotels",
  lifestyle: "Lifestyle & Wellness",
  products: "Products",
  restaurants: "Restaurants",
  travel: "Travel & Aviation",
};

export const PARTNER_BENEFIT_LABELS: Readonly<Record<string, string>> = {
  "early-checkin": "Early Check-in",
  "late-checkout": "Late Check-out",
  "member-rate": "Member Rate",
  parking: "Free Parking",
  "pool-gym-spa": "Complimentary Access to Pool / Gym / Spa",
  "room-upgrade": "Complimentary Room Upgrade",
  wifi: "Complimentary Wi-Fi",
};
