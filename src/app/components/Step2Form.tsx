import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import imgProfile from "../../imports/Frame87/34fc4106de928b76ce7e67ddcd7a93c46da0760d.png";
import imgBanner from "../../imports/image-9.png";
import { CountryCodeDropdown, DEFAULT_COUNTRY_CODE_OPTION, type CountryCodeOption } from "./CountryCodeDropdown";

const INDUSTRIES = [
  "Agriculture & Food",
  "Arts & Culture",
  "Construction & Real Estate",
  "Education & Training",
  "Energy & Environment",
  "Finance & Banking",
  "Government & Public Services",
  "Healthcare & Wellness",
  "Hospitality & Tourism",
  "Information Technology",
  "Legal & Consulting",
  "Manufacturing & Industry",
  "Media & Communications",
  "Non-Profit & NGO",
  "Retail & Commerce",
  "Transportation & Logistics",
];

export type Step2Data = {
  organizationName: string;
  yearFounded: string;
  hqLocation: string;
  organizationEmail: string;
  organizationTelephone: string;
  organizationTelephoneCountry: CountryCodeOption;
  industryField: string;
  websiteUrl: string;
  linkedinProfile: string;
  logoFile: File | null;
};

type Step2FormData = Omit<Step2Data, "logoFile" | "organizationTelephoneCountry">;

type Props = {
  onBack: () => void;
  onNext: (data: Step2Data) => void;
  defaultValues?: Partial<Step2Data>;
  onChange?: (data: Partial<Step2Data>) => void;
};

function UploadIcon() {
  return (
    <svg fill="none" viewBox="0 0 20 18" className="size-5">
      <path d="M13.5 12.667L10.167 9.333 6.833 12.667M10.167 9.333V16.833M16.833 13.286C17.851 12.445 18.5 11.173 18.5 9.75c0-2.531-2.052-4.583-4.583-4.583-.182 0-.352-.095-.445-.252C12.385 3.071 10.379 1.833 8.083 1.833c-3.452 0-6.25 2.798-6.25 6.25 0 1.722.696 3.281 1.822 4.411" stroke="#535862" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.667" />
    </svg>
  );
}

export function Step2Form({ onBack, onNext, defaultValues, onChange }: Props) {
  const [selectedCountry, setSelectedCountry] = useState<CountryCodeOption>(defaultValues?.organizationTelephoneCountry ?? DEFAULT_COUNTRY_CODE_OPTION);
  const [industryDropdownOpen, setIndustryDropdownOpen] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(defaultValues?.logoFile ?? null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const industryDropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Step2FormData>({
    mode: "onTouched",
    defaultValues: {
      organizationName: defaultValues?.organizationName ?? "",
      yearFounded: defaultValues?.yearFounded ?? "",
      hqLocation: defaultValues?.hqLocation ?? "",
      organizationEmail: defaultValues?.organizationEmail ?? "",
      organizationTelephone: defaultValues?.organizationTelephone ?? "",
      industryField: defaultValues?.industryField ?? "",
      websiteUrl: defaultValues?.websiteUrl ?? "",
      linkedinProfile: defaultValues?.linkedinProfile ?? "",
    },
  });

  const watchedOrgName = watch("organizationName");
  const watchedIndustry = watch("industryField");

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (industryDropdownRef.current && !industryDropdownRef.current.contains(e.target as Node)) {
        setIndustryDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!onChange) return;
    const { unsubscribe } = watch((data) => {
      onChange({ ...(data as Partial<Step2FormData>), logoFile, organizationTelephoneCountry: selectedCountry });
    });
    return unsubscribe;
  }, [watch, onChange, logoFile, selectedCountry]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setLogoFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setLogoPreview(url);
    } else {
      setLogoPreview(null);
    }
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onSubmit = (data: Step2FormData) => {
    onNext({ ...data, logoFile, organizationTelephoneCountry: selectedCountry });
  };

  return (
    <div className="md:bg-[#f3ede0] md:rounded-2xl flex flex-col md:flex-row w-full md:min-h-[852px]">
      {/* Sidebar — desktop only */}
      <div className="hidden md:flex w-[348px] flex-col gap-10 px-6 py-10 shrink-0">
        {/* Stepper */}
        <div className="flex flex-col">
          {/* Step 1 - completed */}
          <div className="flex gap-3 items-start w-[300px]">
            <div className="shrink-0 flex flex-col items-center self-stretch">
              <div className="overflow-clip relative rounded-[10px] shrink-0 size-12 flex items-center justify-center">
                <svg fill="none" viewBox="0 0 24 24" className="size-6">
                  <path d="M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z" fill="#00804D" />
                  <path d="M8 12.5L10.5 15L16 9" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                </svg>
              </div>
              <div className="bg-[#d9d0bc] flex-1 min-h-px rounded-sm w-0.5 mt-1" />
            </div>
            <div className="flex-1 flex flex-col pb-6 pt-1 text-sm leading-5">
              <p className="font-['Public_Sans'] font-semibold text-black">Contact Info</p>
              <p className="font-['Public_Sans'] font-normal text-[#535862]">How can we reach you?</p>
            </div>
          </div>
          {/* Step 2 - active */}
          <div className="flex gap-3 items-start w-[300px]">
            <div className="shrink-0 flex flex-col items-center self-stretch">
              <div className="rounded-[10px] size-12 bg-white shadow-[inset_0px_0px_0px_1px_rgba(10,13,18,0.18),inset_0px_-2px_0px_0px_rgba(10,13,18,0.05)] border border-[#e9eaeb] flex items-center justify-center shrink-0">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="size-6">
                  <path d="M19 9.62069C19 12.1999 17.7302 14.1852 15.7983 15.4917C15.3483 15.796 15.1233 15.9482 15.0122 16.1212C14.9012 16.2942 14.8633 16.5214 14.7876 16.9757L14.7287 17.3288C14.5957 18.127 14.5292 18.526 14.2494 18.763C13.9697 19 13.5651 19 12.7559 19H10.1444C9.33528 19 8.93069 19 8.65095 18.763C8.3712 18.526 8.30469 18.127 8.17166 17.3288L8.11281 16.9757C8.03734 16.5229 7.99961 16.2965 7.88968 16.1243C7.77976 15.9521 7.55428 15.798 7.10332 15.4897C5.1919 14.1832 4 12.1986 4 9.62069C4 5.4119 7.35786 2 11.5 2C12.0137 2 12.5153 2.05248 13 2.15244" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M16.5 2L16.7579 2.69703C17.0961 3.61102 17.2652 4.06802 17.5986 4.40139C17.932 4.73477 18.389 4.90387 19.303 5.24208L20 5.5L19.303 5.75792C18.389 6.09613 17.932 6.26524 17.5986 6.59861C17.2652 6.93198 17.0961 7.38898 16.7579 8.30297L16.5 9L16.2421 8.30297C15.9039 7.38898 15.7348 6.93198 15.4014 6.59861C15.068 6.26524 14.611 6.09613 13.697 5.75792L13 5.5L13.697 5.24208C14.611 4.90387 15.068 4.73477 15.4014 4.40139C15.7348 4.06802 15.9039 3.61102 16.2421 2.69703L16.5 2Z" stroke="black" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M13.5 19V20C13.5 20.9428 13.5 21.4142 13.2071 21.7071C12.9142 22 12.4428 22 11.5 22C10.5572 22 10.0858 22 9.79289 21.7071C9.5 21.4142 9.5 20.9428 9.5 20V19" stroke="black" strokeWidth="1.5" strokeLinejoin="round"/>
                </svg>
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
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="size-6">
                  <path d="M2 14C2 11.1911 2 9.78661 2.67412 8.77772C2.96596 8.34096 3.34096 7.96596 3.77772 7.67412C4.78661 7 6.19108 7 9 7H15C17.8089 7 19.2134 7 20.2223 7.67412C20.659 7.96596 21.034 8.34096 21.3259 8.77772C22 9.78661 22 11.1911 22 14C22 16.8089 22 18.2134 21.3259 19.2223C21.034 19.659 20.659 20.034 20.2223 20.3259C19.2134 21 17.8089 21 15 21H9C6.19108 21 4.78661 21 3.77772 20.3259C3.34096 20.034 2.96596 19.659 2.67412 19.2223C2 18.2134 2 16.8089 2 14Z" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M16 7C16 5.11438 16 4.17157 15.4142 3.58579C14.8284 3 13.8856 3 12 3C10.1144 3 9.17157 3 8.58579 3.58579C8 4.17157 8 5.11438 8 7" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M6 11L6.65197 11.202C10.0851 12.266 13.9149 12.266 17.348 11.202L18 11M12 12V14" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
            <div className="flex-1 flex flex-col pb-6 pt-1 text-sm leading-5">
              <p className="font-['Public_Sans'] font-semibold text-black">Benefits</p>
              <p className="font-['Public_Sans'] font-normal text-[#535862]">What value will you provide?</p>
            </div>
          </div>
        </div>

        {/* Profile Card Preview */}
        <div className="flex flex-col gap-4">
          <p className="font-['Public_Sans'] font-semibold text-base text-black leading-[30px]">Your Profile Card Preview</p>

          {/* Card — matches Figma layering exactly */}
          <div className="flex flex-col isolate overflow-clip relative rounded-2xl">

            {/* Layer z-[2]: gradient header + avatar row, mb-[-24px] pulls white body up */}
            <div className="mb-[-24px] relative shrink-0 w-full z-[2] flex flex-col">

              {/* Banner header — mb-[-24px] makes avatar overlap banner bottom */}
              <div className="h-[120px] mb-[-24px] relative shrink-0 w-full overflow-hidden" style={{ backgroundImage: `url(${imgBanner.src})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                <div className="flex flex-row justify-end overflow-clip rounded-[inherit] size-full">
                  <div className="flex gap-1 items-start justify-end p-4">
                    <span className="backdrop-blur-[77.1px] bg-[rgba(238,255,0,0.25)] border border-[rgba(255,255,255,0.45)] flex items-center justify-center px-3 rounded-full font-['Public_Sans'] font-semibold text-xs text-white leading-7 whitespace-nowrap">New Partner</span>
                    {watchedIndustry && (
                      <span className="backdrop-blur-[77.1px] bg-[rgba(255,255,255,0.25)] border border-[rgba(255,255,255,0.45)] flex items-center justify-center px-3 rounded-full font-['Public_Sans'] font-semibold text-xs text-white leading-7 whitespace-nowrap">{watchedIndustry.split(" ")[0]}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Avatar row — sits on top of gradient bottom edge */}
              <div className="flex items-center px-4 relative shrink-0">
                <div className="relative rounded-full shrink-0 size-12 bg-white border border-[#ddd] flex items-center justify-center overflow-hidden">
                  {logoPreview ? (
                    <img
                      alt="organization logo"
                      className="absolute inset-0 max-w-none object-cover rounded-full size-full"
                      src={logoPreview}
                    />
                  ) : (
                    <svg fill="none" viewBox="0 0 24 24" className="size-6 text-[#b0b0b0]">
                      <path d="M3 21h18M3 7v14M21 7v14M6 11h2m-2 4h2m8-4h2m-2 4h2M9 21v-4a3 3 0 0 1 6 0v4M3 7l9-4 9 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
              </div>
            </div>

            {/* Layer z-[1]: white body */}
            <div className="flex flex-col isolate overflow-clip relative shrink-0 w-full z-[1]">
              <div className="bg-white relative shrink-0 w-full">
                <div aria-hidden className="absolute border border-[#ddd] border-solid inset-0 pointer-events-none" />
                <div className="flex flex-col justify-end">
                  <div className="flex flex-col gap-3 items-start pb-4 pt-8 px-4">
                    <div className="flex flex-col items-start whitespace-nowrap">
                      <p className="font-['Public_Sans'] font-semibold text-base text-[#181d27] leading-[30px]">
                        {watchedOrgName || <span className="text-[#b0b0b0]">Organization Name</span>}
                      </p>
                      <p className="font-['Public_Sans'] font-normal text-sm text-[#535862] leading-6">Partner since 2026</p>
                    </div>
                    <p className="font-['Public_Sans'] font-normal text-[13px] leading-[1.3] w-full whitespace-normal text-black">
                      Your organization's story and mission will appear here — share what drives your work and the impact you're creating across the Caribbean.
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Form area */}
      <div className="md:flex-1 md:min-w-0 md:p-4">
        <div className="bg-white rounded-2xl shadow-[0px_4px_2px_rgba(0,0,0,0.05)] flex flex-col p-6 md:p-10 md:min-h-[820px]">
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col flex-1 justify-between gap-10 md:gap-12">
            <div className="flex flex-col gap-8 md:gap-10">
              <p className="font-['Instrument_Serif'] leading-[1.119] text-[28px] md:text-[40px] text-black">Company Info</p>

              <div className="flex flex-col gap-4">
                {/* Organization Logo */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-['Public_Sans'] font-medium text-sm text-black leading-5">Organization Logo</label>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
                  {logoFile ? (
                    <div className="bg-white border border-[#d5d7da] rounded-lg px-3 py-2 flex items-center gap-2 shadow-[0px_1px_1px_rgba(10,13,18,0.05)]">
                      <svg fill="none" viewBox="0 0 24 24" className="size-4 text-[#535862] shrink-0">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span className="font-['Public_Sans'] text-base text-[#181d27] flex-1 truncate">{logoFile.name}</span>
                      <button type="button" onClick={removeLogo} className="text-[#535862] hover:text-black shrink-0">
                        <svg fill="none" viewBox="0 0 16 16" className="size-4">
                          <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="bg-white border border-[#d5d7da] rounded-lg px-3 py-2 flex items-center gap-2 shadow-[0px_1px_1px_rgba(10,13,18,0.05)] cursor-pointer hover:bg-gray-50 transition-colors w-full text-left">
                      <UploadIcon />
                      <span className="font-['Public_Sans'] font-normal text-base text-[#717680]">JPG or PNG, large images optimized automatically</span>
                    </button>
                  )}
                </div>

                {/* Organization Name + Year Founded */}
                <div className="flex flex-col md:flex-row gap-4 md:items-start">
                  <div className="flex-1 flex flex-col gap-1.5">
                    <div className="flex gap-0.5 items-start text-sm font-medium leading-5">
                      <span className="font-['Public_Sans'] text-black">Organization Name</span>
                      <span className="font-['Inter'] text-[#d95656]">*</span>
                    </div>
                    <div className={`bg-white rounded-lg shadow-[0px_1px_1px_rgba(10,13,18,0.05)] ${errors.organizationName ? "ring-1 ring-[#d95656]" : "border border-[#d5d7da]"}`}>
                      <input
                        {...register("organizationName", { required: "Please fill organization name" })}
                        placeholder="Your organization name"
                        className="w-full px-3 py-2 text-base font-['Public_Sans'] text-[#181d27] placeholder-[#717680] outline-none bg-transparent leading-6 rounded-lg"
                      />
                    </div>
                    {errors.organizationName && (
                      <p className="font-['Public_Sans'] text-sm text-[#d95656] leading-5">{errors.organizationName.message}</p>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col gap-1.5">
                    <label className="font-['Public_Sans'] font-medium text-sm text-black leading-5">Year founded</label>
                    <div className="bg-white border border-[#d5d7da] rounded-lg shadow-[0px_1px_1px_rgba(10,13,18,0.05)]">
                      <input
                        {...register("yearFounded")}
                        placeholder="Organization year founded"
                        className="w-full px-3 py-2 text-base font-['Public_Sans'] text-[#181d27] placeholder-[#717680] outline-none bg-transparent leading-6 rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                {/* Headquarters Location */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-['Public_Sans'] font-medium text-sm text-black leading-5">Headquarters Location</label>
                  <div className="bg-white border border-[#d5d7da] rounded-lg shadow-[0px_1px_1px_rgba(10,13,18,0.05)]">
                    <input
                      {...register("hqLocation")}
                      placeholder="Your organization HQ location"
                      className="w-full px-3 py-2 text-base font-['Public_Sans'] text-[#181d27] placeholder-[#717680] outline-none bg-transparent leading-6 rounded-lg"
                    />
                  </div>
                </div>

                {/* Organization Email */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex gap-0.5 items-start text-sm font-medium leading-5">
                    <span className="font-['Public_Sans'] text-black">Organization Email</span>
                    <span className="font-['Inter'] text-[#d95656]">*</span>
                  </div>
                  <div className={`bg-white rounded-lg shadow-[0px_1px_1px_rgba(10,13,18,0.05)] ${errors.organizationEmail ? "ring-1 ring-[#d95656]" : "border border-[#d5d7da]"}`}>
                    <input
                      {...register("organizationEmail", {
                        required: "Please fill organization email",
                        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Please fill organization email" },
                      })}
                      placeholder="Your organization email"
                      type="email"
                      className="w-full px-3 py-2 text-base font-['Public_Sans'] text-[#181d27] placeholder-[#717680] outline-none bg-transparent leading-6 rounded-lg"
                    />
                  </div>
                  {errors.organizationEmail && (
                    <p className="font-['Public_Sans'] text-sm text-[#d95656] leading-5">{errors.organizationEmail.message}</p>
                  )}
                </div>

                {/* Organization Telephone */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-['Public_Sans'] font-medium text-sm text-black leading-5">Organization Telephone</label>
                  <div className="bg-white border border-[#d5d7da] rounded-lg shadow-[0px_1px_1px_rgba(10,13,18,0.05)] relative flex items-stretch">
                    <CountryCodeDropdown selectedCountry={selectedCountry} onSelect={setSelectedCountry} />
                    <input
                      {...register("organizationTelephone")}
                      placeholder="000 000 000"
                      className="flex-1 px-3 py-2 text-base font-['Inter'] text-[#181d27] placeholder-[#717680] outline-none bg-transparent leading-6 rounded-tr-lg rounded-br-lg"
                    />
                  </div>
                </div>

                {/* Industry or Field */}
                <div className="flex flex-col gap-1.5" ref={industryDropdownRef}>
                  <div className="flex gap-0.5 items-start text-sm font-medium leading-5">
                    <span className="font-['Public_Sans'] text-black">Industry or Field</span>
                    <span className="font-['Inter'] text-[#d95656]">*</span>
                  </div>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIndustryDropdownOpen(!industryDropdownOpen)}
                      className={`w-full bg-white rounded-lg shadow-[0px_1px_1px_rgba(10,13,18,0.05)] flex items-center justify-between px-3 py-2 text-left ${errors.industryField ? "ring-1 ring-[#d95656]" : "border border-[#d5d7da]"}`}
                    >
                      <span className={`font-['Public_Sans'] text-base leading-6 ${watchedIndustry ? "text-[#181d27]" : "text-[#717680]"}`}>
                        {watchedIndustry || "Your organization Industry or Field"}
                      </span>
                      <svg fill="none" viewBox="0 0 16 16" className="size-4 shrink-0">
                        <path d="M12 6C12 6 9.054 10 8 10C6.946 10 4 6 4 6" stroke="#A4A7AE" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                      </svg>
                    </button>
                    <input type="hidden" {...register("industryField", { required: "Please choose Industry or Field" })} />
                    {industryDropdownOpen && (
                      <div className="absolute top-full left-0 mt-1 w-full bg-white border border-[#d5d7da] rounded-lg shadow-lg z-50 max-h-52 overflow-y-auto">
                        {INDUSTRIES.map((ind) => (
                          <button
                            key={ind}
                            type="button"
                            onClick={() => { setValue("industryField", ind, { shouldValidate: true }); setIndustryDropdownOpen(false); }}
                            className={`w-full text-left px-3 py-2 font-['Public_Sans'] text-base hover:bg-gray-50 flex items-center justify-between ${watchedIndustry === ind ? "bg-[#fafafa] font-medium" : "text-[#181d27]"}`}
                          >
                            {ind}
                            {watchedIndustry === ind && (
                              <svg fill="none" viewBox="0 0 16 12" className="size-4 shrink-0">
                                <path d="M1 6L6 11L15 1" stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.67" />
                              </svg>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {errors.industryField && (
                    <p className="font-['Public_Sans'] text-sm text-[#d95656] leading-5">{errors.industryField.message}</p>
                  )}
                </div>

                {/* Website URL */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-['Public_Sans'] font-medium text-sm text-black leading-5">Website URL</label>
                  <div className="bg-white border border-[#d5d7da] rounded-lg shadow-[0px_1px_1px_rgba(10,13,18,0.05)]">
                    <input
                      {...register("websiteUrl")}
                      placeholder="https://website.com"
                      className="w-full px-3 py-2 text-base font-['Public_Sans'] text-[#181d27] placeholder-[#717680] outline-none bg-transparent leading-6 rounded-lg"
                    />
                  </div>
                </div>

                {/* LinkedIn Profile */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-['Public_Sans'] font-medium text-sm text-black leading-5">LinkedIn Profile</label>
                  <div className="bg-white border border-[#d5d7da] rounded-lg shadow-[0px_1px_1px_rgba(10,13,18,0.05)] flex items-stretch">
                    <div className="bg-[#efefef] px-3 py-2 rounded-tl-lg rounded-bl-lg border-r border-[#d5d7da] flex items-center shrink-0">
                      <span className="font-['Public_Sans'] text-base text-[#535862] leading-6 whitespace-nowrap">https://linkedin.com/in/</span>
                    </div>
                    <input
                      {...register("linkedinProfile")}
                      placeholder="yourprofile"
                      className="flex-1 px-3 py-2 text-base font-['Inter'] text-[#181d27] placeholder-[#717680] outline-none bg-transparent leading-6 rounded-tr-lg rounded-br-lg"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation buttons */}
            <div className="flex items-center justify-end gap-4">
              <button
                type="button"
                onClick={onBack}
                className="border border-[#ddd] flex h-10 items-center justify-center px-3.5 py-3 rounded-[50px] w-24 cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <span className="font-['Public_Sans'] font-semibold text-sm text-black leading-normal">Back</span>
              </button>
              <button
                type="submit"
                className="bg-black flex gap-2.5 h-10 items-center justify-center px-3.5 py-3 rounded-[50px] cursor-pointer hover:bg-neutral-800 transition-colors"
              >
                <span className="font-['Public_Sans'] font-semibold text-sm text-white leading-normal whitespace-nowrap">Next Step</span>
                <div className="bg-[#EEFF00] rounded-[550px] size-[26px] flex items-center justify-center shrink-0">
                  <svg fill="none" viewBox="0 0 16 16" className="size-4">
                    <path d="M12.333 8H3.333" stroke="#0E240E" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                    <path d="M8.667 12C8.667 12 12.667 9.054 12.667 8C12.667 6.946 8.667 4 8.667 4" stroke="#0E240E" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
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
