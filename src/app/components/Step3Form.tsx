import { useEffect, useState } from "react";
import svgPaths from "../../imports/Frame88/svg-na8n6gztp";
import imgBanner from "../../imports/image-9.png";
import { DEFAULT_PARTNER_BENEFIT_CATEGORY, PARTNER_BENEFIT_ITEMS_BY_CATEGORY, PARTNER_CATEGORIES, type PartnerCategoryId } from "../lib/partner-benefits";

export type Step3Data = {
  category: PartnerCategoryId;
  benefits: readonly string[];
  benefitValues: Record<string, string>;
  agreeTerms: boolean;
  agreePrivacy: boolean;
};

export type Step3InternalState = {
  selectedCategory: PartnerCategoryId | null;
  addedBenefits: readonly string[];
  benefitValues: Record<string, string>;
  agreeTerms: boolean;
  agreePrivacy: boolean;
};

type Props = {
  onBack: () => void;
  onSubmit: (data: Step3Data) => Promise<void> | void;
  previewLogoFile?: File | null;
  previewOrgName?: string;
  previewIndustry?: string;
  defaultState?: Partial<Step3InternalState>;
  isSubmitting?: boolean;
  onStateChange?: (state: Step3InternalState) => void;
  submissionError?: string | null;
};

function CategoryIcon({ id, selected }: { id: PartnerCategoryId; selected: boolean }) {
  const color = selected ? "#EEFF00" : "#584D34";
  if (id === "hotels") {
    return (
      <svg width="20" height="20" viewBox="0 0 16.3333 16.3333" fill="none">
        <path d={svgPaths.p1ed83e00} fill={color} />
        <path d={svgPaths.p3f46cd00} fill={color} />
      </svg>
    );
  }
  if (id === "cultural") {
    return (
      <svg width="20" height="20" viewBox="0 0 16.3331 16.3336" fill="none">
        <path d={svgPaths.p2c099980} fill={color} />
        <path d={svgPaths.p377a3700} fill={color} />
        <path d={svgPaths.p3e46f672} fill={color} />
        <path d={svgPaths.p37c37500} fill={color} />
        <path d={svgPaths.p16533100} fill={color} />
        <path d={svgPaths.p60a2e80} fill={color} />
        <path d={svgPaths.p1bbf7e00} fill={color} />
        <path d={svgPaths.p28435900} fill={color} />
        <path d={svgPaths.p1a6e0980} fill={color} />
      </svg>
    );
  }
  if (id === "travel") {
    return (
      <svg width="20" height="20" viewBox="0 0 14 14" fill="none">
        <g transform="translate(0.69, 0.19) scale(0.855)">
          <path d={svgPaths.p169a1080} fill={color} />
        </g>
      </svg>
    );
  }
  if (id === "restaurants") {
    return (
      <svg width="20" height="20" viewBox="0 0 9.48612 14.0003" fill="none">
        <path d={svgPaths.p4faa680} fill={color} />
        <path d={svgPaths.p19c5f5f0} fill={color} />
      </svg>
    );
  }
  if (id === "products") {
    return (
      <svg width="20" height="20" viewBox="0 0 13.4075 14" fill="none">
        <path d={svgPaths.p102e500} fill={color} />
      </svg>
    );
  }
  if (id === "lifestyle" || id === "business-services") {
    return (
      <svg width="20" height="20" viewBox="0 0 14 14" fill="none">
        <path d={svgPaths.p327fee80} fill={color} />
      </svg>
    );
  }
  return null;
}

function GreenCheckIcon() {
  return (
    <svg fill="none" viewBox="0 0 24 24" className="size-6">
      <path d="M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z" fill="#00804D" />
      <path d="M8 12.5L10.5 15L16 9" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    </svg>
  );
}

function WorksIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="size-6">
      <path d="M2 14C2 11.1911 2 9.78661 2.67412 8.77772C2.96596 8.34096 3.34096 7.96596 3.77772 7.67412C4.78661 7 6.19108 7 9 7H15C17.8089 7 19.2134 7 20.2223 7.67412C20.659 7.96596 21.034 8.34096 21.3259 8.77772C22 9.78661 22 11.1911 22 14C22 16.8089 22 18.2134 21.3259 19.2223C21.034 19.659 20.659 20.034 20.2223 20.3259C19.2134 21 17.8089 21 15 21H9C6.19108 21 4.78661 21 3.77772 20.3259C3.34096 20.034 2.96596 19.659 2.67412 19.2223C2 18.2134 2 16.8089 2 14Z" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 7C16 5.11438 16 4.17157 15.4142 3.58579C14.8284 3 13.8856 3 12 3C10.1144 3 9.17157 3 8.58579 3.58579C8 4.17157 8 5.11438 8 7" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 11L6.65197 11.202C10.0851 12.266 13.9149 12.266 17.348 11.202L18 11M12 12V14" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Step3Form({ onBack, onSubmit, previewLogoFile, previewOrgName, previewIndustry, defaultState, isSubmitting = false, onStateChange, submissionError }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<PartnerCategoryId | null>(defaultState?.selectedCategory ?? null);
  const [addedBenefits, setAddedBenefits] = useState<string[]>([...(defaultState?.addedBenefits ?? [])]);
  const [benefitValues, setBenefitValues] = useState<Record<string, string>>(defaultState?.benefitValues ?? {});
  const [benefitAccordionOpen, setBenefitAccordionOpen] = useState((defaultState?.addedBenefits?.length ?? 0) > 0);
  const [agreeTerms, setAgreeTerms] = useState(defaultState?.agreeTerms ?? false);
  const [agreePrivacy, setAgreePrivacy] = useState(defaultState?.agreePrivacy ?? false);
  const [showErrors, setShowErrors] = useState(false);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!previewLogoFile) {
      setLogoPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(previewLogoFile);
    setLogoPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [previewLogoFile]);

  useEffect(() => {
    onStateChange?.({ selectedCategory, addedBenefits, benefitValues, agreeTerms, agreePrivacy });
  }, [selectedCategory, addedBenefits, benefitValues, agreeTerms, agreePrivacy]); // eslint-disable-line react-hooks/exhaustive-deps

  const categoryError = showErrors && selectedCategory === null;
  const benefitError = showErrors && addedBenefits.length === 0;
  const checkboxError = showErrors && (!agreeTerms || !agreePrivacy);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowErrors(true);
    if (selectedCategory === null || addedBenefits.length === 0 || !agreeTerms || !agreePrivacy) return;
    void onSubmit({ category: selectedCategory, benefits: addedBenefits, benefitValues, agreeTerms, agreePrivacy });
  };

  const benefitItems = PARTNER_BENEFIT_ITEMS_BY_CATEGORY[selectedCategory ?? DEFAULT_PARTNER_BENEFIT_CATEGORY];

  const toggleCategory = (id: PartnerCategoryId) => {
    setSelectedCategory((prev) => (prev === id ? null : id));
    setAddedBenefits([]);
    setBenefitValues({});
    setBenefitAccordionOpen(false);
  };

  const addBenefit = (id: string) => {
    setAddedBenefits((prev) => [...prev, id]);
    const benefit = benefitItems.find((item) => item.id === id);
    const defaultValue = benefit && "defaultValue" in benefit ? benefit.defaultValue : undefined;
    if (defaultValue) {
      setBenefitValues((prev) => ({ ...prev, [id]: defaultValue }));
    }
    setBenefitAccordionOpen(true);
  };

  const removeBenefit = (id: string) => {
    const next = addedBenefits.filter((b) => b !== id);
    setAddedBenefits(next);
    if (next.length === 0) setBenefitAccordionOpen(false);
    setBenefitValues((prev) => {
      const n = { ...prev };
      delete n[id];
      return n;
    });
  };

  const addedBenefitItems = benefitItems.filter((b) => addedBenefits.includes(b.id));
  const remainingBenefits = benefitItems.filter((b) => !addedBenefits.includes(b.id));

  return (
    <div className="xl:bg-[#f3ede0] xl:rounded-2xl flex flex-col xl:flex-row w-full xl:min-h-[852px]">
      {/* Sidebar — desktop only */}
      <div className="hidden xl:flex w-[348px] flex-col gap-10 px-6 py-10 shrink-0">
        {/* Stepper */}
        <div className="flex flex-col">
          {/* Step 1 - completed */}
          <div className="flex gap-3 items-start w-[300px]">
            <div className="shrink-0 flex flex-col items-center self-stretch">
              <div className="overflow-clip relative rounded-[10px] shrink-0 size-12 flex items-center justify-center">
                <GreenCheckIcon />
              </div>
              <div className="bg-[#d9d0bc] flex-1 min-h-px rounded-sm w-0.5 mt-1" />
            </div>
            <div className="flex-1 flex flex-col pb-6 pt-1 text-sm leading-5">
              <p className="font-['Public_Sans'] font-semibold text-black">Contact Info</p>
              <p className="font-['Public_Sans'] font-normal text-[#535862]">How can we reach you?</p>
            </div>
          </div>

          {/* Step 2 - completed */}
          <div className="flex gap-3 items-start w-[300px]">
            <div className="shrink-0 flex flex-col items-center self-stretch">
              <div className="overflow-clip relative rounded-[10px] shrink-0 size-12 flex items-center justify-center">
                <GreenCheckIcon />
              </div>
              <div className="bg-[#d9d0bc] flex-1 min-h-px rounded-sm w-0.5 mt-1" />
            </div>
            <div className="flex-1 flex flex-col pb-6 pt-1 text-sm leading-5">
              <p className="font-['Public_Sans'] font-semibold text-black">Company Info</p>
              <p className="font-['Public_Sans'] font-normal text-[#535862]">Tell us about your organization</p>
            </div>
          </div>

          {/* Step 3 - active */}
          <div className="flex gap-3 items-start w-[300px]">
            <div className="shrink-0 flex flex-col items-center self-stretch">
              <div className="rounded-[10px] size-12 bg-white shadow-[inset_0px_0px_0px_1px_rgba(10,13,18,0.18),inset_0px_-2px_0px_0px_rgba(10,13,18,0.05)] border border-[#e9eaeb] flex items-center justify-center shrink-0">
                <WorksIcon />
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

          <div className="flex flex-col isolate overflow-clip relative rounded-2xl">
            {/* Layer z-[2]: banner + avatar */}
            <div className="mb-[-24px] relative shrink-0 w-full z-[2] flex flex-col">
              {/* Banner */}
              <div
                className="h-[120px] mb-[-24px] relative shrink-0 w-full overflow-hidden"
                style={{ backgroundImage: "linear-gradient(135deg, #060606 0%, #272700 65%, #eeff00 140%)" }}
              >
                <div className="flex flex-row justify-end overflow-clip rounded-[inherit] size-full">
                  <div className="flex gap-1 items-start justify-end p-4">
                    <span className="backdrop-blur-[77.1px] bg-[rgba(238,255,0,0.25)] border border-[rgba(255,255,255,0.45)] flex items-center justify-center px-3 rounded-full font-['Public_Sans'] font-semibold text-xs text-white leading-7 whitespace-nowrap">
                      New Partner
                    </span>
                    {(previewIndustry || selectedCategory) && (
                      <span className="backdrop-blur-[77.1px] bg-[rgba(255,255,255,0.25)] border border-[rgba(255,255,255,0.45)] flex items-center justify-center px-3 rounded-full font-['Public_Sans'] font-semibold text-xs text-white leading-7 whitespace-nowrap">
                        {previewIndustry
                          ? previewIndustry.split(" ")[0]
                          : PARTNER_CATEGORIES.find((c) => c.id === selectedCategory)?.label.split(" ")[0]}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Avatar */}
              <div className="flex items-center px-4 relative shrink-0">
                <div className="relative rounded-full shrink-0 size-12 bg-white border border-[#ddd] flex items-center justify-center overflow-hidden">
                  {logoPreviewUrl ? (
                    <img
                      alt="organization logo"
                      className="absolute inset-0 size-full rounded-full object-cover"
                      src={logoPreviewUrl}
                    />
                  ) : (
                    <svg fill="none" viewBox="0 0 24 24" className="size-6 text-[#b0b0b0]">
                      <path d="M3 21h18M3 7v14M21 7v14M6 11h2m-2 4h2m8-4h2m-2 4h2M9 21v-4a3 3 0 0 1 6 0v4M3 7l9-4 9 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
              </div>
            </div>

            {/* Layer z-[1]: white body */}
            <div className="flex flex-col isolate overflow-clip relative shrink-0 w-full z-[1]">
              <div className="bg-white relative shrink-0 w-full">
                <div aria-hidden className="absolute border border-[#ddd] border-solid inset-0 pointer-events-none" />
                <div className="flex flex-col gap-3 items-start pb-4 pt-8 px-4">
                  <div className="flex flex-col items-start">
                    <p className="font-['Public_Sans'] font-semibold text-base text-[#181d27] leading-[30px]">
                      {previewOrgName || <span className="text-[#b0b0b0]">Organization Name</span>}
                    </p>
                    <p className="font-['Public_Sans'] font-normal text-sm text-[#535862] leading-6">Partner since 2026</p>
                  </div>
                  <p className="font-['Public_Sans'] font-normal text-[13px] leading-[1.3] w-full text-black">
                    Your organization's story and mission will appear here — share what drives your work and the impact you're creating across the Caribbean.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form area */}
      <div className="xl:flex-1 xl:min-w-0 xl:p-4">
        <div className="bg-white rounded-2xl shadow-[0px_4px_2px_rgba(0,0,0,0.05)] flex flex-col p-6 xl:p-10 xl:min-h-[820px]">
          <form onSubmit={handleFormSubmit} className="flex flex-col flex-1 justify-between gap-10 xl:gap-12">
            {/* Content */}
            <div className="flex flex-col gap-8 xl:gap-10">
              <p className="font-['Instrument_Serif'] leading-[1.119] text-[28px] xl:text-[40px] text-black">Benefits</p>

              <div className="flex flex-col gap-6">
                {/* Business Category — single select */}
                <div className="flex flex-col gap-4">
                  <p className="font-['Public_Sans'] font-medium leading-5 text-base text-black">Select the Category that best describes your Business</p>
                  <div className="flex flex-wrap gap-3">
                    {PARTNER_CATEGORIES.map((cat) => {
                      const selected = selectedCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleCategory(cat.id)}
                          className={`flex gap-1 items-center overflow-clip p-2 rounded-[12px] shrink-0 transition-colors cursor-pointer ${
                            selected ? "bg-black" : "bg-[#f3ede0] hover:bg-[#e8dece]"
                          }`}
                        >
                          <div className="shrink-0 size-5 flex items-center justify-center">
                            <CategoryIcon id={cat.id} selected={selected} />
                          </div>
                          <span
                            className={`font-['Public_Sans'] font-medium leading-[1.29] text-[14px] whitespace-nowrap ${
                              selected ? "text-[#EEFF00]" : "text-black"
                            }`}
                          >
                            {cat.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {categoryError && (
                    <p className="font-['Public_Sans'] font-normal leading-5 text-[#d95656] text-[14px]">
                      Please choose business category
                    </p>
                  )}
                </div>

                {/* Your Benefit Offer */}
                <div className="flex flex-col gap-2">
                  {/* Accordion container — outer wrapper clips both white card + beige chips */}
                  <div className="bg-[#f3ede0] rounded-[16px] overflow-clip flex flex-col w-full">

                    {/* White card — header + (conditionally) added benefits */}
                    <div className="bg-white relative rounded-[16px] w-full shrink-0">
                      <div aria-hidden className="absolute border border-[#ddd] border-solid inset-0 pointer-events-none rounded-[16px]" />
                      <div className="flex flex-col gap-4 p-4">
                        {/* Header row */}
                        <button
                          type="button"
                          onClick={() => setBenefitAccordionOpen((o) => !o)}
                          className="flex items-center justify-between w-full cursor-pointer"
                        >
                          <p className="font-['Public_Sans'] font-medium leading-5 text-base text-black">Your Benefit Offer</p>
                          <div
                            className={`size-4 flex items-center justify-center transition-transform duration-200 ${
                              benefitAccordionOpen ? "" : "-rotate-90"
                            }`}
                          >
                            <svg fill="none" viewBox="0 0 16 16" className="size-4">
                              <path d={svgPaths.p35769e00} stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                            </svg>
                          </div>
                        </button>

                        {/* Added benefits — only when accordion is open */}
                        {benefitAccordionOpen && addedBenefitItems.length > 0 && (
                          <>
                            <div className="h-px bg-[#ddd] w-full" />
                            <div className="flex flex-col gap-2">
                              {addedBenefitItems.map((benefit) => (
                                <div key={benefit.id} className="bg-[#f6f8ed] rounded-[8px] p-2 flex flex-col gap-1.5">
                                  {benefit.hasInput ? (
                                    <>
                                      <div className="flex items-center justify-between gap-2">
                                        <div className="flex gap-1 items-center min-w-0">
                                          <p className="font-['Public_Sans'] font-medium leading-5 text-[14px] text-black whitespace-nowrap shrink-0">
                                            {benefit.label}
                                          </p>
                                          {"hint" in benefit && typeof benefit.hint === "string" && benefit.hint.length > 0 ? (
                                            <p className="font-['Public_Sans'] italic font-normal text-[#5e5e5e] text-[12px] whitespace-nowrap truncate">
                                              {benefit.hint}
                                            </p>
                                          ) : null}
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => removeBenefit(benefit.id)}
                                          className="size-5 rounded-[50px] flex items-center justify-center cursor-pointer hover:bg-[#e0d9c9] shrink-0"
                                        >
                                          <svg fill="none" viewBox="0 0 14 14" className="size-3.5">
                                            <path d="M11.0845 7.00117H2.91666" stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                                          </svg>
                                        </button>
                                      </div>
                                      <div className="bg-white rounded-[8px] border border-[#d5d7da] shadow-[0px_1px_1px_rgba(10,13,18,0.05)]">
                                        <input
                                          type="text"
                                          value={benefitValues[benefit.id] ?? ""}
                                          onChange={(e) =>
                                            setBenefitValues((prev) => ({ ...prev, [benefit.id]: e.target.value }))
                                          }
                                          placeholder={benefit.placeholder}
                                          className="w-full px-3 py-2 text-[14px] font-['Public_Sans'] font-normal text-[#181d27] placeholder-[#717680] outline-none bg-transparent leading-6"
                                        />
                                      </div>
                                    </>
                                  ) : (
                                    <div className="flex items-center justify-between">
                                      <p className="font-['Public_Sans'] font-medium leading-5 text-[14px] text-black">
                                        {benefit.label}
                                      </p>
                                      <button
                                        type="button"
                                        onClick={() => removeBenefit(benefit.id)}
                                        className="size-5 rounded-[50px] flex items-center justify-center cursor-pointer hover:bg-[#e0d9c9] shrink-0"
                                      >
                                        <svg fill="none" viewBox="0 0 14 14" className="size-3.5">
                                          <path d="M11.0845 7.00117H2.91666" stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                                        </svg>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Available benefit chips — ALWAYS visible */}
                    {remainingBenefits.length > 0 && (
                      <div className="w-full">
                        <div className="flex flex-wrap gap-2 p-4">
                          {remainingBenefits.map((benefit) => (
                            <button
                              key={benefit.id}
                              type="button"
                              onClick={() => addBenefit(benefit.id)}
                              className="bg-white flex max-w-full min-w-0 gap-2 items-start p-2 rounded-[20px] cursor-pointer hover:bg-gray-50 transition-colors"
                            >
                              <div className="bg-[#dfd4bb] rounded-[50px] shrink-0 size-5 flex items-center justify-center">
                                <svg fill="none" viewBox="0 0 14 14" className="size-3.5">
                                  <path d="M7.00049 2.91699V11.0848" stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                                  <path d="M11.0845 7.00117H2.91666" stroke="black" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                                </svg>
                              </div>
                              <p className="min-w-0 flex-1 font-['Public_Sans'] font-medium leading-[1.29] text-[12px] text-black text-left whitespace-normal break-words">
                                {benefit.label}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {benefitError && (
                    <p className="font-['Public_Sans'] font-normal leading-5 text-[#d95656] text-[14px]">
                      Please choose your benefit offer
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom: checkboxes + buttons */}
            <div className="flex flex-col gap-6">
              {/* Checkboxes */}
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setAgreeTerms((v) => !v)}
                  className="flex gap-2 items-center cursor-pointer w-fit"
                >
                  <div className="shrink-0 size-4">
                    {agreeTerms ? (
                      <svg fill="none" viewBox="0 0 16 16">
                        <path d="M14.6668 7.99967C14.6668 4.31777 11.682 1.33301 8.00016 1.33301C4.31826 1.33301 1.3335 4.31777 1.3335 7.99967C1.3335 11.6815 4.31826 14.6663 8.00016 14.6663C11.682 14.6663 14.6668 11.6815 14.6668 7.99967Z" fill="#00804D" />
                        <path d="M5.33333 8.33333L7 10L10.6667 6" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                      </svg>
                    ) : (
                      <svg fill="none" viewBox="0 0 16 16">
                        <path d="M8.00049 1.83301C11.4061 1.83318 14.1665 4.59435 14.1665 8C14.1663 11.4055 11.406 14.1658 8.00049 14.166C4.59484 14.166 1.83367 11.4056 1.8335 8C1.8335 4.59424 4.59473 1.83301 8.00049 1.83301Z" stroke="#DDDDDD" />
                      </svg>
                    )}
                  </div>
                  <p className="font-['Public_Sans'] font-normal text-[#505050] text-[12px] leading-normal text-left">
                    I agree to the Partnership{" "}
                    <span className="font-semibold underline decoration-solid">Agreement and Terms of Service</span>
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setAgreePrivacy((v) => !v)}
                  className="flex gap-2 items-center cursor-pointer w-fit"
                >
                  <div className="shrink-0 size-4">
                    {agreePrivacy ? (
                      <svg fill="none" viewBox="0 0 16 16">
                        <path d="M14.6668 7.99967C14.6668 4.31777 11.682 1.33301 8.00016 1.33301C4.31826 1.33301 1.3335 4.31777 1.3335 7.99967C1.3335 11.6815 4.31826 14.6663 8.00016 14.6663C11.682 14.6663 14.6668 11.6815 14.6668 7.99967Z" fill="#00804D" />
                        <path d="M5.33333 8.33333L7 10L10.6667 6" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                      </svg>
                    ) : (
                      <svg fill="none" viewBox="0 0 16 16">
                        <path d="M8.00049 1.83301C11.4061 1.83318 14.1665 4.59435 14.1665 8C14.1663 11.4055 11.406 14.1658 8.00049 14.166C4.59484 14.166 1.83367 11.4056 1.8335 8C1.8335 4.59424 4.59473 1.83301 8.00049 1.83301Z" stroke="#DDDDDD" />
                      </svg>
                    )}
                  </div>
                  <p className="font-['Public_Sans'] font-normal text-[#505050] text-[12px] leading-normal text-left">
                    I agree to the Privacy Policy
                  </p>
                </button>

                {checkboxError && (
                  <p className="font-['Public_Sans'] font-normal text-[#d95656] text-[12px] leading-5">
                    You have to agree to Partnership Agreement and Terms of Service and Privacy Policy
                  </p>
                )}
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-4">
                <button
                  type="button"
                  onClick={onBack}
                  className="flex h-10 items-center justify-center px-3.5 py-3 rounded-[50px] relative cursor-pointer hover:bg-gray-50 transition-colors w-24"
                >
                  <div aria-hidden className="absolute border border-[#ddd] border-solid inset-0 pointer-events-none rounded-[50px]" />
                  <span className="font-['Public_Sans'] font-semibold leading-normal text-[14px] text-black">Back</span>
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-black flex gap-2.5 h-10 items-center justify-center px-3.5 py-3 rounded-[50px] cursor-pointer hover:bg-neutral-800 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="font-['Public_Sans'] font-semibold text-[14px] text-white leading-normal whitespace-nowrap">
                    {isSubmitting ? "Submitting..." : "Submit Application"}
                  </span>
                  <div className="bg-[#EEFF00] rounded-[550px] size-[26px] flex items-center justify-center shrink-0">
                    <svg fill="none" viewBox="0 0 16 16" className="size-4">
                      <path d="M12.333 8H3.333" stroke="#0E240E" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                      <path d={svgPaths.p638bf80} stroke="#0E240E" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                    </svg>
                  </div>
                </button>
              </div>
              {submissionError && (
                <p className="font-['Public_Sans'] font-normal text-[#d95656] text-[12px] leading-5 text-right">
                  {submissionError}
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
