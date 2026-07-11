import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type CountryCodeOption = {
  readonly dialCode: string;
  readonly isoCode: string;
  readonly name: string;
};

export const COUNTRY_CODE_OPTIONS = [
  { dialCode: "+61", isoCode: "AU", name: "Australia" },
  { dialCode: "+55", isoCode: "BR", name: "Brazil" },
  { dialCode: "+86", isoCode: "CN", name: "China" },
  { dialCode: "+33", isoCode: "FR", name: "France" },
  { dialCode: "+49", isoCode: "DE", name: "Germany" },
  { dialCode: "+91", isoCode: "IN", name: "India" },
  { dialCode: "+62", isoCode: "ID", name: "Indonesia" },
  { dialCode: "+39", isoCode: "IT", name: "Italy" },
  { dialCode: "+81", isoCode: "JP", name: "Japan" },
  { dialCode: "+60", isoCode: "MY", name: "Malaysia" },
  { dialCode: "+52", isoCode: "MX", name: "Mexico" },
  { dialCode: "+234", isoCode: "NG", name: "Nigeria" },
  { dialCode: "+63", isoCode: "PH", name: "Philippines" },
  { dialCode: "+966", isoCode: "SA", name: "Saudi Arabia" },
  { dialCode: "+65", isoCode: "SG", name: "Singapore" },
  { dialCode: "+27", isoCode: "ZA", name: "South Africa" },
  { dialCode: "+82", isoCode: "KR", name: "South Korea" },
  { dialCode: "+34", isoCode: "ES", name: "Spain" },
  { dialCode: "+66", isoCode: "TH", name: "Thailand" },
  { dialCode: "+971", isoCode: "AE", name: "UAE" },
  { dialCode: "+44", isoCode: "GB", name: "United Kingdom" },
  { dialCode: "+1", isoCode: "US", name: "United States" },
  { dialCode: "+84", isoCode: "VN", name: "Vietnam" },
] as const satisfies readonly CountryCodeOption[];

export const DEFAULT_COUNTRY_CODE_OPTION = {
  dialCode: "+62",
  isoCode: "ID",
  name: "Indonesia",
} as const satisfies CountryCodeOption;

const DESKTOP_BREAKPOINT = 768;
const DROPDOWN_HEIGHT = 312;
const DROPDOWN_GAP = 8;

type DropdownBox = {
  readonly bottom?: number;
  readonly left: number;
  readonly maxHeight: number;
  readonly top?: number;
  readonly width: number;
};

type Props = {
  readonly selectedCountry: CountryCodeOption;
  readonly onSelect: (country: CountryCodeOption) => void;
};

function FlagImage({ isoCode }: { readonly isoCode: string }) {
  return (
    <img
      alt=""
      className="h-3.5 w-5 rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(10,13,18,0.12)]"
      src={`https://flagcdn.com/w40/${isoCode.toLowerCase()}.png`}
    />
  );
}

export function CountryCodeDropdown({ selectedCountry, onSelect }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownBox, setDropdownBox] = useState<DropdownBox>({ left: 0, maxHeight: DROPDOWN_HEIGHT, width: 0 });
  const dropdownRef = useRef<HTMLDivElement>(null);

  const updateDropdownBox = useCallback(() => {
    const field = dropdownRef.current?.parentElement;
    if (!field) return;

    const rect = field.getBoundingClientRect();
    const opensAbove = window.innerWidth < DESKTOP_BREAKPOINT;
    if (opensAbove) {
      const maxHeight = Math.min(DROPDOWN_HEIGHT, Math.max(0, rect.top - DROPDOWN_GAP * 2));
      setDropdownBox({
        left: rect.left,
        maxHeight,
        top: rect.top - DROPDOWN_GAP - maxHeight,
        width: rect.width,
      });
      return;
    }

    setDropdownBox({ left: rect.left, maxHeight: DROPDOWN_HEIGHT, top: rect.bottom + DROPDOWN_GAP, width: rect.width });
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!(event.target instanceof Node)) return;
      if (!dropdownRef.current?.contains(event.target)) setIsOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    updateDropdownBox();
    window.addEventListener("scroll", updateDropdownBox, true);
    window.addEventListener("resize", updateDropdownBox);
    return () => {
      window.removeEventListener("scroll", updateDropdownBox, true);
      window.removeEventListener("resize", updateDropdownBox);
    };
  }, [isOpen, updateDropdownBox]);

  const filteredCountries = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    if (normalizedQuery.length === 0) return COUNTRY_CODE_OPTIONS;

    return COUNTRY_CODE_OPTIONS.filter((country) =>
      country.name.toLowerCase().includes(normalizedQuery) ||
      country.isoCode.toLowerCase().includes(normalizedQuery) ||
      country.dialCode.includes(normalizedQuery)
    );
  }, [searchQuery]);

  const selectCountry = (country: CountryCodeOption) => {
    onSelect(country);
    setIsOpen(false);
    setSearchQuery("");
  };

  const openDropdown = () => {
    updateDropdownBox();
    setIsOpen((open) => !open);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={openDropdown}
        className={`flex h-full min-w-[124px] items-center gap-2 rounded-bl-lg rounded-tl-lg border-r border-[#d5d7da] bg-white px-4 py-2 transition-colors hover:bg-gray-50 ${isOpen ? "ring-1 ring-black" : ""}`}
      >
        <FlagImage isoCode={selectedCountry.isoCode} />
        <span className="font-['Public_Sans'] text-base font-normal leading-6 text-black whitespace-nowrap">{selectedCountry.dialCode}</span>
        <svg fill="none" viewBox="0 0 16 16" className={`ml-auto size-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}>
          <path d="M12 6C12 6 9.054 10 8 10C6.946 10 4 6 4 6" stroke="#A4A7AE" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
        </svg>
      </button>

      {isOpen && (
        <div
          data-country-dropdown-panel
          className="fixed z-50 flex flex-col overflow-hidden rounded-xl border border-[#d5d7da] bg-white shadow-[0_12px_24px_rgba(10,13,18,0.12)]"
          style={{ bottom: dropdownBox.bottom, left: dropdownBox.left, maxHeight: dropdownBox.maxHeight, top: dropdownBox.top, width: dropdownBox.width }}
        >
          <input
            autoFocus
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search countries..."
            className="h-14 w-full shrink-0 border-b border-[#e5e5e5] px-4 font-['Public_Sans'] text-base text-[#181d27] outline-none placeholder:text-[#8c8c8c]"
          />
          <div className="min-h-0 flex-1 overflow-y-auto py-1">
            {filteredCountries.map((country) => {
              const selected = selectedCountry.isoCode === country.isoCode;

              return (
                <button
                  key={country.isoCode}
                  type="button"
                  onClick={() => selectCountry(country)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#f3ede0] ${selected ? "bg-[#f3ede0]" : "bg-white"}`}
                >
                  <FlagImage isoCode={country.isoCode} />
                  <span className="w-7 shrink-0 font-['Public_Sans'] text-sm font-semibold leading-5 text-[#414651]">{country.isoCode}</span>
                  <span className="min-w-0 flex-1 truncate font-['Public_Sans'] text-base font-medium leading-6 text-[#414651]">{country.name}</span>
                  <span className="font-['Public_Sans'] text-base font-medium leading-6 text-[#535862]">{country.dialCode}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
