import { useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import svgPaths from "../../imports/Success/svg-o51vsaqfqt";

const CONFETTI_COLORS = ["#FFD900", "#FFFFED", "#EEFF00", "#FFFFED", "#FDFDB9", "#EEFF00"];
const SITE_URL = "https://islandinnovators.org";

function SuccessMotionStyles() {
  return (
    <style>{`
      @keyframes ssn-success-fade-in {
        from {
          opacity: 0;
          transform: translate3d(0, 18px, 0) scale(0.985);
          filter: blur(5px);
        }
        to {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
          filter: blur(0);
        }
      }

      .ssn-success-enter {
        animation: ssn-success-fade-in 760ms cubic-bezier(0.16, 1, 0.3, 1) both;
        will-change: opacity, transform, filter;
      }

      .ssn-success-enter > * {
        animation: ssn-success-fade-in 680ms cubic-bezier(0.16, 1, 0.3, 1) both;
      }

      .ssn-success-enter > :nth-child(1) { animation-delay: 80ms; }
      .ssn-success-enter > :nth-child(2) { animation-delay: 170ms; }
      .ssn-success-enter > :nth-child(3) { animation-delay: 260ms; }
      .ssn-success-enter > :nth-child(4) { animation-delay: 350ms; }

      @media (prefers-reduced-motion: reduce) {
        .ssn-success-enter,
        .ssn-success-enter > * {
          animation: none;
          opacity: 1;
          transform: none;
          filter: none;
        }
      }
    `}</style>
  );
}

function Confetti() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const fire = confetti.create(canvas, {
      disableForReducedMotion: true,
      resize: true,
      useWorker: true,
    });

    const baseOptions: confetti.Options = {
      colors: CONFETTI_COLORS,
      decay: 0.91,
      disableForReducedMotion: true,
      gravity: 0.92,
      scalar: 0.95,
      ticks: 260,
      zIndex: 20,
    };

    const bursts: Array<{ readonly delay: number; readonly options: confetti.Options }> = [
      {
        delay: 80,
        options: { ...baseOptions, angle: 60, origin: { x: 0.05, y: 0.42 }, particleCount: 70, spread: 70, startVelocity: 54 },
      },
      {
        delay: 80,
        options: { ...baseOptions, angle: 120, origin: { x: 0.95, y: 0.42 }, particleCount: 70, spread: 70, startVelocity: 54 },
      },
      {
        delay: 240,
        options: { ...baseOptions, angle: 90, origin: { x: 0.5, y: 0.28 }, particleCount: 46, spread: 95, startVelocity: 42 },
      },
      {
        delay: 620,
        options: { ...baseOptions, angle: 75, origin: { x: 0.28, y: 0.34 }, particleCount: 32, spread: 55, startVelocity: 35 },
      },
      {
        delay: 620,
        options: { ...baseOptions, angle: 105, origin: { x: 0.72, y: 0.34 }, particleCount: 32, spread: 55, startVelocity: 35 },
      },
    ];

    const timers = bursts.map(({ delay, options }) => window.setTimeout(() => fire(options), delay));

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      fire.reset();
    };
  }, []);

  return (
    <canvas
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none size-full"
      ref={canvasRef}
      style={{ zIndex: 5 }}
    />
  );
}

function ConcentricCircles() {
  // The circle group's topmost visible arc equals exactly the group's top edge
  // (largest circle r=1026.5, center at group_top + 1026.5, arc top = group_top)
  // Setting top: 50vh means the outermost arc starts at the viewport midpoint,
  // so circles are only visible in the bottom half of the screen.
  return (
    <div
      className="absolute w-[2052px] h-[2053px] pointer-events-none"
      style={{ left: "calc(50% - 1026px)", top: "50vh" }}
    >
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 2052 2053">
        <circle cx="1026" cy="1026.5" r="506.486" stroke="white" strokeOpacity="0.12" />
        <circle cx="1026.5" cy="1026.5" r="658" stroke="white" strokeOpacity="0.12" />
        <circle cx="1026" cy="1026.5" r="893" stroke="white" strokeOpacity="0.12" />
        <path d={svgPaths.p2aa7f300} stroke="white" strokeOpacity="0.12" />
        <circle cx="1026.5" cy="1026.5" r="782" stroke="white" strokeOpacity="0.12" />
      </svg>
    </div>
  );
}

function YellowGlow() {
  return (
    <div className="absolute -translate-x-1/2 bottom-[-521px] h-[470px] left-1/2 w-[1004px] pointer-events-none">
      <div className="absolute inset-[-58.17%_-27.23%]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1550.8 1016.8">
          <g filter="url(#filter_success_glow)">
            <ellipse cx="775.4" cy="508.4" fill="#EEFF00" rx="502" ry="235" />
          </g>
          <defs>
            <filter colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" height="1016.8" id="filter_success_glow" width="1550.8" x="0" y="0">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend in="SourceGraphic" in2="BackgroundImageFix" mode="normal" result="shape" />
              <feGaussianBlur result="effect1_foregroundBlur" stdDeviation="136.7" />
            </filter>
          </defs>
        </svg>
      </div>
    </div>
  );
}

function GlowDot({ id }: { id: string }) {
  return (
    <div className="relative shrink-0 size-2">
      <div className="absolute inset-[-200%]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 40 40">
          <g filter={`url(#${id})`}>
            <circle cx="20" cy="20" fill="#EEFF00" r="4" />
          </g>
          <defs>
            <filter colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" height="40" id={id} width="40" x="0" y="0">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feColorMatrix in="SourceAlpha" result="hardAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
              <feOffset />
              <feGaussianBlur stdDeviation="8" />
              <feComposite in2="hardAlpha" operator="out" />
              <feColorMatrix type="matrix" values="0 0 0 0 0.756863 0 0 0 0 0.913725 0 0 0 0 0.0313726 0 0 0 1 0" />
              <feBlend in2="BackgroundImageFix" mode="normal" result="effect1_dropShadow" />
              <feBlend in="SourceGraphic" in2="effect1_dropShadow" mode="normal" result="shape" />
            </filter>
          </defs>
        </svg>
      </div>
    </div>
  );
}

const TIMELINE_ITEMS = [
  { id: "dot_2", title: "Status Update", description: "Your application status will be updated to your email" },
  { id: "dot_3", title: "Onboarding", description: "We'll be in touch with you for welcoming call" },
];

function Timeline() {
  return (
    <div className="flex flex-col w-full">
      {TIMELINE_ITEMS.map((item, index) => {
        const isFirst = index === 0;
        const isLast = index === TIMELINE_ITEMS.length - 1;
        return (
          <div key={item.id} className="flex gap-6 items-stretch">
            {/* Left rail: continuous line through dots */}
            <div className="flex flex-col items-center shrink-0 w-2">
              {/* Line above dot (hidden for first item) */}
              <div className={`w-px flex-none ${isFirst ? "h-5 invisible" : "h-5 bg-[#4B4542]"}`} />
              <GlowDot id={item.id} />
              {/* Line below dot (hidden for last item) */}
              <div className={`w-px flex-1 min-h-[16px] ${isLast ? "invisible" : "bg-[#4B4542]"}`} />
            </div>
            {/* Content */}
            <div className="flex-1 min-w-0 flex flex-col gap-4 py-5">
              <p className="font-['Public_Sans'] font-semibold text-sm text-white uppercase whitespace-nowrap">
                {item.title}
              </p>
              <p className="font-['Public_Sans'] font-normal text-base text-[#a6a6a6]">
                {item.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function NextStepsCard({ onBackToHome }: { onBackToHome?: () => void }) {
  return (
    <div className="relative rounded-2xl shrink-0 w-full md:w-[512px]">
      {/* Gradient background clipped to rounded corners */}
      <div className="bg-gradient-to-b from-[#26211e] from-[35%] to-black rounded-2xl overflow-hidden w-full">
        {/* Inner content — overflow-hidden clips the yellow top glow at card boundary */}
        <div className="relative flex flex-col gap-6 items-center p-6 w-full overflow-hidden">
          {/* Yellow top glow — positioned above card top, clipped by overflow-hidden */}
          <div className="absolute h-12 w-[393px] top-[-33.5px] left-1/2 -translate-x-1/2 pointer-events-none">
            <div className="absolute inset-[-242.29%_-29.59%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 625.6 280.6">
                <g filter="url(#filter_card_glow)" opacity="0.69">
                  <ellipse cx="312.8" cy="140.3" fill="#EEFF00" rx="196.5" ry="24" />
                </g>
                <defs>
                  <filter colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" height="280.6" id="filter_card_glow" width="625.6" x="0" y="0">
                    <feFlood floodOpacity="0" result="BackgroundImageFix" />
                    <feBlend in="SourceGraphic" in2="BackgroundImageFix" mode="normal" result="shape" />
                    <feGaussianBlur result="effect1_foregroundBlur" stdDeviation="58.15" />
                  </filter>
                </defs>
              </svg>
            </div>
          </div>

          <p className="font-['Public_Sans'] font-semibold text-2xl text-white whitespace-nowrap">Next Steps</p>
          <Timeline />

          {/* Back to Home button */}
          <button
            onClick={onBackToHome}
            className="bg-[#eeff00] flex gap-2.5 items-center justify-center px-5 py-3 rounded-[50px] shrink-0 cursor-pointer hover:bg-[#e0f000] transition-colors"
          >
            <span className="font-['Public_Sans'] font-semibold text-base text-black whitespace-nowrap">Back to Home</span>
            <div className="bg-black rounded-full shrink-0 size-[26px] flex items-center justify-center">
              <svg fill="none" viewBox="0 0 16 16" className="size-4">
                <path d="M12.333 8H3.333" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                <path d={svgPaths.p638bf80} stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
              </svg>
            </div>
          </button>
          <div className="flex items-center gap-3">
            <span className="font-['Public_Sans'] text-xs text-[#a6a6a6]">Share</span>
            <a aria-label="Share on LinkedIn" className="font-['Public_Sans'] text-xs font-semibold text-[#eeff00] underline" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(SITE_URL)}`} rel="noreferrer" target="_blank">LinkedIn</a>
            <a aria-label="Share on X" className="font-['Public_Sans'] text-xs font-semibold text-[#eeff00] underline" href={`https://x.com/intent/post?url=${encodeURIComponent(SITE_URL)}`} rel="noreferrer" target="_blank">X</a>
            <a aria-label="Share by email" className="font-['Public_Sans'] text-xs font-semibold text-[#eeff00] underline" href={`mailto:?subject=${encodeURIComponent("Island Innovators")}&body=${encodeURIComponent(SITE_URL)}`}>Email</a>
          </div>
        </div>
      </div>

      {/* Border + yellow shadow overlay — on top, outside overflow-hidden */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none rounded-2xl border border-[#4b4542]"
        style={{ boxShadow: "0px 10px 24.9px 0px rgba(238,255,0,0.19)" }}
      />
    </div>
  );
}

type Props = {
  onBackToHome?: () => void;
};

export function SuccessScreen({ onBackToHome }: Props) {
  return (
    <div className="bg-[#060606] min-h-screen w-full relative overflow-hidden flex items-center justify-center">
      <SuccessMotionStyles />
      <Confetti />

      {/* Decorative concentric circles — centered horizontally, anchored below viewport */}
      <ConcentricCircles />

      {/* Yellow glow — bottom center */}
      <YellowGlow />

      {/* Main content */}
      <div className="relative z-10 flex items-center justify-center w-full py-12 md:py-20">
        <div className="ssn-success-enter flex flex-col gap-10 md:gap-16 items-center w-full md:w-[835px] max-w-full px-6">
          {/* Logo + Heading + Subtitle */}
          <div className="flex flex-col gap-4 md:gap-6 items-center w-full">
            {/* Logo */}
            <div className="h-[37px] relative shrink-0 w-[165px]">
              <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 165 37">
                <path d={svgPaths.p31bf5071} fill="#EEFF00" />
                <path d={svgPaths.p7b60600} fill="white" />
              </svg>
            </div>

            {/* Heading with yellow underline accent */}
            <div className="relative w-full">
              <p className="font-['Instrument_Serif'] leading-[1.119] text-[32px] md:text-[64px] text-center text-white w-full">
                Application Received
              </p>
              {/* Underline accent — desktop only (fixed pixel position won't work at 32px) */}
              <div className="hidden md:block absolute bottom-0 left-[21.98%] h-[5px] w-[54.85%]">
                <div className="absolute inset-[-20%_-0.29%_-20%_-0.22%]">
                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 460.328 7.00002">
                    <path d={svgPaths.p3b6ebf00} stroke="#EAFF00" strokeLinecap="round" strokeWidth="2" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Subtitle */}
            <div className="font-['Public_Sans'] font-normal text-[#6d6d6d] text-[13px] md:text-base text-center">
              <p>Your application has been securely saved.</p>
            </div>
          </div>

          {/* Next Steps card */}
          <NextStepsCard onBackToHome={onBackToHome ?? (() => { window.location.assign(SITE_URL); })} />
        </div>
      </div>
    </div>
  );
}
