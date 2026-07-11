"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import SuccessScreen from "./components/SuccessScreen";
import imgBg from "../imports/Step1Empty/3ba19981035998bbff5700dd524a45e648f87811.png";
import imgAvatar from "../imports/Step1Empty/e93a6adaa9bbe997efbf7cb6cfe0d45d375606ab.png";
import svgPaths from "../imports/Step1Empty/svg-2j8z08r69k";

/* ─── Types ───────────────────────────────────────────────── */
type FormData = {
  firstName: string; lastName: string; email: string;
  whatsappCountryCode: string; whatsapp: string; linkedin: string; resume: File | null; country: string;
};
type Step2Data = {
  participation: string[];
  strengthen: string[];
};
type FormErrors = Partial<Record<keyof FormData, string>>;
type Step2Errors = Partial<Record<keyof Step2Data, string>>;

type Step3Data = {
  professionalFocus: string;
  professionalTitle: string;
  organizationName: string;
  sectors: string;
  yearsExperience: string;
  building: string;
  websiteUrl: string;
};
type Step3Errors = Partial<Record<keyof Step3Data, string>>;

type Step4Data = {
  headshot: File | null;
  referralCode: string;
};
type Step4Errors = Partial<Record<keyof Step4Data, string>>;

type UploadedFilePayload = {
  name: string;
  type: string;
  size: number;
  data: string;
};

type ApplicationPayload = Record<string, string | UploadedFilePayload>;

type SubmitStatus = "idle" | "sending" | "error";

const imgBgSrc = typeof imgBg === "string" ? imgBg : imgBg.src;
const imgAvatarSrc = typeof imgAvatar === "string" ? imgAvatar : imgAvatar.src;
const MAX_RESUME_SIZE = 5 * 1024 * 1024;
const MAX_HEADSHOT_SIZE = 2 * 1024 * 1024;
const HEADSHOT_MAX_DIMENSION = 1200;
const HEADSHOT_JPEG_QUALITY = 0.82;

const readFileAsDataUrl = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => reject(reader.error || new Error("Unable to read file."));
  reader.readAsDataURL(file);
});

const loadImage = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => reject(new Error("Unable to optimize headshot image."));
  image.src = src;
});

const optimizeHeadshot = async (file: File): Promise<UploadedFilePayload> => {
  if (!file.type.startsWith("image/")) {
    return {
      name: file.name,
      type: file.type || "application/octet-stream",
      size: file.size,
      data: await readFileAsDataUrl(file),
    };
  }

  const dataUrl = await readFileAsDataUrl(file);
  const image = await loadImage(dataUrl);
  const scale = Math.min(1, HEADSHOT_MAX_DIMENSION / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const canvas = document.createElement("canvas");

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context) {
    return {
      name: file.name,
      type: file.type || "application/octet-stream",
      size: file.size,
      data: dataUrl,
    };
  }

  context.drawImage(image, 0, 0, width, height);

  const optimizedData = canvas.toDataURL("image/jpeg", HEADSHOT_JPEG_QUALITY);
  const optimizedSize = Math.round((optimizedData.length - optimizedData.indexOf(",") - 1) * 0.75);
  const optimizedName = file.name.replace(/\.[^.]+$/, "") + ".jpg";

  return {
    name: optimizedName,
    type: "image/jpeg",
    size: optimizedSize,
    data: optimizedData,
  };
};

const formatFile = async (file: File | null): Promise<string | UploadedFilePayload> => {
  if (!file) return "Not uploaded";

  return {
    name: file.name,
    type: file.type || "application/octet-stream",
    size: file.size,
    data: await readFileAsDataUrl(file),
  };
};

const formatHeadshot = async (file: File | null): Promise<string | UploadedFilePayload> => {
  if (!file) return "Not uploaded";
  return optimizeHeadshot(file);
};

const createApplicationPayload = async (
  form: FormData,
  step2: Step2Data,
  step3: Step3Data,
  step4: Step4Data,
): Promise<ApplicationPayload> => {
  const fullName = `${form.firstName} ${form.lastName}`.trim();
  const submittedAt = new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
  const [resume, headshot] = await Promise.all([
    formatFile(form.resume),
    formatHeadshot(step4.headshot),
  ]);

  return {
    submitted_at: submittedAt,
    full_name: fullName,
    first_name: form.firstName,
    last_name: form.lastName,
    email: form.email,
    whatsapp: `${form.whatsappCountryCode} ${form.whatsapp}`.trim(),
    linkedin: form.linkedin,
    resume,
    country: form.country,
    participation: step2.participation.join(", "),
    strengthen: step2.strengthen.join(", "),
    professional_focus: step3.professionalFocus,
    professional_title: step3.professionalTitle,
    organization_name: step3.organizationName,
    sectors: step3.sectors,
    years_experience: step3.yearsExperience,
    building: step3.building,
    website_url: step3.websiteUrl || "Not provided",
    headshot,
    referral_code: step4.referralCode || "Not provided",
  };
};

const submitApplicationToGoogleSheet = async (payload: ApplicationPayload) => {
  const requestBody = JSON.stringify(payload);
  const response = await fetch("/api/submit-application", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: requestBody,
  });

  const responseText = await response.text().catch(() => "");
  let result: { error?: string } = {};

  try {
    result = responseText ? JSON.parse(responseText) as { error?: string } : {};
  } catch {
    result = {
      error: responseText
        ? `Submission proxy returned an unreadable response (${response.status}).`
        : `Submission proxy returned an empty response (${response.status}).`,
    };
  }

  if (!response.ok) throw new Error(result.error || "Unable to submit application.");
};

type CountryOption = {
  name: string;
  flag: string;
  dialCode: string;
};

const COUNTRY_ISO_BY_NAME: Record<string, string> = {
  Indonesia: "id",
  Malaysia: "my",
  Singapore: "sg",
  Philippines: "ph",
  Thailand: "th",
  Vietnam: "vn",
  Brunei: "bn",
  Cambodia: "kh",
  Laos: "la",
  Myanmar: "mm",
  "Timor-Leste": "tl",
  Australia: "au",
  "New Zealand": "nz",
  "United States": "us",
  Canada: "ca",
  "United Kingdom": "gb",
  Ireland: "ie",
  Germany: "de",
  France: "fr",
  Netherlands: "nl",
  Belgium: "be",
  Switzerland: "ch",
  Austria: "at",
  Spain: "es",
  Portugal: "pt",
  Italy: "it",
  Sweden: "se",
  Norway: "no",
  Denmark: "dk",
  Finland: "fi",
  Poland: "pl",
  "Czech Republic": "cz",
  Greece: "gr",
  Turkey: "tr",
  "United Arab Emirates": "ae",
  "Saudi Arabia": "sa",
  Qatar: "qa",
  Kuwait: "kw",
  Bahrain: "bh",
  Oman: "om",
  India: "in",
  Pakistan: "pk",
  Bangladesh: "bd",
  "Sri Lanka": "lk",
  Nepal: "np",
  China: "cn",
  "Hong Kong": "hk",
  Taiwan: "tw",
  Japan: "jp",
  "South Korea": "kr",
  Mexico: "mx",
  Brazil: "br",
  Argentina: "ar",
  Chile: "cl",
  Colombia: "co",
  Peru: "pe",
  "South Africa": "za",
  Nigeria: "ng",
  Kenya: "ke",
  Egypt: "eg",
  Morocco: "ma",
  Jamaica: "jm",
  Barbados: "bb",
  "Trinidad and Tobago": "tt",
  Bahamas: "bs",
  Grenada: "gd",
  "Saint Lucia": "lc",
  "Saint Vincent and the Grenadines": "vc",
  "Antigua and Barbuda": "ag",
  Dominica: "dm",
  "Dominican Republic": "do",
  "Puerto Rico": "pr",
};

const COUNTRY_OPTIONS: CountryOption[] = [
  { name: "Indonesia", flag: "🇮🇩", dialCode: "+62" },
  { name: "Malaysia", flag: "🇲🇾", dialCode: "+60" },
  { name: "Singapore", flag: "🇸🇬", dialCode: "+65" },
  { name: "Philippines", flag: "🇵🇭", dialCode: "+63" },
  { name: "Thailand", flag: "🇹🇭", dialCode: "+66" },
  { name: "Vietnam", flag: "🇻🇳", dialCode: "+84" },
  { name: "Brunei", flag: "🇧🇳", dialCode: "+673" },
  { name: "Cambodia", flag: "🇰🇭", dialCode: "+855" },
  { name: "Laos", flag: "🇱🇦", dialCode: "+856" },
  { name: "Myanmar", flag: "🇲🇲", dialCode: "+95" },
  { name: "Timor-Leste", flag: "🇹🇱", dialCode: "+670" },
  { name: "Australia", flag: "🇦🇺", dialCode: "+61" },
  { name: "New Zealand", flag: "🇳🇿", dialCode: "+64" },
  { name: "United States", flag: "🇺🇸", dialCode: "+1" },
  { name: "Canada", flag: "🇨🇦", dialCode: "+1" },
  { name: "United Kingdom", flag: "🇬🇧", dialCode: "+44" },
  { name: "Ireland", flag: "🇮🇪", dialCode: "+353" },
  { name: "Germany", flag: "🇩🇪", dialCode: "+49" },
  { name: "France", flag: "🇫🇷", dialCode: "+33" },
  { name: "Netherlands", flag: "🇳🇱", dialCode: "+31" },
  { name: "Belgium", flag: "🇧🇪", dialCode: "+32" },
  { name: "Switzerland", flag: "🇨🇭", dialCode: "+41" },
  { name: "Austria", flag: "🇦🇹", dialCode: "+43" },
  { name: "Spain", flag: "🇪🇸", dialCode: "+34" },
  { name: "Portugal", flag: "🇵🇹", dialCode: "+351" },
  { name: "Italy", flag: "🇮🇹", dialCode: "+39" },
  { name: "Sweden", flag: "🇸🇪", dialCode: "+46" },
  { name: "Norway", flag: "🇳🇴", dialCode: "+47" },
  { name: "Denmark", flag: "🇩🇰", dialCode: "+45" },
  { name: "Finland", flag: "🇫🇮", dialCode: "+358" },
  { name: "Poland", flag: "🇵🇱", dialCode: "+48" },
  { name: "Czech Republic", flag: "🇨🇿", dialCode: "+420" },
  { name: "Greece", flag: "🇬🇷", dialCode: "+30" },
  { name: "Turkey", flag: "🇹🇷", dialCode: "+90" },
  { name: "United Arab Emirates", flag: "🇦🇪", dialCode: "+971" },
  { name: "Saudi Arabia", flag: "🇸🇦", dialCode: "+966" },
  { name: "Qatar", flag: "🇶🇦", dialCode: "+974" },
  { name: "Kuwait", flag: "🇰🇼", dialCode: "+965" },
  { name: "Bahrain", flag: "🇧🇭", dialCode: "+973" },
  { name: "Oman", flag: "🇴🇲", dialCode: "+968" },
  { name: "India", flag: "🇮🇳", dialCode: "+91" },
  { name: "Pakistan", flag: "🇵🇰", dialCode: "+92" },
  { name: "Bangladesh", flag: "🇧🇩", dialCode: "+880" },
  { name: "Sri Lanka", flag: "🇱🇰", dialCode: "+94" },
  { name: "Nepal", flag: "🇳🇵", dialCode: "+977" },
  { name: "China", flag: "🇨🇳", dialCode: "+86" },
  { name: "Hong Kong", flag: "🇭🇰", dialCode: "+852" },
  { name: "Taiwan", flag: "🇹🇼", dialCode: "+886" },
  { name: "Japan", flag: "🇯🇵", dialCode: "+81" },
  { name: "South Korea", flag: "🇰🇷", dialCode: "+82" },
  { name: "Mexico", flag: "🇲🇽", dialCode: "+52" },
  { name: "Brazil", flag: "🇧🇷", dialCode: "+55" },
  { name: "Argentina", flag: "🇦🇷", dialCode: "+54" },
  { name: "Chile", flag: "🇨🇱", dialCode: "+56" },
  { name: "Colombia", flag: "🇨🇴", dialCode: "+57" },
  { name: "Peru", flag: "🇵🇪", dialCode: "+51" },
  { name: "South Africa", flag: "🇿🇦", dialCode: "+27" },
  { name: "Nigeria", flag: "🇳🇬", dialCode: "+234" },
  { name: "Kenya", flag: "🇰🇪", dialCode: "+254" },
  { name: "Egypt", flag: "🇪🇬", dialCode: "+20" },
  { name: "Morocco", flag: "🇲🇦", dialCode: "+212" },
  { name: "Jamaica", flag: "🇯🇲", dialCode: "+1-876" },
  { name: "Barbados", flag: "🇧🇧", dialCode: "+1-246" },
  { name: "Trinidad and Tobago", flag: "🇹🇹", dialCode: "+1-868" },
  { name: "Bahamas", flag: "🇧🇸", dialCode: "+1-242" },
  { name: "Grenada", flag: "🇬🇩", dialCode: "+1-473" },
  { name: "Saint Lucia", flag: "🇱🇨", dialCode: "+1-758" },
  { name: "Saint Vincent and the Grenadines", flag: "🇻🇨", dialCode: "+1-784" },
  { name: "Antigua and Barbuda", flag: "🇦🇬", dialCode: "+1-268" },
  { name: "Dominica", flag: "🇩🇲", dialCode: "+1-767" },
  { name: "Dominican Republic", flag: "🇩🇴", dialCode: "+1-809" },
  { name: "Puerto Rico", flag: "🇵🇷", dialCode: "+1-787" },
  { name: "Other", flag: "🌐", dialCode: "+" },
];

const COUNTRIES = COUNTRY_OPTIONS.map((country) => country.name);

const getCountryFlagImage = (country: CountryOption) => {
  const iso = COUNTRY_ISO_BY_NAME[country.name];
  return iso ? `https://flagcdn.com/w40/${iso}.png` : "";
};

const getCountryByDialCode = (dialCode: string) =>
  COUNTRY_OPTIONS.find((country) => country.dialCode === dialCode) || COUNTRY_OPTIONS[0];

const PARTICIPATION_OPTIONS = [
  "Accelerator","Innovation Hackathons","Community",
  "Advisor or Ambassador Program","Industry Action Lab Events",
  "Fundraising","Mentor Program","Not at this time",
];

const PARTICIPATION_DESCRIPTIONS: Record<string, string> = {
  "Accelerator": "Rapidly scale operations",
  "Advisor or Ambassador Program": "Champion regional growth",
  "Community": "Collaborate and build",
  "Fundraising": "Secure strategic capital",
  "Industry Action Lab Events": "Solve sector challenges",
  "Innovation Hackathons": "Build breakthrough solutions",
  "Mentor Program": "Guide fellow innovators",
  "Not at this time": "Focus on building",
};

const STRENGTHEN_OPTIONS = [
  "Advocacy","Expertise","Funding",
  "Mentorship","Space/Resources","Other - Share your ideas",
];

const STRENGTHEN_DESCRIPTIONS: Record<string, string> = {
  "Advocacy": "Champion our mission",
  "Expertise": "Share intelligence",
  "Funding": "Provide strategic capital",
  "Mentorship": "Guide rising calibre",
  "Space/Resources": "Host regional hubs",
  "Other - Share your ideas": "Share your ideas",
};

const PROFESSIONAL_FOCUS_OPTIONS = [
  "Founder / Co-Founder – Building a scalable product",
  "CEO / Managing Director – Leading an established company",
  "C-Suite Executive – VP, COO, CFO, CTO, etc.",
  "Senior Manager / Director – Leading teams or divisions",
  "Investor / Fund Manager – Deploying capital",
  "Consultant / Advisor – Supporting businesses",
  "Government / Public Sector – Policy and governance",
  "Researcher / Academic – Knowledge creation",
  "Social Entrepreneur – Mission-driven ventures",
  "Other",
];

const SECTORS = [
  "Agroforestry & Regenerative Agriculture",
  "Aquaculture & Mariculture",
  "Blue Finance & Impact Investing",
  "Carbon Markets & Sequestration",
  "Circular Economy & Waste Management",
  "Climate Adaptation & Disaster Resilience",
  "Community Health & Wellness",
  "Connectivity & Telecommunications",
  "Cultural Heritage & Creative Industries",
  "Data Science, AI & Software",
  "Ecotourism & Regenerative Travel",
  "Education & Capacity Building",
  "Fintech & Blockchain",
  "Fisheries Management",
  "Food Security & Supply Chain",
  "Grid Resilience & Microgrids",
  "Hydroponics & Vertical Farming",
  "Marine Conservation & Biodiversity",
  "Marine Technology (BlueTech)",
  "Maritime Transport & Logistics",
  "Ocean Thermal Energy (OTEC)",
  "Public Policy & Governance",
  "Remote Work Infrastructure",
  "Renewable Energy",
  "Social Entrepreneurship",
  "Sustainable Construction",
  "Sustainable Hospitality",
  "Water Management & Desalination",
  "Other",
];

const YEARS_OF_EXPERIENCE = ["Under 5 Years", "6-9 Years", "10+ Years"];

/* ─── Exact Figma icon components ────────────────────────── */

/* Desktop: 48×48 rounded-[10px] icon boxes */
function UserFeaturedIcon({ active }: { active: boolean }) {
  return (
    <div className="relative rounded-[10px] shrink-0 size-[48px]">
      {active && <div aria-hidden className="absolute bg-white inset-0 pointer-events-none rounded-[10px]" />}
      <div className="overflow-clip relative rounded-[inherit] size-full">
        <div className="absolute left-[12px] overflow-clip size-[24px] top-[12px]">
          <div className="absolute inset-[12.5%_16.67%]">
            <div className="absolute inset-[-5.56%_-6.25%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
                <path d={svgPaths.p1f907700} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      {active && <>
        <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_0px_0px_1px_rgba(10,13,18,0.18),inset_0px_-2px_0px_0px_rgba(10,13,18,0.05)]" />
        <div aria-hidden className="absolute border border-[#e9eaeb] border-solid inset-0 pointer-events-none rounded-[10px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]" />
      </>}
    </div>
  );
}

function IdeaFeaturedIcon({ active }: { active: boolean }) {
  return (
    <div className="relative rounded-[10px] shrink-0 size-[48px]">
      {active && <div aria-hidden className="absolute bg-white inset-0 pointer-events-none rounded-[10px]" />}
      <div className="absolute left-[12px] overflow-clip size-[24px] top-[12px]">
        <div className="absolute inset-[8.33%_20.83%_20.83%_16.67%]">
          <div className="absolute inset-[-4.41%_-5%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.5 18.5">
              <path d={svgPaths.p17bac880} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-[8.33%_16.67%_62.5%_54.17%]">
          <div className="absolute inset-[-10.71%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 8.5 8.5">
              <path d={svgPaths.p31f23f00} stroke="black" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-[79.17%_43.75%_8.33%_39.58%]">
          <div className="absolute inset-[0_-18.75%_-25%_-18.75%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 5.50001 3.75001">
              <path d={svgPaths.p34e01180} stroke="black" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
      </div>
      {active && <>
        <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_0px_0px_1px_rgba(10,13,18,0.18),inset_0px_-2px_0px_0px_rgba(10,13,18,0.05)]" />
        <div aria-hidden className="absolute border border-[#e9eaeb] border-solid inset-0 pointer-events-none rounded-[10px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]" />
      </>}
    </div>
  );
}

function WorkFeaturedIcon({ active }: { active: boolean }) {
  return (
    <div className="relative rounded-[10px] shrink-0 size-[48px]">
      {active && <div aria-hidden className="absolute bg-white inset-0 pointer-events-none rounded-[10px]" />}
      <div className="absolute left-[12px] overflow-clip size-[24px] top-[12px]">
        <div className="absolute inset-[29.17%_8.33%_12.5%_8.33%]">
          <div className="absolute inset-[-5.36%_-3.75%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 21.5 15.5">
              <path d={svgPaths.pa245dc0} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-[12.5%_33.33%_70.83%_33.33%]">
          <div className="absolute inset-[-18.75%_-9.38%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 9.5 5.5">
              <path d={svgPaths.p24b93400} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute bottom-[41.67%] left-1/4 right-1/4 top-[45.83%]">
          <div className="absolute inset-[-25.01%_-6.25%_-25%_-6.25%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13.5004 4.5002">
              <path d={svgPaths.p1188dd00} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
      </div>
      {active && <>
        <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_0px_0px_1px_rgba(10,13,18,0.18),inset_0px_-2px_0px_0px_rgba(10,13,18,0.05)]" />
        <div aria-hidden className="absolute border border-[#e9eaeb] border-solid inset-0 pointer-events-none rounded-[10px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]" />
      </>}
    </div>
  );
}

function FileFeaturedIcon({ active }: { active: boolean }) {
  return (
    <div className="relative rounded-[10px] shrink-0 size-[48px]">
      {active && <div aria-hidden className="absolute bg-white inset-0 pointer-events-none rounded-[10px]" />}
      <div className="absolute left-[12px] overflow-clip size-[24px] top-[12px]">
        <div className="absolute inset-[22.98%_20.91%_64.52%_62.42%]">
          <div className="absolute inset-[-25.01%_-18.76%_-25%_-18.75%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 5.5002 4.50021">
              <path d={svgPaths.pa3dea00} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-[8.32%_16.59%_8.33%_8.33%]">
          <div className="absolute inset-[-3.75%_-4.16%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 19.5174 21.504">
              <path d={svgPaths.p2f3ba900} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-[8.4%_8.33%_49.94%_49.96%]">
          <div className="absolute inset-[-7.5%_-7.49%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 11.5096 11.5">
              <path d={svgPaths.p1782a300} stroke="black" strokeLinecap="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-[54.23%_54.25%_45.77%_29.09%]">
          <div className="absolute inset-[-0.75px_-18.75%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 5.49997 1.5">
              <path d="M0.75 0.75H4.74997" stroke="black" strokeLinecap="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-[70.9%_37.58%_29.1%_29.09%]">
          <div className="absolute inset-[-0.75px_-9.38%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 9.49997 1.5">
              <path d="M0.75 0.75H8.74997" stroke="black" strokeLinecap="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
      </div>
      {active && <>
        <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_0px_0px_1px_rgba(10,13,18,0.18),inset_0px_-2px_0px_0px_rgba(10,13,18,0.05)]" />
        <div aria-hidden className="absolute border border-[#e9eaeb] border-solid inset-0 pointer-events-none rounded-[10px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]" />
      </>}
    </div>
  );
}

/* Mobile: 40×40 rounded-full icon circles */
function MobileUserIcon({ active }: { active: boolean }) {
  return (
    <div className={`relative rounded-[20px] shrink-0 size-[40px] flex flex-col items-center justify-center ${active ? "bg-white" : ""}`}>
      {active && <div aria-hidden className="absolute border border-[#e9eaeb] border-solid inset-0 pointer-events-none rounded-[20px]" />}
      <div className="overflow-clip relative shrink-0 size-[20px]">
        <div className="absolute inset-[12.5%_16.67%]">
          <div className="absolute inset-[-6.67%_-7.5%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.0002 20">
              <path d={svgPaths.p1f907700} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileIdeaIcon({ active }: { active?: boolean }) {
  return (
    <div className={`relative rounded-[20px] shrink-0 size-[40px] flex flex-col items-center justify-center ${active ? "bg-white border border-[#e9eaeb]" : ""}`}>
      <div className="overflow-clip relative shrink-0 size-[20px]">
        <div className="absolute inset-[8.33%_20.83%_20.83%_16.67%]">
          <div className="absolute inset-[-4.41%_-5%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.5 18.5">
              <path d={svgPaths.p17bac880} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-[8.33%_16.67%_62.5%_54.17%]">
          <div className="absolute inset-[-10.71%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 8.5 8.5">
              <path d={svgPaths.p31f23f00} stroke="black" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-[79.17%_43.75%_8.33%_39.58%]">
          <div className="absolute inset-[0_-18.75%_-25%_-18.75%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 5.50001 3.75001">
              <path d={svgPaths.p34e01180} stroke="black" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileWorkIcon({ active }: { active?: boolean }) {
  return (
    <div className={`relative rounded-[20px] shrink-0 size-[40px] flex flex-col items-center justify-center ${active ? "bg-white border border-[#e9eaeb]" : ""}`}>
      <div className="overflow-clip relative shrink-0 size-[20px]">
        <div className="absolute inset-[29.17%_8.33%_12.5%_8.33%]">
          <div className="absolute inset-[-5.36%_-3.75%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 21.5 15.5">
              <path d={svgPaths.pa245dc0} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-[12.5%_33.33%_70.83%_33.33%]">
          <div className="absolute inset-[-18.75%_-9.38%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 9.5 5.5">
              <path d={svgPaths.p24b93400} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute bottom-[41.67%] left-1/4 right-1/4 top-[45.83%]">
          <div className="absolute inset-[-25.01%_-6.25%_-25%_-6.25%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13.5004 4.5002">
              <path d={svgPaths.p1188dd00} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileFileIcon({ active }: { active?: boolean }) {
  return (
    <div className={`relative rounded-[20px] shrink-0 size-[40px] flex flex-col items-center justify-center ${active ? "bg-white border border-[#e9eaeb]" : ""}`}>
      <div className="overflow-clip relative shrink-0 size-[20px]">
        <div className="absolute inset-[22.98%_20.91%_64.52%_62.42%]">
          <div className="absolute inset-[-25.01%_-18.76%_-25%_-18.75%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 5.5002 4.50021">
              <path d={svgPaths.pa3dea00} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-[8.32%_16.59%_8.33%_8.33%]">
          <div className="absolute inset-[-3.75%_-4.16%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 19.5174 21.504">
              <path d={svgPaths.p2f3ba900} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-[8.4%_8.33%_49.94%_49.96%]">
          <div className="absolute inset-[-7.5%_-7.49%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 11.5096 11.5">
              <path d={svgPaths.p1782a300} stroke="black" strokeLinecap="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-[54.23%_54.25%_45.77%_29.09%]">
          <div className="absolute inset-[-0.75px_-18.75%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 5.49997 1.5">
              <path d="M0.75 0.75H4.74997" stroke="black" strokeLinecap="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-[70.9%_37.58%_29.1%_29.09%]">
          <div className="absolute inset-[-0.75px_-9.38%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 9.49997 1.5">
              <path d="M0.75 0.75H8.74997" stroke="black" strokeLinecap="round" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Completed Step Icon (green circle + checkmark) ─────── */
function CompletedFeaturedIcon() {
  return (
    <div className="overflow-clip relative rounded-[10px] shrink-0 size-[48px]">
      <div className="-translate-x-1/2 -translate-y-1/2 absolute left-1/2 size-[24px] top-[calc(50%+0.5px)]">
        <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
          <path d="M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z" fill="#00804D" />
          <path d="M8 12.5L10.5 15L16 9" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  );
}

function MobileCompletedIcon() {
  return (
    <div className="relative rounded-[20px] shrink-0 size-[40px] flex items-center justify-center">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z" fill="#00804D" />
        <path d="M8 12.5L10.5 15L16 9" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/* ─── Vertical Stepper (Desktop) ─────────────────────────── */
function VerticalStepper({ active }: { active: number }) {
  const stepDefs = [
    { label: "About You", sub: "A few about yourself" },
    { label: "Ecosystem Fit & Intent", sub: "What brings you here" },
    { label: "Your Work", sub: "Share what you do" },
    { label: "Final Steps", sub: "A few about yourself" },
  ];

  const getIcon = (i: number) => {
    if (i < active) return <CompletedFeaturedIcon />;
    if (i === 0) return <UserFeaturedIcon active={active === 0} />;
    if (i === 1) return <IdeaFeaturedIcon active={active === 1} />;
    if (i === 2) return <WorkFeaturedIcon active={active === 2} />;
    return <FileFeaturedIcon active={active === 3} />;
  };

  return (
    <div className="flex flex-col items-start shrink-0">
      {stepDefs.map((s, i) => {
        const isActive = i === active;
        const isInactive = i > active;
        return (
          <div key={i} className={`flex gap-3 items-start ${isInactive ? "opacity-50" : ""}`} style={{ width: 300 }}>
            <div className="relative self-stretch shrink-0">
              <div className="flex flex-col items-center size-full">
                <div className="content-stretch flex flex-col gap-[4px] items-center pb-[4px] relative size-full">
                  {getIcon(i)}
                  {i < stepDefs.length - 1 && (
                    <div className="bg-[#d9d0bc] flex-[1_0_0] min-h-px relative rounded-[2px] w-[2px]" />
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-col pt-[4px] pb-[24px] flex-1 min-w-0">
              <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, fontWeight: 600, lineHeight: "20px", color: "black" }}>{s.label}</p>
              <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, lineHeight: "20px", color: "#535862" }}>{s.sub}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─── Horizontal Stepper (Mobile) ────────────────────────── */
function HorizontalStepper({ active }: { active: number }) {
  const steps = [
    { lines: ["About", "You"] },
    { lines: ["Ecosystem Fit & Intent"] },
    { lines: ["Your", "Work"] },
    { lines: ["Final", "Steps"] },
  ];

  const getMobileIcon = (i: number) => {
    if (i < active) return <MobileCompletedIcon />;
    if (i === active) {
      if (i === 0) return <MobileUserIcon active={true} />;
      if (i === 1) return <MobileIdeaIcon active={true} />;
      if (i === 2) return <MobileWorkIcon active={true} />;
      return <MobileFileIcon active={true} />;
    }
    if (i === 0) return <MobileUserIcon active={false} />;
    if (i === 1) return <MobileIdeaIcon active={false} />;
    if (i === 2) return <MobileWorkIcon active={false} />;
    return <MobileFileIcon active={false} />;
  };

  return (
    <div className="flex h-[90px] items-start py-[12px]" style={{ width: 350 }}>
      {steps.map((s, i) => {
        const isActive = i === active;
        const isInactive = i > active;
        return (
          <div key={i} className="flex items-center">
            <div className={`flex flex-col gap-[6px] h-[78px] items-center ${isInactive ? "opacity-50" : ""}`} style={{ width: 69.5 }}>
              {getMobileIcon(i)}
              <div className="text-center" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, fontWeight: isActive ? 600 : 400, lineHeight: "16px", color: "black" }}>
                {s.lines.map((l, j) => <p key={j} style={{ margin: 0 }}>{l}</p>)}
              </div>
            </div>
            {i < steps.length - 1 && (
              <div className="h-[40px] relative shrink-0 w-[24px]">
                <div className="absolute bg-[#d9d0bc] h-[2px] left-0 rounded-[2px] w-[24px]" style={{ top: "50%", transform: "translateY(-50%)" }} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── Member Card ─────────────────────────────────────────── */
function LightningBadge() {
  return (
    <div className="absolute bg-black content-stretch flex items-center justify-center left-[24px] px-[12px] py-[6px] rounded-[50px] top-[20px]">
      <div className="relative shrink-0 size-[24px]">
        <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
          <path d={svgPaths.p1c312e00} fill="#EEFF00" />
        </svg>
      </div>
    </div>
  );
}

function LocationBadge({ country }: { country: string }) {
  return (
    <div className="absolute bg-white content-stretch flex gap-[4px] items-center justify-center left-[15px] px-[12px] py-[4px] rounded-[50px] top-[20px]">
      <div className="relative shrink-0 size-[16px]">
        <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
          <path d={svgPaths.p31068500} stroke="#090909" strokeWidth="1.5" />
          <path d={svgPaths.p1d60ef00} stroke="#090909" strokeWidth="1.5" />
        </svg>
      </div>
      <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, fontWeight: 600, lineHeight: "28px", color: "#090909", whiteSpace: "nowrap" }}>
        {country || "Your Location"}
      </p>
    </div>
  );
}

function MemberCard({ formData, step3Data, headshot }: { formData: FormData; step3Data?: Step3Data; headshot?: File | null }) {
  const displayName = (formData.firstName || formData.lastName)
    ? `${formData.firstName} ${formData.lastName}`.trim()
    : "Next Innovators";

  const role = step3Data?.professionalTitle && step3Data?.organizationName
    ? `${step3Data.professionalTitle} at ${step3Data.organizationName}`
    : step3Data?.professionalTitle
    ? step3Data.professionalTitle
    : "Your Role";

  const experience = step3Data?.yearsExperience && step3Data?.sectors
    ? `${step3Data.yearsExperience === "Under 5 Years" ? "<5 Years" : step3Data.yearsExperience} in ${step3Data.sectors}`
    : step3Data?.yearsExperience
    ? step3Data.yearsExperience
    : "Your Experience";

  const organization = step3Data?.organizationName || "Your Organizations";
  const headshotUrl = headshot ? URL.createObjectURL(headshot) : null;

  return (
    <div className="bg-[#f6f8ed] min-w-[240px] relative rounded-[16px] shrink-0 w-[300px]">
      <div className="content-stretch flex flex-col items-start min-w-[inherit] overflow-clip relative rounded-[inherit] size-full">
        {/* Image */}
        <div className="h-[170px] overflow-clip relative shrink-0 w-full">
          <div aria-hidden className="absolute inset-0 pointer-events-none">
            {headshotUrl ? (
              <div className="absolute inset-0 overflow-hidden">
                <img alt="headshot" className="absolute inset-0 w-full h-full object-cover" src={headshotUrl} />
              </div>
            ) : (
              <>
                <div className="absolute inset-0 overflow-hidden">
          <img alt="" className="absolute h-[263.04%] left-0 max-w-none top-[-55.27%] w-full" src={imgBgSrc} />
                </div>
                <div className="absolute inset-0 overflow-hidden">
          <img alt="" className="absolute left-[-8.61%] max-w-none size-[117.18%] top-[-8.44%]" src={imgAvatarSrc} />
                </div>
              </>
            )}
          </div>
          <LightningBadge />
          <LocationBadge country={formData.country} />
        </div>
        {/* Text */}
        <div className="h-[248px] relative shrink-0 w-full">
          <div className="flex flex-col justify-center size-full">
            <div className="content-stretch flex flex-col items-start justify-between p-[16px] relative size-full">
              <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full">
                <div className="content-stretch flex flex-col gap-[2px] items-start relative shrink-0 w-full">
                  <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 18, fontWeight: 600, lineHeight: "30px", color: "#181d27" }}>{displayName}</p>
                  <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 16, lineHeight: "28px", color: "black" }}>{role}</p>
                </div>
                <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 16, lineHeight: "24px", color: "#535862" }}>{experience}</p>
              </div>
              <div className="bg-black relative rounded-[33px] shrink-0 w-full">
                <div className="content-stretch flex items-center justify-center px-[8px] py-[4px] relative size-full">
                  <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 15, lineHeight: "28px", color: "#EEFF00", textAlign: "center", flex: 1 }}>{organization}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div aria-hidden className="absolute border border-[#d6d6d6] border-solid inset-0 pointer-events-none rounded-[16px]" />
    </div>
  );
}

/* ─── Decorative helpers ──────────────────────────────────── */
function BackButton({ small }: { small?: boolean }) {
  const size = small ? 20 : 28;
  const vbSize = small ? 12.857 : 18;
  return (
    <Link className="flex items-center gap-4 cursor-pointer group" href="/">
      <div className="relative rounded-[43.75px] shrink-0 flex items-center justify-center" style={{ width: size, height: size, border: "0.438px solid white" }}>
        <svg width={vbSize * 0.8} height={vbSize * 0.8} viewBox={`0 0 ${vbSize} ${vbSize}`} fill="none">
          <path d={`M${vbSize * 0.23} ${vbSize / 2}H${vbSize * 0.79}`} stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
          <path d={svgPaths.p18147e40} stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"
            transform={`scale(${vbSize / 18})`} />
        </svg>
      </div>
      <p className="underline font-semibold text-white" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: small ? 14 : 16 }}>Back to Home</p>
    </Link>
  );
}

function Logo() {
  return (
    <div className="h-[37px] relative shrink-0 w-[165px]">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 165 37">
        <path d={svgPaths.p2f43780} fill="#EEFF00" />
        <path d={svgPaths.p369fb480} fill="white" />
      </svg>
    </div>
  );
}

function HeroUnderline() {
  return (
    <svg className="block w-full" fill="none" viewBox="0 0 224.092 7.00008" preserveAspectRatio="none">
      <path d={svgPaths.p670a4a0} stroke="#EAFF00" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}

function BackButton2({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="content-stretch flex h-[40px] items-center justify-center px-[14px] py-[12px] relative rounded-[50px] shrink-0 w-[96px] cursor-pointer hover:bg-[#f5f5f5] transition-colors">
      <div aria-hidden className="absolute border border-[#ddd] border-solid inset-0 pointer-events-none rounded-[50px]" />
      <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, fontWeight: 600, color: "black", whiteSpace: "nowrap" }}>Back</p>
    </button>
  );
}

function NextStepButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="bg-black content-stretch flex gap-[10px] h-[40px] items-center justify-center px-[14px] py-[12px] relative rounded-[50px] shrink-0 cursor-pointer hover:bg-[#1a1a1a] transition-colors">
      <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, fontWeight: 600, color: "white", whiteSpace: "nowrap" }}>Next Step</p>
      <div className="bg-[#EEFF00] relative rounded-[550px] shrink-0 size-[26px]">
        <div className="absolute left-[5px] size-[16px] top-[5px]">
          <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
            <path d="M12.333 8H3.33301" stroke="#0E240E" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            <path d={svgPaths.p638bf80} stroke="#0E240E" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
    </button>
  );
}

function YellowGlow() {
  return (
    <div className="absolute pointer-events-none" style={{ bottom: -521, left: "50%", transform: "translateX(-50%)", width: 1004, height: 470 }}>
      <div className="absolute" style={{ inset: "-58.17% -27.23%" }}>
        <svg className="block size-full" fill="none" viewBox="0 0 1550.8 1016.8">
          <g filter="url(#yglow)">
            <ellipse cx="775.4" cy="508.4" fill="#EEFF00" rx="502" ry="235" />
          </g>
          <defs>
            <filter colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" height="1016.8" id="yglow" width="1550.8" x="0" y="0">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend in="SourceGraphic" in2="BackgroundImageFix" mode="normal" result="shape" />
              <feGaussianBlur result="effect1" stdDeviation="136.7" />
            </filter>
          </defs>
        </svg>
      </div>
    </div>
  );
}

function CircleRings() {
  return (
    <div className="absolute pointer-events-none" style={{ height: 2053, left: "50%", top: 610, transform: "translateX(-50%)", width: 2052 }}>
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 2052 2053">
        <circle cx="1026" cy="1026.5" r="506.486" stroke="white" strokeOpacity="0.12" />
        <circle cx="1026.5" cy="1026.5" r="658" stroke="white" strokeOpacity="0.12" />
        <circle cx="1026" cy="1026.5" opacity="0.8" r="893" stroke="white" strokeOpacity="0.12" />
        <circle cx="1026.5" cy="1026.5" r="782" stroke="white" strokeOpacity="0.12" />
      </svg>
    </div>
  );
}

/* ─── Form Inputs ─────────────────────────────────────────── */
function LabelRow({ label, required }: { label: string; required?: boolean }) {
  return (
    <div className="flex gap-[2px] items-start">
      <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, fontWeight: 500, lineHeight: "20px", color: "black" }}>{label}</p>
      {required && <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, color: "#d95656" }}>*</p>}
    </div>
  );
}

function InputBox({ children, error }: { children: React.ReactNode; error?: string }) {
  return (
    <div className={`bg-white drop-shadow-[0px_1px_1px_rgba(10,13,18,0.05)] relative rounded-[8px] shrink-0 w-full ${error ? "ring-1 ring-[#d95656]" : ""}`}>
      <div aria-hidden className={`absolute border ${error ? "border-[#d95656]" : "border-[#d5d7da]"} border-solid inset-0 pointer-events-none rounded-[8px]`} />
      {children}
    </div>
  );
}

function DropdownChevron({ open }: { open: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={`shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
      <path d={svgPaths.p35769e00} stroke="#A4A7AE" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    </svg>
  );
}

function SelectedCheck() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
      <path d="M3 8L6.5 11.5L13 5" stroke="#181d27" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    </svg>
  );
}

function CountryFlag({ country, size = "md" }: { country: CountryOption; size?: "sm" | "md" }) {
  const flagImage = getCountryFlagImage(country);
  const classes = size === "sm" ? "h-[15px] w-[20px]" : "h-[18px] w-[24px]";

  if (flagImage) {
    return (
      <img
        alt={`${country.name} flag`}
        src={flagImage}
        className={`${classes} shrink-0 rounded-[3px] border border-[#d5d7da] object-cover`}
      />
    );
  }

  return (
    <span aria-hidden className={`${classes} flex shrink-0 items-center justify-center rounded-[3px] border border-[#d5d7da] bg-white text-[12px] leading-none`}>
      {country.flag}
    </span>
  );
}

function useOutsideClose<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, onClose]);

  return ref;
}

function filterCountries(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return COUNTRY_OPTIONS;

  return COUNTRY_OPTIONS.filter((country) => {
    const iso = COUNTRY_ISO_BY_NAME[country.name] || "";
    return [country.name, country.dialCode, country.flag, iso]
      .some((value) => value.toLowerCase().includes(normalized));
  });
}

function CountryOptionsPanel({
  query,
  setQuery,
  selectedName,
  onSelect,
  mode,
  mobileDirection = "down",
}: {
  query: string;
  setQuery: (value: string) => void;
  selectedName?: string;
  onSelect: (country: CountryOption) => void;
  mode: "country" | "phone";
  mobileDirection?: "up" | "down";
}) {
  const countries = filterCountries(query);
  const positionClass = mobileDirection === "up"
    ? "bottom-full mb-[8px] lg:bottom-auto lg:top-full lg:mb-0 lg:mt-[8px]"
    : "top-full mt-[8px]";

  return (
    <div className={`absolute left-0 right-0 z-[90] overflow-hidden rounded-[14px] border border-[#e4e0d7] bg-white shadow-[0px_18px_40px_rgba(18,24,32,0.16)] ${positionClass}`}>
      <div className="border-b border-[#ece7dd] px-[14px] py-[12px]">
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search countries..."
          className="w-full bg-transparent outline-none placeholder:text-[#8d8d8d]"
          style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 16, lineHeight: "24px", color: "#181d27" }}
        />
      </div>
      <div className="max-h-[260px] overflow-y-auto py-[6px]">
        {countries.length === 0 ? (
          <p className="px-[14px] py-[12px]" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, color: "#717680" }}>No countries found.</p>
        ) : countries.map((country) => {
          const selected = selectedName === country.name;
          const iso = COUNTRY_ISO_BY_NAME[country.name]?.toUpperCase() || country.flag;

          return (
            <button
              key={`${country.name}-${country.dialCode}`}
              type="button"
              onClick={() => onSelect(country)}
              className={`flex w-full items-center gap-[10px] px-[14px] py-[10px] text-left transition-colors hover:bg-[#f6f1e8] ${selected ? "bg-[#f3ede0]" : "bg-white"}`}
            >
              <CountryFlag country={country} size="sm" />
              <span className="w-[30px] shrink-0" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 13, fontWeight: 700, color: "#181d27", letterSpacing: "0.02em" }}>{iso}</span>
              <span className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 15, lineHeight: "22px", color: "#3f3f46" }}>
                {country.name}
              </span>
              <span className="shrink-0" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, lineHeight: "20px", color: "#535862" }}>{country.dialCode}</span>
              {mode === "country" && selected && <SelectedCheck />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SearchableOptionsPanel({
  query,
  setQuery,
  options,
  value,
  onSelect,
  placeholder,
  maxHeight = 260,
}: {
  query: string;
  setQuery: (value: string) => void;
  options: string[];
  value: string;
  onSelect: (value: string) => void;
  placeholder: string;
  maxHeight?: number;
}) {
  const filteredOptions = options.filter((option) => option.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="absolute left-0 right-0 top-full z-[80] mt-[8px] overflow-hidden rounded-[14px] border border-[#e4e0d7] bg-white shadow-[0px_18px_40px_rgba(18,24,32,0.14)]">
      <div className="border-b border-[#ece7dd] px-[14px] py-[12px]">
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent outline-none placeholder:text-[#8d8d8d]"
          style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 15, lineHeight: "22px", color: "#181d27" }}
        />
      </div>
      <div className="overflow-y-auto py-[6px]" style={{ maxHeight }}>
        {filteredOptions.length === 0 ? (
          <p className="px-[14px] py-[12px]" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, color: "#717680" }}>No options found.</p>
        ) : filteredOptions.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onSelect(option)}
            className={`flex w-full items-center justify-between gap-[12px] px-[14px] py-[11px] text-left transition-colors hover:bg-[#f6f1e8] ${value === option ? "bg-[#f3ede0]" : "bg-white"}`}
          >
            <span className="min-w-0 overflow-hidden text-ellipsis" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, lineHeight: "20px", color: "#181d27" }}>{option}</span>
            {value === option && <SelectedCheck />}
          </button>
        ))}
      </div>
    </div>
  );
}

function TextField({ label, required, placeholder, value, onChange, type = "text", error }: {
  label: string; required?: boolean; placeholder: string;
  value: string; onChange: (v: string) => void; type?: string; error?: string;
}) {
  return (
    <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full">
      <LabelRow label={label} required={required} />
      <InputBox error={error}>
        <div className="flex flex-row items-center size-full">
          <div className="content-stretch flex gap-[8px] items-center px-[12px] py-[8px] relative size-full">
            <input
              type={type}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className="flex-1 min-w-0 bg-transparent outline-none"
              style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 16, lineHeight: "24px", color: value ? "#181d27" : "#717680" }}
            />
          </div>
        </div>
      </InputBox>
      {error && <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, color: "#d95656" }}>{error}</p>}
    </div>
  );
}

function WhatsAppField({ countryCode, value, onCountryCodeChange, onChange, error }: {
  countryCode: string;
  value: string;
  onCountryCodeChange: (v: string) => void;
  onChange: (v: string) => void;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useOutsideClose<HTMLDivElement>(open, () => setOpen(false));
  const selectedCountry = getCountryByDialCode(countryCode);

  const selectCountry = (country: CountryOption) => {
    onCountryCodeChange(country.dialCode);
    setOpen(false);
    setQuery("");
  };

  return (
    <div className={`content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full ${open ? "z-[100]" : "z-0"}`} ref={ref}>
      <LabelRow label="Whatsapp Number" required />
      <div className={`bg-white content-stretch drop-shadow-[0px_1px_1px_rgba(10,13,18,0.05)] flex items-start relative rounded-[8px] shrink-0 w-full`}>
        <div aria-hidden className={`absolute border ${error ? "border-[#d95656]" : open ? "border-black" : "border-[#d5d7da]"} border-solid inset-0 pointer-events-none rounded-[8px]`} />
        <button
          type="button"
          aria-expanded={open}
          aria-label="Select WhatsApp country code"
          onClick={() => setOpen((current) => !current)}
          className="content-stretch flex min-w-[124px] gap-[8px] items-center justify-center px-[12px] py-[8px] relative rounded-bl-[8px] rounded-tl-[8px] shrink-0 text-left hover:bg-[#faf8f2] transition-colors"
        >
          <CountryFlag country={selectedCountry} size="sm" />
          <span style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 15, lineHeight: "24px", color: "black", whiteSpace: "nowrap" }}>
            {selectedCountry.dialCode}
          </span>
          <DropdownChevron open={open} />
        </button>
        {open && (
          <CountryOptionsPanel
            query={query}
            setQuery={setQuery}
            selectedName={selectedCountry.name}
            onSelect={selectCountry}
            mode="phone"
          />
        )}
        {/* Text input */}
        <div className="bg-white flex-[1_0_0] min-w-px relative rounded-br-[8px] rounded-tr-[8px] self-stretch">
          <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
            <div className="content-stretch flex gap-[8px] items-center px-[12px] py-[8px] relative size-full">
              <input
                type="tel"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="000 000 000"
                className="flex-1 min-w-0 bg-transparent outline-none"
                style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, lineHeight: "24px", color: value ? "#181d27" : "#717680" }}
              />
            </div>
          </div>
          <div aria-hidden className={`absolute border ${error ? "border-[#d95656]" : "border-[#d5d7da]"} border-solid inset-0 pointer-events-none rounded-br-[8px] rounded-tr-[8px]`} />
        </div>
      </div>
      {error && <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, color: "#d95656" }}>{error}</p>}
    </div>
  );
}

function LinkedInField({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: string }) {
  return (
    <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full">
      <LabelRow label="Linkedin Profile URL" required />
      <div className="bg-white content-stretch drop-shadow-[0px_1px_1px_rgba(10,13,18,0.05)] flex items-start relative rounded-[8px] shrink-0 w-full">
        <div aria-hidden className={`absolute border ${error ? "border-[#d95656]" : "border-[#d5d7da]"} border-solid inset-0 pointer-events-none rounded-[8px]`} />
        <div className="bg-[#efefef] content-stretch flex items-center px-[12px] py-[8px] relative rounded-bl-[8px] rounded-tl-[8px] shrink-0">
          <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 16, lineHeight: "24px", color: "#535862", whiteSpace: "nowrap" }}>https://linkedin.com/in/</p>
        </div>
        <div className="bg-white flex-[1_0_0] min-w-px relative rounded-br-[8px] rounded-tr-[8px] self-stretch">
          <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
            <div className="content-stretch flex gap-[8px] items-center px-[12px] py-[8px] relative size-full">
              <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="yourprofile"
                className="flex-1 min-w-0 bg-transparent outline-none"
                style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, lineHeight: "24px", color: value ? "#181d27" : "#717680" }}
              />
            </div>
          </div>
          <div aria-hidden className={`absolute border ${error ? "border-[#d95656]" : "border-[#d5d7da]"} border-solid inset-0 pointer-events-none rounded-br-[8px] rounded-tr-[8px]`} />
        </div>
      </div>
      {error && <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, color: "#d95656" }}>{error}</p>}
    </div>
  );
}

function ResumeField({ value, onChange, error }: { value: File | null; onChange: (f: File | null) => void; error?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full">
      <LabelRow label="Upload Your Resume" required />
      <button type="button" onClick={() => ref.current?.click()} className="w-full text-left">
        <InputBox error={error}>
          <div className="flex flex-row items-center size-full">
            <div className="content-stretch flex gap-[8px] items-center px-[12px] py-[8px] relative size-full">
              {/* Upload icon */}
              <div className="overflow-clip relative shrink-0 size-[20px]">
                <div className="absolute inset-[12.5%_8.33%]">
                  <div className="absolute inset-[-5.56%_-5%]">
                    <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.3333 16.6667">
                      <path d={svgPaths.p1e02b130} stroke="#535862" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                    </svg>
                  </div>
                </div>
              </div>
              <p className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 16, lineHeight: "24px", color: value ? "#181d27" : "#717680" }}>
                {value ? value.name : "(PDF, DOCX max 5MB)"}
              </p>
              {value && (
                <span onClick={(e) => { e.stopPropagation(); onChange(null); }} className="shrink-0 cursor-pointer">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M5 5L15 15M15 5L5 15" stroke="#D95656" strokeLinecap="round" strokeWidth="1.5" />
                  </svg>
                </span>
              )}
            </div>
          </div>
        </InputBox>
      </button>
      <input ref={ref} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => onChange(e.target.files?.[0] || null)} />
      {error && <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, color: "#d95656" }}>{error}</p>}
    </div>
  );
}

function CountryField({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useOutsideClose<HTMLDivElement>(open, () => setOpen(false));
  const selectedCountry = COUNTRY_OPTIONS.find((country) => country.name === value);

  const selectCountry = (country: CountryOption) => {
    onChange(country.name);
    setOpen(false);
    setQuery("");
  };

  return (
    <div className={`content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full ${open ? "z-[100]" : "z-0"}`} ref={ref}>
      <LabelRow label="Country or Island" required />
      <button type="button" onClick={() => setOpen((current) => !current)} className="w-full text-left" aria-expanded={open}>
        <div className="bg-white drop-shadow-[0px_1px_1px_rgba(10,13,18,0.05)] relative rounded-[8px] w-full">
          <div aria-hidden className={`absolute border ${error ? "border-[#d95656]" : open ? "border-black" : "border-[#d5d7da]"} border-solid inset-0 pointer-events-none rounded-[8px]`} />
          <div className="content-stretch flex gap-[10px] items-center px-[12px] py-[8px] relative w-full">
            {selectedCountry && <CountryFlag country={selectedCountry} size="sm" />}
            <p className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 16, lineHeight: "24px", color: value ? "#181d27" : "#717680" }}>
              {value || "Select your base"}
            </p>
            <DropdownChevron open={open} />
          </div>
        </div>
      </button>
      {open && (
        <CountryOptionsPanel
          query={query}
          setQuery={setQuery}
          selectedName={selectedCountry?.name}
          onSelect={selectCountry}
          mode="country"
          mobileDirection="up"
        />
      )}
      {error && <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, color: "#d95656" }}>{error}</p>}
    </div>
  );
}

/* ─── Single-select chip group (for years of experience) ─── */
function SingleChipGroup({ label, required, options, selected, onChange, error }: {
  label: string; required?: boolean; options: string[];
  selected: string; onChange: (v: string) => void; error?: string;
}) {
  return (
    <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full">
      <div className="flex gap-[2px] items-start">
        <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, fontWeight: 500, lineHeight: "20px", color: "black" }}>{label}</p>
        {required && <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, color: "#d95656" }}>*</p>}
      </div>
      <div className="content-start flex flex-wrap gap-[8px] items-start">
        {options.map((opt) => {
          const isSelected = selected === opt;
          return (
            <button key={opt} type="button" onClick={() => onChange(opt)}
              className={`content-stretch flex flex-col items-start overflow-clip px-[16px] py-[8px] relative rounded-[16px] shrink-0 cursor-pointer transition-colors ${isSelected ? "bg-black" : "bg-[#f3ede0] hover:bg-[#e8e0d0]"}`}>
              <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, fontWeight: isSelected ? 600 : 400, lineHeight: 1.29, color: isSelected ? "white" : "black", whiteSpace: "nowrap" }}>{opt}</p>
            </button>
          );
        })}
      </div>
      {error && <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, color: "#d95656" }}>{error}</p>}
    </div>
  );
}

/* ─── Custom dropdown (single select) ───────────────────────── */
function CustomSelect({ label, required, placeholder, options, value, onChange, error }: {
  label: string; required?: boolean; placeholder: string;
  options: string[]; value: string; onChange: (v: string) => void; error?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useOutsideClose<HTMLDivElement>(open, () => setOpen(false));

  const selectOption = (option: string) => {
    onChange(option);
    setOpen(false);
    setQuery("");
  };

  return (
    <div className={`content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full ${open ? "z-[80]" : "z-0"}`} ref={ref}>
      <div className="flex gap-[2px] items-start">
        <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, fontWeight: 500, lineHeight: "20px", color: "black" }}>{label}</p>
        {required && <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, color: "#d95656" }}>*</p>}
      </div>
      <button type="button" onClick={() => setOpen((current) => !current)} className="w-full text-left" aria-expanded={open}>
        <div className={`bg-white drop-shadow-[0px_1px_1px_rgba(10,13,18,0.05)] relative rounded-[8px] w-full`}>
          <div aria-hidden className={`absolute border ${error ? "border-[#d95656]" : open ? "border-black" : "border-[#d5d7da]"} border-solid inset-0 pointer-events-none rounded-[8px]`} />
          <div className="flex flex-row items-center">
            <div className="content-stretch flex gap-[8px] items-center px-[12px] py-[8px] relative w-full">
              <p className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 16, lineHeight: "24px", color: value ? "#181d27" : "#717680" }}>
                {value || placeholder}
              </p>
              <DropdownChevron open={open} />
            </div>
          </div>
        </div>
      </button>
      {open && (
        <SearchableOptionsPanel
          query={query}
          setQuery={setQuery}
          options={options}
          value={value}
          onSelect={selectOption}
          placeholder="Search options..."
          maxHeight={240}
        />
      )}
      {error && <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, color: "#d95656" }}>{error}</p>}
    </div>
  );
}

/* ─── Sector single-select dropdown ─────────────────────────── */
function SectorSelect({ value, onChange, error }: {
  value: string; onChange: (v: string) => void; error?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useOutsideClose<HTMLDivElement>(open, () => setOpen(false));

  const selectSector = (sector: string) => {
    onChange(sector);
    setOpen(false);
    setQuery("");
  };

  return (
    <div className={`flex flex-col gap-[6px] items-start w-full relative ${open ? "z-[80]" : "z-0"}`} ref={ref}>
      <div className="flex gap-[2px] items-start">
        <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, fontWeight: 500, lineHeight: "20px", color: "black" }}>What sectors do you work in?</p>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, color: "#d95656" }}>*</p>
      </div>
      <button type="button" onClick={() => setOpen((current) => !current)} className="w-full text-left" aria-expanded={open}>
        <div className="bg-white drop-shadow-[0px_1px_1px_rgba(10,13,18,0.05)] relative rounded-[8px] w-full">
          <div aria-hidden className={`absolute border ${error ? "border-[#d95656]" : open ? "border-black" : "border-[#d5d7da]"} border-solid inset-0 pointer-events-none rounded-[8px]`} />
          <div className="flex flex-row items-center">
            <div className="flex gap-[8px] items-center px-[12px] py-[8px] w-full">
              <p className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 16, lineHeight: "24px", color: value ? "#181d27" : "#717680" }}>
                {value || "Choose a sector"}
              </p>
              <DropdownChevron open={open} />
            </div>
          </div>
        </div>
      </button>
      {open && (
        <SearchableOptionsPanel
          query={query}
          setQuery={setQuery}
          options={SECTORS}
          value={value}
          onSelect={selectSector}
          placeholder="Search sectors..."
          maxHeight={260}
        />
      )}
      {error && <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, color: "#d95656" }}>{error}</p>}
    </div>
  );
}

/* ─── Textarea field ─────────────────────────────────────────── */
function TextareaField({ label, required, placeholder, hint, value, onChange, error }: {
  label: string; required?: boolean; placeholder: string; hint?: string;
  value: string; onChange: (v: string) => void; error?: string;
}) {
  return (
    <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full">
      <div className="flex gap-[2px] items-center">
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, lineHeight: "20px", color: "black" }}>{label}</p>
        {required && <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, color: "#d95656" }}>*</p>}
      </div>
      <div className={`bg-white relative rounded-[8px] w-full`}>
        <div aria-hidden className={`absolute border ${error ? "border-[#d95656]" : "border-[#d5d7da]"} border-solid inset-0 pointer-events-none rounded-[8px] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]`} />
        <div className="relative">
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={4}
            className="w-full bg-transparent outline-none resize-none px-[14px] py-[12px]"
            style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, lineHeight: "24px", color: value ? "#181d27" : "#717680" }}
          />
          {/* Resize handle decoration */}
          <div className="absolute bottom-[6px] right-[6px] size-[12px] pointer-events-none">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 12 12">
              <path d="M10 2L2 10" stroke="#D5D7DA" strokeLinecap="round" />
              <path d="M11 7L7 11" stroke="#D5D7DA" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>
      {hint && <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, lineHeight: "20px", color: "#535862" }}>{hint}</p>}
      {error && <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, color: "#d95656" }}>{error}</p>}
    </div>
  );
}

/* ─── Chip tag multi-select ───────────────────────────────── */
function ChipGroup({
  label, required, options, selected, onChange, error, descriptions,
}: {
  label: string; required?: boolean; options: string[];
  selected: string[]; onChange: (v: string[]) => void; error?: string;
  descriptions?: Record<string, string>;
}) {
  const toggle = (opt: string) => {
    onChange(selected.includes(opt) ? selected.filter((x) => x !== opt) : [...selected, opt]);
  };
  return (
    <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full">
      <div className="flex gap-[2px] items-start">
        <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, fontWeight: 500, lineHeight: "20px", color: "black" }}>{label}</p>
        {required && <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, color: "#d95656" }}>*</p>}
      </div>
      <div className="content-start flex flex-wrap gap-[12px] items-start relative shrink-0 w-full">
        {options.map((opt) => {
          const isSelected = selected.includes(opt);
          return (
            <div key={opt} className="group/chip relative shrink-0">
              <button
                type="button"
                onClick={() => toggle(opt)}
                className={`content-stretch flex flex-col items-start overflow-clip px-[16px] py-[8px] relative rounded-[16px] shrink-0 cursor-pointer transition-colors ${
                  isSelected ? "bg-black" : "bg-[#f3ede0] hover:bg-[#e8e0d0]"
                }`}
              >
                <p style={{
                  fontFamily: "'Public Sans', sans-serif",
                  fontSize: 14,
                  fontWeight: isSelected ? 600 : 400,
                  lineHeight: 1.29,
                  color: isSelected ? "white" : "black",
                  whiteSpace: "nowrap",
                }}>{opt}</p>
              </button>
              {descriptions?.[opt] && (
                <div className="pointer-events-none absolute left-1/2 top-full z-[120] mt-[8px] -translate-x-1/2 whitespace-nowrap rounded-[6px] bg-white px-[14px] py-[9px] opacity-0 shadow-[0px_10px_24px_rgba(18,24,32,0.16)] ring-1 ring-[#ede8dd] transition-all duration-150 group-hover/chip:translate-y-0 group-hover/chip:opacity-100 group-focus-within/chip:opacity-100">
                  <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 13, lineHeight: "18px", color: "#344054" }}>
                    {descriptions[opt]}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {error && <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, color: "#d95656" }}>{error}</p>}
    </div>
  );
}

/* ─── Main App ────────────────────────────────────────────── */
export default function App() {
  const [step, setStep] = useState(1);

  /* Step 1 state */
  const [form, setForm] = useState<FormData>({
    firstName: "", lastName: "", email: "",
    whatsappCountryCode: "+62", whatsapp: "", linkedin: "", resume: null, country: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});

  /* Step 2 state */
  const [step2, setStep2] = useState<Step2Data>({ participation: [], strengthen: [] });
  const [step2Errors, setStep2Errors] = useState<Step2Errors>({});

  /* Step 3 state */
  const [step3, setStep3] = useState<Step3Data>({
    professionalFocus: "", professionalTitle: "", organizationName: "",
    sectors: "", yearsExperience: "", building: "", websiteUrl: "",
  });
  const [step3Errors, setStep3Errors] = useState<Step3Errors>({});

  /* Step 4 state */
  const [step4, setStep4] = useState<Step4Data>({ headshot: null, referralCode: "" });
  const [step4Errors, setStep4Errors] = useState<Step4Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>("idle");
  const [submitError, setSubmitError] = useState("");

  const set = <K extends keyof FormData>(k: K) => (v: FormData[K]) =>
    setForm((p) => ({ ...p, [k]: v }));

  const setStep2Field = (k: keyof Step2Data) => (v: string[]) =>
    setStep2((p) => ({ ...p, [k]: v }));

  const setStep3Field = <K extends keyof Step3Data>(k: K) => (v: Step3Data[K]) =>
    setStep3((p) => ({ ...p, [k]: v }));

  /* Step 1 validation */
  const validateStep1 = () => {
    const e: FormErrors = {};
    if (!form.firstName.trim()) e.firstName = "First name is required";
    if (!form.lastName.trim()) e.lastName = "Last name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Invalid email";
    if (!form.whatsapp.trim()) e.whatsapp = "WhatsApp number is required";
    if (!form.linkedin.trim()) e.linkedin = "LinkedIn profile is required";
    if (!form.resume) e.resume = "Please upload your resume";
    else if (form.resume.size > MAX_RESUME_SIZE) e.resume = "Resume must be 5MB or smaller";
    if (!form.country) e.country = "Please select your country";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* Step 2 validation */
  const validateStep2 = () => {
    const e: Step2Errors = {};
    if (step2.participation.length === 0) e.participation = "Please select at least one option";
    if (step2.strengthen.length === 0) e.strengthen = "Please select at least one option";
    setStep2Errors(e);
    return Object.keys(e).length === 0;
  };

  /* Step 3 validation */
  const validateStep3 = () => {
    const e: Step3Errors = {};
    if (!step3.professionalFocus) e.professionalFocus = "Please select your professional focus";
    if (!step3.professionalTitle.trim()) e.professionalTitle = "Professional title is required";
    if (!step3.organizationName.trim()) e.organizationName = "Organization name is required";
    if (!step3.sectors) e.sectors = "Please select a sector";
    if (!step3.yearsExperience) e.yearsExperience = "Please select your years of experience";
    if (!step3.building.trim()) e.building = "Please describe what you are building";
    setStep3Errors(e);
    return Object.keys(e).length === 0;
  };

  /* Step 4 validation */
  const validateStep4 = () => {
    const e: Step4Errors = {};
    if (!step4.headshot) e.headshot = "Please upload your headshot";
    else if (step4.headshot.size > MAX_HEADSHOT_SIZE) e.headshot = "Headshot must be 2MB or smaller";
    setStep4Errors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext1 = () => { if (validateStep1()) setStep(2); };
  const handleBack2 = () => { setStep2Errors({}); setStep(1); };
  const handleNext2 = () => { if (validateStep2()) setStep(3); };
  const handleBack3 = () => { setStep3Errors({}); setStep(2); };
  const handleNext3 = () => { if (validateStep3()) setStep(4); };
  const handleBack4 = () => { setStep4Errors({}); setStep(3); };
  const handleSubmit = async () => {
    if (!validateStep4() || submitStatus === "sending") return;

    setSubmitStatus("sending");
    setSubmitError("");

    try {
      const payload = await createApplicationPayload(form, step2, step3, step4);
      await submitApplicationToGoogleSheet(payload);
      setSubmitted(true);
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : "Application could not be saved to Google Sheets. Please check your connection and try again.";
      setSubmitError(message);
      setSubmitStatus("error");
    }
  };

  /* ── Shared left hero panel ──────────────────────────────── */
  const LeftHero = () => (
    <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0 w-[300px] xl:w-[368px]">
      <BackButton />
      <div className="grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0 w-full">
        <p className="col-1 row-1 not-italic relative w-full" style={{ fontFamily: "'Instrument Serif', serif", fontSize: 64, lineHeight: 1.119, color: "white" }}>
          Request Your Invitation.
        </p>
        <div className="col-1 h-[5px] relative row-1" style={{ marginLeft: "1.36%", marginTop: 131.5, width: "60.32%" }}>
          <div className="absolute inset-[-20%_-0.49%_-20%_-0.45%]">
            <HeroUnderline />
          </div>
        </div>
      </div>
      <div style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 16, color: "#6d6d6d", lineHeight: 0 }}>
        <p style={{ lineHeight: "normal", marginBottom: 0 }}>We are built for calibre, not clout. The Shared Success Network is a curated, application-only ecosystem for proven founders and executives.</p>
        <p style={{ lineHeight: "normal", marginBottom: 0 }}>​</p>
        <p style={{ lineHeight: "normal" }}>Our admissions committee reviews every application individually to ensure absolute talent density and mutual value. We do not optimize for raw volume. Complete your brief professional profile below so we can understand what you are building and how you will strengthen the region.</p>
      </div>
      <Logo />
    </div>
  );

  /* ── Mobile header ───────────────────────────────────────── */
  const MobileHeader = () => (
    <div className="bg-[#060606] content-stretch flex flex-col gap-[24px] items-start overflow-clip pb-[44px] pt-[52px] px-[52px] max-[420px]:px-[32px] max-[360px]:px-[20px] relative shrink-0 w-full">
      <BackButton small />
      <div className="grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0 w-full max-w-[390px]">
        <p className="col-1 row-1 not-italic relative w-full" style={{ fontFamily: "'Instrument Serif', serif", fontSize: 64, lineHeight: 1.119, color: "white" }}>
          Request Your Invitation.
        </p>
        <div className="col-1 h-[5px] relative row-1" style={{ marginLeft: "1.36%", marginTop: 131.5, width: "60.32%" }}>
          <div className="absolute inset-[-20%_-0.49%_-20%_-0.45%]">
            <HeroUnderline />
          </div>
        </div>
      </div>
      <div className="max-w-[390px]" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 16, color: "#6d6d6d", lineHeight: 0 }}>
        <p style={{ lineHeight: "normal", marginBottom: 0 }}>We are built for calibre, not clout. The Shared Success Network is a curated, application-only ecosystem for proven founders and executives.</p>
        <p style={{ lineHeight: "normal", marginBottom: 0 }}>​</p>
        <p style={{ lineHeight: "normal" }}>Our admissions committee reviews every application individually to ensure absolute talent density and mutual value. We do not optimize for raw volume. Complete your brief professional profile below so we can understand what you are building and how you will strengthen the region.</p>
      </div>
      <Logo />
    </div>
  );

  /* ── Step 1 form fields ──────────────────────────────────── */
  const step1Fields = (gap: number) => (
    <div className={`flex flex-col items-start w-full min-w-0`} style={{ gap }}>
      {/* Two-column row: each wrapped in flex-1 min-w-0 so they share space equally */}
      <div className="flex gap-[24px] items-start w-full min-w-0">
        <div className="flex-1 min-w-0">
          <TextField label="First Name" required placeholder="Your first name" value={form.firstName} onChange={set("firstName")} error={errors.firstName} />
        </div>
        <div className="flex-1 min-w-0">
          <TextField label="Last Name" required placeholder="Your last name" value={form.lastName} onChange={set("lastName")} error={errors.lastName} />
        </div>
      </div>
      <TextField label="Email" required placeholder="you@email.com" value={form.email} onChange={set("email")} type="email" error={errors.email} />
      <WhatsAppField countryCode={form.whatsappCountryCode} value={form.whatsapp} onCountryCodeChange={set("whatsappCountryCode")} onChange={set("whatsapp")} error={errors.whatsapp} />
      <LinkedInField value={form.linkedin} onChange={set("linkedin")} error={errors.linkedin} />
      <ResumeField value={form.resume} onChange={set("resume")} error={errors.resume} />
      <CountryField value={form.country} onChange={set("country")} error={errors.country} />
    </div>
  );

  const step1MobileFields = (
    <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full">
      <TextField label="First Name" required placeholder="Your first name" value={form.firstName} onChange={set("firstName")} error={errors.firstName} />
      <TextField label="Last Name" required placeholder="Your last name" value={form.lastName} onChange={set("lastName")} error={errors.lastName} />
      <TextField label="Email" required placeholder="you@email.com" value={form.email} onChange={set("email")} type="email" error={errors.email} />
      <WhatsAppField countryCode={form.whatsappCountryCode} value={form.whatsapp} onCountryCodeChange={set("whatsappCountryCode")} onChange={set("whatsapp")} error={errors.whatsapp} />
      <LinkedInField value={form.linkedin} onChange={set("linkedin")} error={errors.linkedin} />
      <ResumeField value={form.resume} onChange={set("resume")} error={errors.resume} />
      <CountryField value={form.country} onChange={set("country")} error={errors.country} />
    </div>
  );

  /* ── Step 3 form fields ──────────────────────────────────── */
  const step3Fields = (
    <div className="flex flex-col gap-[24px] items-start w-full min-w-0">
      <CustomSelect
        label="What best describes your primary professional focus?"
        required
        placeholder="Founder / Co-Founder - Building a scalable product"
        options={PROFESSIONAL_FOCUS_OPTIONS}
        value={step3.professionalFocus}
        onChange={setStep3Field("professionalFocus")}
        error={step3Errors.professionalFocus}
      />
      {/* Title + Org row (desktop: side by side, each wrapped in flex-1 min-w-0) */}
      <div className="flex gap-[24px] items-start w-full min-w-0">
        <div className="flex-1 min-w-0">
          <TextField label="Professional Title" required placeholder="Your professional title"
            value={step3.professionalTitle} onChange={setStep3Field("professionalTitle")}
            error={step3Errors.professionalTitle} />
        </div>
        <div className="flex-1 min-w-0">
          <TextField label="Organization or Business Name" required placeholder="Your Company"
            value={step3.organizationName} onChange={setStep3Field("organizationName")}
            error={step3Errors.organizationName} />
        </div>
      </div>
      <SectorSelect value={step3.sectors} onChange={setStep3Field("sectors")} error={step3Errors.sectors} />
      <SingleChipGroup
        label="Years of experience in your current field" required
        options={YEARS_OF_EXPERIENCE} selected={step3.yearsExperience}
        onChange={setStep3Field("yearsExperience")} error={step3Errors.yearsExperience} />
      <TextareaField
        label="What are you currently building, launching, or growing?" required
        placeholder="What you're building and why it matters regionally"
        hint="Describe in 2–3 sentences"
        value={step3.building} onChange={setStep3Field("building")}
        error={step3Errors.building} />
      <TextField label="Organization or Business Website/Profile URL"
        placeholder="https://website.com"
        value={step3.websiteUrl} onChange={setStep3Field("websiteUrl")} />
    </div>
  );

  const step3MobileFields = (
    <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full">
      <CustomSelect
        label="What best describes your primary professional focus?"
        required
        placeholder="Founder / Co-Founder - Building a scalable product"
        options={PROFESSIONAL_FOCUS_OPTIONS}
        value={step3.professionalFocus}
        onChange={setStep3Field("professionalFocus")}
        error={step3Errors.professionalFocus}
      />
      <TextField label="Professional Title" required placeholder="Your professional title"
        value={step3.professionalTitle} onChange={setStep3Field("professionalTitle")}
        error={step3Errors.professionalTitle} />
      <TextField label="Organization or Business Name" required placeholder="Your Company"
        value={step3.organizationName} onChange={setStep3Field("organizationName")}
        error={step3Errors.organizationName} />
      <SectorSelect value={step3.sectors} onChange={setStep3Field("sectors")} error={step3Errors.sectors} />
      <SingleChipGroup
        label="Years of experience in your current field" required
        options={YEARS_OF_EXPERIENCE} selected={step3.yearsExperience}
        onChange={setStep3Field("yearsExperience")} error={step3Errors.yearsExperience} />
      <TextareaField
        label="What are you currently building, launching, or growing?" required
        placeholder="What you're building and why it matters regionally"
        hint="Describe in 2–3 sentences"
        value={step3.building} onChange={setStep3Field("building")}
        error={step3Errors.building} />
      <TextField label="Organization or Business Website/Profile URL"
        placeholder="https://website.com"
        value={step3.websiteUrl} onChange={setStep3Field("websiteUrl")} />
    </div>
  );

  /* ── Step 4 form fields ──────────────────────────────────── */
  const headshotRef = useRef<HTMLInputElement>(null);
  const step4Fields = (
    <div className="flex flex-col gap-[24px] items-start w-full min-w-0">
      {/* Headshot upload */}
      <div className="flex flex-col gap-[6px] items-start w-full">
        <div className="flex gap-[2px] items-start">
          <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, fontWeight: 500, lineHeight: "20px", color: "black" }}>Upload Your Headshot</p>
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, color: "#d95656" }}>*</p>
        </div>
        <button type="button" onClick={() => headshotRef.current?.click()} className="w-full text-left">
          <div className={`bg-white drop-shadow-[0px_1px_1px_rgba(10,13,18,0.05)] relative rounded-[8px] w-full`}>
            <div aria-hidden className={`absolute border ${step4Errors.headshot ? "border-[#d95656]" : "border-[#d5d7da]"} border-solid inset-0 pointer-events-none rounded-[8px]`} />
            <div className="flex flex-row items-center">
              <div className="flex gap-[8px] items-center px-[12px] py-[8px] w-full">
                {/* Upload cloud icon */}
                <div className="overflow-clip relative shrink-0 size-[20px]">
                  <div className="absolute inset-[12.5%_8.33%]">
                    <div className="absolute inset-[-5.56%_-5%]">
                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.3333 16.6667">
                        <path d={svgPaths.p1e02b130} stroke="#535862" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                      </svg>
                    </div>
                  </div>
                </div>
                <p className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 16, lineHeight: "24px", color: step4.headshot ? "#181d27" : "#717680" }}>
                  {step4.headshot ? step4.headshot.name : "JPG, PNG max 2 mb"}
                </p>
                {step4.headshot && (
                  <span onClick={(e) => { e.stopPropagation(); setStep4((p) => ({ ...p, headshot: null })); }} className="shrink-0 cursor-pointer">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M5 5L15 15M15 5L5 15" stroke="#D95656" strokeLinecap="round" strokeWidth="1.5" /></svg>
                  </span>
                )}
              </div>
            </div>
          </div>
        </button>
        <input ref={headshotRef} type="file" accept=".jpg,.jpeg,.png" className="hidden" onChange={(e) => setStep4((p) => ({ ...p, headshot: e.target.files?.[0] || null }))} />
        {step4Errors.headshot && <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, color: "#d95656" }}>{step4Errors.headshot}</p>}
      </div>

      {/* Referral code */}
      <div className="flex flex-col gap-[6px] items-start w-full">
        <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, fontWeight: 500, lineHeight: "20px", color: "black", whiteSpace: "nowrap" }}>
          Referral Code <span style={{ fontStyle: "italic", fontWeight: 400, color: "#777" }}>(If applicable)</span>
        </p>
        <div className="bg-white drop-shadow-[0px_1px_1px_rgba(10,13,18,0.05)] relative rounded-[8px] w-full">
          <div aria-hidden className="absolute border border-[#d5d7da] border-solid inset-0 pointer-events-none rounded-[8px]" />
          <div className="flex flex-row items-center">
            <div className="flex items-center px-[12px] py-[8px] w-full">
              <input
                type="text"
                value={step4.referralCode}
                onChange={(e) => setStep4((p) => ({ ...p, referralCode: e.target.value }))}
                placeholder="Referral code format: Country - M#####"
                className="flex-1 min-w-0 bg-transparent outline-none"
                style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 16, lineHeight: "24px", color: step4.referralCode ? "#181d27" : "#717680" }}
              />
            </div>
          </div>
        </div>
        <p style={{ fontFamily: "'Public Sans', sans-serif", fontStyle: "italic", fontSize: 14, lineHeight: "20px", color: "#777" }}>
          Connections referred by current members receive priority review.
        </p>
      </div>

      <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, lineHeight: "18px", color: "#777" }}>
        By submitting, you agree that your application details will be saved to our admissions Google Sheet. Uploaded file contents are not stored; only the file names, types, and sizes are included.
      </p>
    </div>
  );

  /* ── Submit button ───────────────────────────────────────── */
  const SubmitButton = ({ onClick }: { onClick: () => void }) => (
    <button type="button" onClick={onClick} disabled={submitStatus === "sending"} className="bg-black content-stretch flex gap-[10px] h-[40px] items-center justify-center px-[14px] py-[12px] relative rounded-[50px] shrink-0 cursor-pointer hover:bg-[#1a1a1a] transition-colors disabled:cursor-not-allowed disabled:opacity-60">
      <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14, fontWeight: 600, color: "white", whiteSpace: "nowrap" }}>{submitStatus === "sending" ? "Sending..." : "Submit Application"}</p>
      <div className="bg-[#EEFF00] relative rounded-[550px] shrink-0 size-[26px]">
        <div className="absolute left-[5px] size-[16px] top-[5px]">
          <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
            <path d="M12.333 8H3.33301" stroke="#0E240E" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            <path d={svgPaths.p638bf80} stroke="#0E240E" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
    </button>
  );

  /* ── Step 2 form fields ──────────────────────────────────── */
  const step2Fields = (
    <div className="flex flex-col gap-[24px] items-start w-full min-w-0">
      <ChipGroup
        label="How do you want to participate in our network?"
        required
        options={PARTICIPATION_OPTIONS}
        selected={step2.participation}
        onChange={setStep2Field("participation")}
        error={step2Errors.participation}
        descriptions={PARTICIPATION_DESCRIPTIONS}
      />
      <ChipGroup
        label="How will you strengthen our Caribbean success network?"
        required
        options={STRENGTHEN_OPTIONS}
        selected={step2.strengthen}
        onChange={setStep2Field("strengthen")}
        error={step2Errors.strengthen}
        descriptions={STRENGTHEN_DESCRIPTIONS}
      />
    </div>
  );

  /* ── Beige sidebar (desktop) ─────────────────────────────── */
  const DesktopSidebar = () => (
    <div className="h-full relative shrink-0 w-[308px] xl:w-[348px]">
      <div className="flex flex-col justify-center size-full">
        <div className="content-stretch flex flex-col items-start justify-between px-[24px] py-[40px] relative size-full">
          <VerticalStepper active={step - 1} />
          <MemberCard formData={form} step3Data={step3} headshot={step4.headshot} />
        </div>
      </div>
    </div>
  );

  if (submitted) {
    return <SuccessScreen />;
  }

  return (
    <div className="size-full bg-[#060606] overflow-y-auto overflow-x-hidden">

      <div className="hidden 2xl:flex min-h-screen flex-col justify-center px-[32px] lg:px-[64px] py-[120px] relative overflow-clip gap-[48px]">
        <CircleRings />
        <YellowGlow />

        <div className="omo-page-enter content-stretch flex gap-[24px] xl:gap-[48px] items-center relative shrink-0 w-full max-w-[1440px] mx-auto z-10">
          <LeftHero />

          {/* RIGHT BEIGE PANEL */}
          <div className="bg-[#f3ede0] content-stretch flex flex-[1_0_0] h-[852px] items-start min-w-px overflow-clip relative rounded-[16px]">
            <DesktopSidebar />

            {/* Form area */}
            <div className="flex-[1_0_0] h-full min-w-px relative">
              <div className="flex flex-row items-center size-full">
                <div className="content-stretch flex items-center p-[16px] relative size-full">
                  <div className="bg-white drop-shadow-[0px_4px_2px_rgba(0,0,0,0.05)] flex-[1_0_0] h-full min-w-px relative rounded-[16px] overflow-y-auto">
                    <div key={`desktop-step-${step}`} className="omo-step-enter flex flex-col justify-between p-[40px] min-h-full">

                      {/* ── Step 1 desktop form ── */}
                      {step === 1 && <>
                        <div className="flex flex-col gap-[40px] items-start w-full min-w-0">
                          <p style={{ fontFamily: "'Instrument Serif', serif", fontSize: 40, lineHeight: 1.119, color: "black" }}>About You</p>
                          {step1Fields(24)}
                        </div>
                        <div className="content-stretch flex gap-[16px] items-center justify-end relative shrink-0 w-full mt-10">
                          <NextStepButton onClick={handleNext1} />
                        </div>
                      </>}

                      {/* ── Step 2 desktop form ── */}
                      {step === 2 && <>
                        <div className="flex flex-col gap-[40px] items-start w-full min-w-0">
                          <p style={{ fontFamily: "'Instrument Serif', serif", fontSize: 40, lineHeight: 1.119, color: "black" }}>Ecosystem Fit &amp; Intent</p>
                          {step2Fields}
                        </div>
                        <div className="content-stretch flex gap-[16px] items-center justify-end relative shrink-0 w-full mt-10">
                          <BackButton2 onClick={handleBack2} />
                          <NextStepButton onClick={handleNext2} />
                        </div>
                      </>}

                      {/* ── Step 3 desktop form ── */}
                      {step === 3 && <>
                        <div className="flex flex-col gap-[40px] items-start w-full min-w-0">
                          <p style={{ fontFamily: "'Instrument Serif', serif", fontSize: 40, lineHeight: 1.119, color: "black" }}>Your Operational Reality</p>
                          {step3Fields}
                        </div>
                        <div className="content-stretch flex gap-[16px] items-center justify-end relative shrink-0 w-full mt-10">
                          <BackButton2 onClick={handleBack3} />
                          <NextStepButton onClick={handleNext3} />
                        </div>
                      </>}

                      {/* ── Step 4 desktop form ── */}
                      {step === 4 && <>
                        <div className="flex flex-col gap-[40px] items-start w-full min-w-0">
                          <p style={{ fontFamily: "'Instrument Serif', serif", fontSize: 40, lineHeight: 1.119, color: "black" }}>Final Steps</p>
                          {step4Fields}
                        </div>
                        <div className="content-stretch flex gap-[16px] items-center justify-end relative shrink-0 w-full mt-10">
                          {submitError && <p className="mr-auto" style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, color: "#d95656" }}>{submitError}</p>}
                          <BackButton2 onClick={handleBack4} />
                          <SubmitButton onClick={handleSubmit} />
                        </div>
                      </>}

                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="omo-page-enter flex flex-col 2xl:hidden min-h-screen mx-auto w-full max-w-[1280px]">
        <MobileHeader />

        {/* Beige form body */}
        <div className="bg-[#f3ede0] content-stretch flex flex-col gap-[24px] items-start overflow-visible pb-[32px] pt-[8px] px-[20px] max-[360px]:px-[16px] relative rounded-tl-[16px] rounded-tr-[16px] shrink-0 w-full">
          <HorizontalStepper active={step - 1} />

          {/* ── Step 1 mobile form ── */}
          {step === 1 && (
            <div key="mobile-step-1" className="omo-step-enter bg-white content-stretch flex flex-col gap-[24px] items-start overflow-visible px-[24px] py-[28px] relative rounded-[16px] shrink-0 w-full">
              <p style={{ fontFamily: "'Instrument Serif', serif", fontSize: 26, color: "black", lineHeight: "normal" }}>About You</p>
              {step1MobileFields}
              <div className="content-stretch flex gap-[16px] items-center justify-end relative shrink-0 w-full">
                <NextStepButton onClick={handleNext1} />
              </div>
            </div>
          )}

          {/* ── Step 2 mobile form ── */}
          {step === 2 && (
            <div key="mobile-step-2" className="omo-step-enter bg-white content-stretch flex flex-col gap-[24px] items-start overflow-visible px-[24px] py-[28px] relative rounded-[16px] shrink-0 w-full">
              <p style={{ fontFamily: "'Instrument Serif', serif", fontSize: 26, color: "black", lineHeight: "normal" }}>Ecosystem Fit &amp; Intent</p>
              {step2Fields}
              <div className="content-stretch flex gap-[16px] items-center justify-end relative shrink-0 w-full">
                <BackButton2 onClick={handleBack2} />
                <NextStepButton onClick={handleNext2} />
              </div>
            </div>
          )}

          {/* ── Step 3 mobile form ── */}
          {step === 3 && (
            <div key="mobile-step-3" className="omo-step-enter bg-white content-stretch flex flex-col gap-[24px] items-start overflow-visible px-[24px] py-[28px] relative rounded-[16px] shrink-0 w-full">
              <p style={{ fontFamily: "'Instrument Serif', serif", fontSize: 26, color: "black", lineHeight: "normal" }}>Your Operational Reality</p>
              {step3MobileFields}
              <div className="content-stretch flex gap-[16px] items-center justify-end relative shrink-0 w-full">
                <BackButton2 onClick={handleBack3} />
                <NextStepButton onClick={handleNext3} />
              </div>
            </div>
          )}

          {/* ── Step 4 mobile form ── */}
          {step === 4 && (
            <div key="mobile-step-4" className="omo-step-enter bg-white content-stretch flex flex-col gap-[24px] items-start overflow-visible px-[24px] py-[28px] relative rounded-[16px] shrink-0 w-full">
              <p style={{ fontFamily: "'Instrument Serif', serif", fontSize: 26, color: "black", lineHeight: "normal" }}>Final Steps</p>
              {step4Fields}
              {submitError && <p style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 12, color: "#d95656" }}>{submitError}</p>}
              <div className="content-stretch flex gap-[16px] items-center justify-end relative shrink-0 w-full">
                <BackButton2 onClick={handleBack4} />
                <SubmitButton onClick={handleSubmit} />
              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
