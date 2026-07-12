"use client";

import ky from "ky";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import svgPaths from "../imports/Step1Empty/svg-6gdn5eq5j1";
import { CountryCodeDropdown, DEFAULT_COUNTRY_CODE_OPTION, type CountryCodeOption } from "./components/CountryCodeDropdown";
import { Step2Form, type Step2Data } from "./components/Step2Form";
import { Step3Form, type Step3Data, type Step3InternalState } from "./components/Step3Form";
import { SuccessScreen } from "./components/SuccessScreen";
import { MobileHorizontalStepper } from "./components/MobileHorizontalStepper";
import { fileToUpload } from "./lib/file-to-upload";
import { PARTNER_BENEFIT_LABELS, PARTNER_CATEGORY_LABELS, type PartnerApplicationPayload } from "./lib/partner-application";

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isDesktop;
}

type Step1FormData = {
  fullName: string;
  email: string;
  whatsapp: string;
};

type Step1Data = Step1FormData & {
  whatsappCountry: CountryCodeOption;
};

type ApiResult = {
  readonly error?: string;
  readonly ok: boolean;
};

function formatPhone(country: CountryCodeOption | undefined, phone: string | undefined) {
  const value = phone?.trim() ?? "";
  if (value === "") return "";
  return `${country?.dialCode ?? ""} ${value}`.trim();
}

function formatBenefits(benefits: readonly string[]) {
  return benefits.map((id) => PARTNER_BENEFIT_LABELS[id] ?? id).join(", ");
}

function formatBenefitValues(values: Readonly<Record<string, string>>) {
  return Object.entries(values)
    .filter(([, value]) => value.trim().length > 0)
    .map(([id, value]) => `${PARTNER_BENEFIT_LABELS[id] ?? id}: ${value.trim()}`)
    .join("; ");
}

function LogoSvg() {
  return (
    <div className="h-[37px] relative shrink-0 w-[165px]">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 165 37">
        <path d={svgPaths.p2f43780} fill="#EEFF00" />
        <path d={svgPaths.p369fb480} fill="white" />
      </svg>
    </div>
  );
}

function UserIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="size-full">
      <path d="M20 21C20 19.6044 20 18.9067 19.8278 18.3389C19.44 17.0605 18.4395 16.06 17.1611 15.6722C16.5933 15.5 15.8956 15.5 14.5 15.5H9.5C8.10444 15.5 7.40665 15.5 6.83886 15.6722C5.56045 16.06 4.56004 17.0605 4.17224 18.3389C4 18.9067 4 19.6044 4 21M16.5 7.5C16.5 9.98528 14.4853 12 12 12C9.51472 12 7.5 9.98528 7.5 7.5C7.5 5.01472 9.51472 3 12 3C14.4853 3 16.5 5.01472 16.5 7.5Z" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IdeaIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="size-full">
      <path d="M19 9.62069C19 12.1999 17.7302 14.1852 15.7983 15.4917C15.3483 15.796 15.1233 15.9482 15.0122 16.1212C14.9012 16.2942 14.8633 16.5214 14.7876 16.9757L14.7287 17.3288C14.5957 18.127 14.5292 18.526 14.2494 18.763C13.9697 19 13.5651 19 12.7559 19H10.1444C9.33528 19 8.93069 19 8.65095 18.763C8.3712 18.526 8.30469 18.127 8.17166 17.3288L8.11281 16.9757C8.03734 16.5229 7.99961 16.2965 7.88968 16.1243C7.77976 15.9521 7.55428 15.798 7.10332 15.4897C5.1919 14.1832 4 12.1986 4 9.62069C4 5.4119 7.35786 2 11.5 2C12.0137 2 12.5153 2.05248 13 2.15244" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16.5 2L16.7579 2.69703C17.0961 3.61102 17.2652 4.06802 17.5986 4.40139C17.932 4.73477 18.389 4.90387 19.303 5.24208L20 5.5L19.303 5.75792C18.389 6.09613 17.932 6.26524 17.5986 6.59861C17.2652 6.93198 17.0961 7.38898 16.7579 8.30297L16.5 9L16.2421 8.30297C15.9039 7.38898 15.7348 6.93198 15.4014 6.59861C15.068 6.26524 14.611 6.09613 13.697 5.75792L13 5.5L13.697 5.24208C14.611 4.90387 15.068 4.73477 15.4014 4.40139C15.7348 4.06802 15.9039 3.61102 16.2421 2.69703L16.5 2Z" stroke="black" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M13.5 19V20C13.5 20.9428 13.5 21.4142 13.2071 21.7071C12.9142 22 12.4428 22 11.5 22C10.5572 22 10.0858 22 9.79289 21.7071C9.5 21.4142 9.5 20.9428 9.5 20V19" stroke="black" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function WorksIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="size-full">
      <path d="M2 14C2 11.1911 2 9.78661 2.67412 8.77772C2.96596 8.34096 3.34096 7.96596 3.77772 7.67412C4.78661 7 6.19108 7 9 7H15C17.8089 7 19.2134 7 20.2223 7.67412C20.659 7.96596 21.034 8.34096 21.3259 8.77772C22 9.78661 22 11.1911 22 14C22 16.8089 22 18.2134 21.3259 19.2223C21.034 19.659 20.659 20.034 20.2223 20.3259C19.2134 21 17.8089 21 15 21H9C6.19108 21 4.78661 21 3.77772 20.3259C3.34096 20.034 2.96596 19.659 2.67412 19.2223C2 18.2134 2 16.8089 2 14Z" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 7C16 5.11438 16 4.17157 15.4142 3.58579C14.8284 3 13.8856 3 12 3C10.1144 3 9.17157 3 8.58579 3.58579C8 4.17157 8 5.11438 8 7" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 11L6.65197 11.202C10.0851 12.266 13.9149 12.266 17.348 11.202L18 11M12 12V14" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Step1Form({ onNext, defaultValues, onChange }: {
  onNext: (data: Step1Data) => void;
  defaultValues?: Partial<Step1Data>;
  onChange?: (data: Partial<Step1Data>) => void;
}) {
  const [selectedCountry, setSelectedCountry] = useState<CountryCodeOption>(defaultValues?.whatsappCountry ?? DEFAULT_COUNTRY_CODE_OPTION);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<Step1FormData>({ mode: "onTouched", defaultValues });

  useEffect(() => {
    if (!onChange) return;
    const { unsubscribe } = watch((data) => {
      onChange({ ...(data as Partial<Step1FormData>), whatsappCountry: selectedCountry });
    });
    return unsubscribe;
  }, [watch, onChange, selectedCountry]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmit = (data: Step1FormData) => {
    onNext({ ...data, whatsappCountry: selectedCountry });
  };

  return (
    <div className="xl:bg-[#f3ede0] xl:rounded-2xl flex flex-col xl:flex-row w-full xl:min-h-[852px]">
      {/* Stepper sidebar — desktop only */}
      <div className="hidden xl:flex w-[348px] h-full flex-col px-6 py-10 shrink-0">
        {/* Step 1 - active */}
        <div className="flex gap-3 items-start w-[300px]">
          <div className="shrink-0 flex flex-col items-center self-stretch">
            <div className="rounded-[10px] size-12 bg-white shadow-[inset_0px_0px_0px_1px_rgba(10,13,18,0.18),inset_0px_-2px_0px_0px_rgba(10,13,18,0.05)] border border-[#e9eaeb] flex items-center justify-center">
              <div className="size-6"><UserIcon /></div>
            </div>
            <div className="bg-[#d9d0bc] flex-1 min-h-px rounded-sm w-0.5 mt-1" />
          </div>
          <div className="flex-1 flex flex-col pb-6 pt-1 text-sm leading-5">
            <p className="font-['Public_Sans'] font-semibold text-black">Contact Info</p>
            <p className="font-['Public_Sans'] font-normal text-[#535862]">How can we reach you?</p>
          </div>
        </div>
        {/* Step 2 - inactive */}
        <div className="flex gap-3 items-start w-[300px] opacity-50">
          <div className="shrink-0 flex flex-col items-center self-stretch">
            <div className="rounded-[10px] size-12 overflow-hidden flex items-center justify-center bg-[#f3ede0]">
              <div className="size-6"><IdeaIcon /></div>
            </div>
            <div className="bg-[#d9d0bc] flex-1 min-h-px rounded-sm w-0.5 mt-1" />
          </div>
          <div className="flex-1 flex flex-col pb-6 pt-1 text-sm leading-5">
            <p className="font-['Public_Sans'] font-semibold text-black">Company Info</p>
            <p className="font-['Public_Sans'] font-normal text-[#535862]">Tell us about your organization</p>
          </div>
        </div>
        {/* Step 3 - inactive */}
        <div className="flex gap-3 items-start w-[300px] opacity-50">
          <div className="shrink-0 flex flex-col items-center self-stretch">
            <div className="rounded-[10px] size-12 overflow-hidden flex items-center justify-center bg-[#f3ede0]">
              <div className="size-6"><WorksIcon /></div>
            </div>
          </div>
          <div className="flex-1 flex flex-col pb-6 pt-1 text-sm leading-5">
            <p className="font-['Public_Sans'] font-semibold text-black">Benefits</p>
            <p className="font-['Public_Sans'] font-normal text-[#535862]">What value will you provide?</p>
          </div>
        </div>
      </div>

      {/* Form area */}
      <div className="xl:flex-1 xl:min-w-0 xl:h-full xl:p-4">
        <div className="bg-white rounded-2xl shadow-[0px_4px_2px_rgba(0,0,0,0.05)] flex flex-col p-6 xl:p-10 xl:min-h-[820px]">
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col flex-1 justify-between gap-10">
            <div className="flex flex-col gap-8 xl:gap-10">
              <p className="font-['Instrument_Serif'] leading-[1.119] text-[28px] xl:text-[40px] text-black">Contact Info</p>
              <div className="flex flex-col gap-4">
                {/* Full Name */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex gap-0.5 items-start text-sm font-medium leading-5">
                    <span className="font-['Public_Sans'] text-black">Full Name</span>
                    <span className="font-['Inter'] text-[#d95656]">*</span>
                  </div>
                  <div className={`bg-white rounded-lg shadow-[0px_1px_1px_rgba(10,13,18,0.05)] ${errors.fullName ? "ring-1 ring-[#d95656]" : "border border-[#d5d7da]"}`}>
                    <input
                      {...register("fullName", { required: "Please fill your full name" })}
                      placeholder="Your first name"
                      className="w-full px-3 py-2 text-base font-['Public_Sans'] font-normal text-[#181d27] placeholder-[#717680] outline-none bg-transparent leading-6 rounded-lg"
                    />
                  </div>
                  {errors.fullName && (
                    <p className="font-['Public_Sans'] font-normal text-sm text-[#d95656] leading-5">{errors.fullName.message}</p>
                  )}
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex gap-0.5 items-start text-sm font-medium leading-5">
                    <span className="font-['Public_Sans'] text-black">Email</span>
                    <span className="font-['Inter'] text-[#d95656]">*</span>
                  </div>
                  <div className={`bg-white rounded-lg shadow-[0px_1px_1px_rgba(10,13,18,0.05)] ${errors.email ? "ring-1 ring-[#d95656]" : "border border-[#d5d7da]"}`}>
                    <input
                      {...register("email", {
                        required: "Please fill your valid email",
                        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Please fill your valid email" },
                      })}
                      placeholder="you@email.com"
                      type="email"
                      className="w-full px-3 py-2 text-base font-['Public_Sans'] font-normal text-[#181d27] placeholder-[#717680] outline-none bg-transparent leading-6 rounded-lg"
                    />
                  </div>
                  {errors.email && (
                    <p className="font-['Public_Sans'] font-normal text-sm text-[#d95656] leading-5">{errors.email.message}</p>
                  )}
                </div>

                {/* WhatsApp Number */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex gap-0.5 items-start text-sm font-medium leading-5">
                    <span className="font-['Public_Sans'] text-black">Whatsapp Number</span>
                    <span className="font-['Inter'] text-[#d95656]">*</span>
                  </div>
                  <div className={`bg-white rounded-lg shadow-[0px_1px_1px_rgba(10,13,18,0.05)] relative flex items-stretch ${errors.whatsapp ? "ring-1 ring-[#d95656]" : "border border-[#d5d7da]"}`}>
                    <CountryCodeDropdown selectedCountry={selectedCountry} onSelect={setSelectedCountry} />
                    <input
                      {...register("whatsapp", { required: "Please fill your valid Whatsapp number", pattern: { value: /^[0-9\s\-]+$/, message: "Please fill your valid Whatsapp number" } })}
                      placeholder="000 000 000"
                      className="flex-1 px-3 py-2 text-base font-['Inter'] font-normal text-[#181d27] placeholder-[#717680] outline-none bg-transparent leading-6 rounded-tr-lg rounded-br-lg"
                    />
                  </div>
                  {errors.whatsapp && (
                    <p className="font-['Public_Sans'] font-normal text-sm text-[#d95656] leading-5">{errors.whatsapp.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Next Step button */}
            <div className="flex items-center justify-end pt-4">
              <button
                type="submit"
                className="bg-black flex gap-2.5 h-10 items-center justify-center px-3.5 py-3 rounded-[50px] cursor-pointer hover:bg-neutral-800 transition-colors"
              >
                <span className="font-['Public_Sans'] font-semibold text-sm text-white leading-normal whitespace-nowrap">Next Step</span>
                <div className="bg-[#EEFF00] rounded-[550px] size-[26px] flex items-center justify-center shrink-0">
                  <svg fill="none" viewBox="0 0 16 16" className="size-4">
                    <path d="M12.333 8H3.333" stroke="#0E240E" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                    <path d={svgPaths.p638bf80} stroke="#0E240E" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                  </svg>
                </div>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const router = useRouter();
  const isDesktop = useIsDesktop();
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | "success">(1);
  const [step1Defaults, setStep1Defaults] = useState<Partial<Step1Data>>({});
  const [step2Defaults, setStep2Defaults] = useState<Partial<Step2Data>>({});
  const [step3State, setStep3State] = useState<Partial<Step3InternalState>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const handleStep1Next = (data: Step1Data) => {
    setStep1Defaults(data);
    setCurrentStep(2);
  };

  const handleStep2Back = () => {
    setCurrentStep(1);
  };

  const handleStep2Next = (data: Step2Data) => {
    setStep2Defaults(data);
    setCurrentStep(3);
  };

  const handleStep3Back = () => {
    setCurrentStep(2);
  };

  const handleStep3Submit = async (data: Step3Data) => {
    setIsSubmitting(true);
    setSubmissionError(null);

    try {
      const logo = await fileToUpload(step2Defaults.logoFile ?? null);
      const payload: PartnerApplicationPayload = {
        application_type: "partner",
        agreed_privacy: data.agreePrivacy,
        agreed_terms: data.agreeTerms,
        benefit_values: formatBenefitValues(data.benefitValues),
        benefits: formatBenefits(data.benefits),
        business_category: PARTNER_CATEGORY_LABELS[data.category] ?? data.category,
        contact_email: step1Defaults.email ?? "",
        contact_full_name: step1Defaults.fullName ?? "",
        contact_whatsapp: formatPhone(step1Defaults.whatsappCountry, step1Defaults.whatsapp),
        contact_whatsapp_country: step1Defaults.whatsappCountry?.name ?? DEFAULT_COUNTRY_CODE_OPTION.name,
        contact_whatsapp_dial_code: step1Defaults.whatsappCountry?.dialCode ?? DEFAULT_COUNTRY_CODE_OPTION.dialCode,
        headquarters_location: step2Defaults.hqLocation ?? "",
        industry_field: step2Defaults.industryField ?? "",
        linkedin_profile: step2Defaults.linkedinProfile ?? "",
        organization_email: step2Defaults.organizationEmail ?? "",
        organization_logo: logo,
        organization_name: step2Defaults.organizationName ?? "",
        organization_telephone: formatPhone(step2Defaults.organizationTelephoneCountry, step2Defaults.organizationTelephone),
        organization_telephone_country: step2Defaults.organizationTelephoneCountry?.name ?? DEFAULT_COUNTRY_CODE_OPTION.name,
        organization_telephone_dial_code: step2Defaults.organizationTelephoneCountry?.dialCode ?? DEFAULT_COUNTRY_CODE_OPTION.dialCode,
        submitted_at: new Date().toISOString(),
        website_url: step2Defaults.websiteUrl ?? "",
        year_founded: step2Defaults.yearFounded ?? "",
      };

      await ky.post("/api/partner-application", { json: payload, timeout: 60_000 }).json<ApiResult>();
      setCurrentStep("success");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown submission error";
      setSubmissionError(`We couldn't submit your application. ${message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (currentStep === "success") {
    return <SuccessScreen onBackToHome={() => router.push("/")} />;
  }

  return (
    <div className="bg-[#060606] min-h-screen w-full">
      {/* Fixed decorative background — isolated so it never affects sticky */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {/* Decorative circles */}
        <div className="absolute left-1/2 -translate-x-1/2 size-[758px] bottom-[-200px]">
          <svg className="absolute block inset-0 size-full" fill="none" viewBox="0 0 758 758">
            <circle cx="379" cy="379" r="214.551" stroke="white" strokeOpacity="0.12" />
            <circle cx="379" cy="379" r="301.848" stroke="white" strokeOpacity="0.12" />
            <circle cx="379" cy="379" r="378.5" stroke="white" strokeOpacity="0.12" />
          </svg>
        </div>
        {/* Yellow glow */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-[-420px] h-[470px] w-[1004px]">
          <svg className="block size-full" fill="none" viewBox="0 0 1550.8 1016.8">
            <g filter="url(#glow)">
              <ellipse cx="775.4" cy="508.4" fill="#EEFF00" rx="502" ry="235" />
            </g>
            <defs>
              <filter colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" height="1016.8" id="glow" width="1550.8" x="0" y="0">
                <feFlood floodOpacity="0" result="BackgroundImageFix" />
                <feBlend in="SourceGraphic" in2="BackgroundImageFix" mode="normal" result="shape" />
                <feGaussianBlur result="effect1_foregroundBlur" stdDeviation="136.7" />
              </filter>
            </defs>
          </svg>
        </div>
      </div>

      {/* ====== LAYOUT — conditionally rendered so only one instance is mounted ====== */}
      {!isDesktop ? (
        /* MOBILE LAYOUT */
        <div>
          {/* Dark header */}
          <div className="relative z-10 bg-[#060606] flex flex-col gap-4 md:gap-6 px-6 md:px-[52px] pt-[52px] pb-9 md:pb-[44px]">
            <div className="order-1 md:hidden">
              <LogoSvg />
            </div>
            <div className="relative w-full max-w-[390px] order-2">
              <p className="font-['Instrument_Serif'] text-[32px] md:text-[64px] text-white leading-[1.119]">
                Become Part of the Ecosystem.
              </p>
              <div className="hidden md:block absolute bottom-0 left-[1.36%] h-[5px] w-[74%]">
                <svg className="block size-full" fill="none" viewBox="0 0 320 7" preserveAspectRatio="none">
                  <path d={svgPaths.pdce6480} stroke="#EAFF00" strokeLinecap="round" strokeWidth="2" />
                </svg>
              </div>
            </div>
            <p className="font-['Public_Sans'] font-normal text-[13px] md:text-base text-[#6d6d6d] leading-normal max-w-[390px] order-3">
              {`We're building a trusted network of organizations committed to creating opportunities, strengthening connections, and supporting growth across the Caribbean.`}
            </p>
            <button className="flex gap-2 md:gap-4 items-center order-4 md:order-1" onClick={() => router.push("/")} type="button">
              <div className="relative rounded-full shrink-0 size-5 border border-white/60 flex items-center justify-center">
                <svg fill="none" viewBox="0 0 12.857 12.857" className="size-[11px]">
                  <path d="M2.946 6.43H10.178" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.07" />
                  <path d="M5.893 9.644C5.893 9.644 2.679 7.277 2.679 6.43C2.679 5.583 5.893 3.215 5.893 3.215" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.07" />
                </svg>
              </div>
              <span className="font-['Public_Sans'] font-semibold text-[14px] text-white underline">Back to Home</span>
            </button>
            <div className="hidden md:block order-4">
              <LogoSvg />
            </div>
          </div>

          {/* Beige body: horizontal stepper + form */}
          <div className="relative z-10 bg-[#f3ede0] rounded-t-3xl">
            <MobileHorizontalStepper currentStep={currentStep as 1 | 2 | 3} />
            <div className="px-4 pb-10">
              {currentStep === 1 && (
                <Step1Form
                  onNext={handleStep1Next}
                  defaultValues={step1Defaults}
                  onChange={setStep1Defaults}
                />
              )}
              {currentStep === 2 && (
                <Step2Form
                  onBack={handleStep2Back}
                  onNext={handleStep2Next}
                  defaultValues={step2Defaults}
                  onChange={setStep2Defaults}
                />
              )}
              {currentStep === 3 && (
                <Step3Form
                  onBack={handleStep3Back}
                  onSubmit={handleStep3Submit}
                  previewLogoFile={step2Defaults.logoFile}
                  previewOrgName={step2Defaults.organizationName}
                  previewIndustry={step2Defaults.industryField}
                  defaultState={step3State}
                  isSubmitting={isSubmitting}
                  onStateChange={setStep3State}
                  submissionError={submissionError}
                />
              )}
            </div>
          </div>
        </div>
      ) : (
        /* TABLET + DESKTOP LAYOUT */
        <div className="relative z-10 flex flex-col gap-8 lg:gap-12 px-8 lg:px-12 py-12 lg:py-24">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start w-full max-w-[1344px] mx-auto">
            {/* Hero panel — full width on tablet, sticky sidebar on desktop */}
            <div className="flex flex-col gap-5 lg:gap-6 items-start w-full lg:shrink-0 lg:w-[368px] lg:sticky lg:top-24 lg:self-start">
              <LogoSvg />
              <div className="relative w-full">
                <p className="font-['Instrument_Serif'] leading-[1.119] text-[48px] lg:text-[64px] text-white w-full">
                  Become Part of the Ecosystem.
                </p>
                {/* Underline accent — only on desktop where hero has the designed fixed width */}
                <div className="hidden lg:block absolute bottom-0 left-[1.36%] h-[5px] w-[86.41%]">
                  <svg className="block size-full" fill="none" viewBox="0 0 320 7">
                    <path d={svgPaths.pdce6480} stroke="#EAFF00" strokeLinecap="round" strokeWidth="2" />
                  </svg>
                </div>
              </div>
              <p className="font-['Public_Sans'] font-normal leading-normal text-[#6d6d6d] text-base">
                {`We're building a trusted network of organizations committed to creating opportunities, strengthening connections, and supporting growth across the Caribbean.`}
              </p>
              <button className="flex gap-4 items-center" onClick={() => router.push("/")} type="button">
                <div className="rounded-full size-7 border border-white/60 flex items-center justify-center shrink-0">
                  <svg fill="none" viewBox="0 0 18 18" className="size-[18px]">
                    <path d="M4.125 9H14.25" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                    <path d={svgPaths.p18147e40} stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                  </svg>
                </div>
                <span className="font-['Public_Sans'] font-semibold text-base text-white underline">Back to Home</span>
              </button>
            </div>

            {/* Form card — swaps between steps */}
            <div className="w-full lg:flex-1 lg:min-w-0">
              {currentStep === 1 && (
                <Step1Form
                  onNext={handleStep1Next}
                  defaultValues={step1Defaults}
                  onChange={setStep1Defaults}
                />
              )}
              {currentStep === 2 && (
                <Step2Form
                  onBack={handleStep2Back}
                  onNext={handleStep2Next}
                  defaultValues={step2Defaults}
                  onChange={setStep2Defaults}
                />
              )}
              {currentStep === 3 && (
                <Step3Form
                  onBack={handleStep3Back}
                  onSubmit={handleStep3Submit}
                  previewLogoFile={step2Defaults.logoFile}
                  previewOrgName={step2Defaults.organizationName}
                  previewIndustry={step2Defaults.industryField}
                  defaultState={step3State}
                  isSubmitting={isSubmitting}
                  onStateChange={setStep3State}
                  submissionError={submissionError}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
