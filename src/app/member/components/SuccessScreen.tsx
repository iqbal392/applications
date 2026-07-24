"use client";

import { useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import Link from "next/link";

import success2Svg from "../../imports/Success-1/svg-3qjdb2veeq";
import svgPaths from "../../imports/Step1Empty/svg-2j8z08r69k";

const CONFETTI_COLORS = ["#FFD900", "#FFFFED", "#EEFF00", "#FFFFED", "#FDFDB9", "#EEFF00"];
const SITE_URL = "https://islandinnovators.org";

function SocialShares() {
  return (
    <div className="flex items-center gap-3">
      <span className="font-['Public_Sans'] text-xs text-[#a6a6a6]">Share</span>
      <a className="font-['Public_Sans'] text-xs font-semibold text-[#eeff00] underline" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(SITE_URL)}`} rel="noreferrer" target="_blank">LinkedIn</a>
      <a className="font-['Public_Sans'] text-xs font-semibold text-[#eeff00] underline" href={`https://x.com/intent/post?url=${encodeURIComponent(SITE_URL)}`} rel="noreferrer" target="_blank">X</a>
      <a className="font-['Public_Sans'] text-xs font-semibold text-[#eeff00] underline" href={`mailto:?subject=${encodeURIComponent("Island Innovators")}&body=${encodeURIComponent(SITE_URL)}`}>Email</a>
    </div>
  );
}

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

/* ─── Shared elements ─────────────────────────────────────── */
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

/* ─── Confetti overlay ────────────────────────────────────── */
function Confetti() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const fire = confetti.create(canvas, {
      resize: true,
      useWorker: true,
      disableForReducedMotion: true,
    });

    const baseOptions: confetti.Options = {
      colors: CONFETTI_COLORS,
      decay: 0.91,
      gravity: 0.92,
      scalar: 0.95,
      ticks: 260,
      zIndex: 20,
      disableForReducedMotion: true,
    };

    const bursts: Array<{ delay: number; options: confetti.Options }> = [
      {
        delay: 80,
        options: {
          ...baseOptions,
          particleCount: 70,
          angle: 60,
          spread: 70,
          startVelocity: 54,
          origin: { x: 0.05, y: 0.42 },
        },
      },
      {
        delay: 80,
        options: {
          ...baseOptions,
          particleCount: 70,
          angle: 120,
          spread: 70,
          startVelocity: 54,
          origin: { x: 0.95, y: 0.42 },
        },
      },
      {
        delay: 240,
        options: {
          ...baseOptions,
          particleCount: 46,
          angle: 90,
          spread: 95,
          startVelocity: 42,
          origin: { x: 0.5, y: 0.28 },
        },
      },
      {
        delay: 620,
        options: {
          ...baseOptions,
          particleCount: 32,
          angle: 75,
          spread: 55,
          startVelocity: 35,
          origin: { x: 0.28, y: 0.34 },
        },
      },
      {
        delay: 620,
        options: {
          ...baseOptions,
          particleCount: 32,
          angle: 105,
          spread: 55,
          startVelocity: 35,
          origin: { x: 0.72, y: 0.34 },
        },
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

function SuccessCopy({ align = "center", size = "desktop" }: { align?: "left" | "center"; size?: "mobile" | "desktop" }) {
  return (
    <div
      className={size === "desktop" ? "text-center whitespace-pre-wrap" : undefined}
      style={{
        fontFamily: "'Public Sans', sans-serif",
        fontSize: size === "desktop" ? 16 : 13,
        color: "#6d6d6d",
        lineHeight: 0,
        textAlign: align,
        width: size === "desktop" ? 740 : undefined,
      }}
    >
      <p style={{ lineHeight: "normal" }}>Your application has been securely saved.</p>
    </div>
  );
}

/* ─── Mobile Success Screen ──────────────────────────────── */
function MobileSuccess() {
  return (
    <div className="bg-[#060606] flex flex-col items-center overflow-clip pb-[36px] pt-[52px] px-[24px] w-full min-h-screen relative">
      <SuccessMotionStyles />
      <Confetti />
      <div className="ssn-success-enter flex flex-col gap-[24px] items-center text-center w-full max-w-[342px] relative z-10">
        <Logo />
        <p style={{ fontFamily: "'Instrument Serif', serif", fontSize: 32, color: "white", lineHeight: "normal", textAlign: "center" }}>
          Application Received.
        </p>
        <SuccessCopy align="left" size="mobile" />
        <SocialShares />
        <Link className="underline font-semibold text-white cursor-pointer" href={SITE_URL} style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 14 }}>
          Return to Island Innovators Home
        </Link>
      </div>
    </div>
  );
}

/* ─── Desktop Success Screen ─────────────────────────────── */
function DesktopSuccess() {
  return (
    <div className="bg-white relative size-full min-h-screen">
      {/* Dark panel */}
      <div className="absolute bg-[#060606] flex flex-col gap-[48px] items-start justify-center inset-0 px-[48px] py-[120px] overflow-clip">
        {/* Circle rings */}
        <div className="absolute pointer-events-none" style={{ height: 2053, left: "50%", top: 610, transform: "translateX(-50%)", width: 2052 }}>
          <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 2052 2053">
            <circle cx="1026" cy="1026.5" r="506.486" stroke="white" strokeOpacity="0.12" />
            <circle cx="1026.5" cy="1026.5" r="658" stroke="white" strokeOpacity="0.12" />
            <circle cx="1026" cy="1026.5" opacity="0.8" r="893" stroke="white" strokeOpacity="0.12" />
            <path d={success2Svg.p2aa7f300} opacity="0.68" stroke="white" strokeOpacity="0.12" />
            <circle cx="1026.5" cy="1026.5" r="782" stroke="white" strokeOpacity="0.12" />
          </svg>
        </div>

        {/* Yellow glow bottom */}
        <div className="absolute pointer-events-none" style={{ bottom: -521, left: "50%", transform: "translateX(-50%)", width: 1004, height: 470 }}>
          <div className="absolute" style={{ inset: "-58.17% -27.23%" }}>
            <svg className="block size-full" fill="none" viewBox="0 0 1550.8 1016.8">
              <g filter="url(#s2yglow)">
                <ellipse cx="775.4" cy="508.4" fill="#EEFF00" rx="502" ry="235" />
              </g>
              <defs>
                <filter colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" height="1016.8" id="s2yglow" width="1550.8" x="0" y="0">
                  <feFlood floodOpacity="0" result="BackgroundImageFix" />
                  <feBlend in="SourceGraphic" in2="BackgroundImageFix" mode="normal" result="shape" />
                  <feGaussianBlur result="effect1" stdDeviation="136.7" />
                </filter>
              </defs>
            </svg>
          </div>
        </div>

        {/* Confetti */}
        <SuccessMotionStyles />
        <Confetti />

        {/* Centered content */}
        <div className="flex items-center justify-center w-full z-10">
          <div className="ssn-success-enter flex flex-col gap-[24px] items-center" style={{ width: 835 }}>
            <Logo />

            {/* Title with yellow underline */}
            <div className="relative inline-grid leading-[0] place-items-start w-full">
              <p className="col-1 row-1 text-center w-full not-italic" style={{ fontFamily: "'Instrument Serif', serif", fontSize: 64, lineHeight: 1.119, color: "white" }}>
                Application Received.
              </p>
              <div className="col-1 row-1 h-[5px] relative" style={{ marginLeft: "22.1%", marginTop: 60.5, width: "54.61%" }}>
                <div className="absolute" style={{ inset: "-20% -0.29% -20% -0.22%" }}>
                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 458.325 7.00002">
                    <path d={success2Svg.p2fad5b00} stroke="#EAFF00" strokeLinecap="round" strokeWidth="2" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Description */}
            <SuccessCopy />

            <SocialShares />
            <Link className="underline font-semibold text-white cursor-pointer" href={SITE_URL} style={{ fontFamily: "'Public Sans', sans-serif", fontSize: 16 }}>
              Return to Island Innovators Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Exported SuccessScreen (responsive) ─────────────────── */
export default function SuccessScreen() {
  return (
    <div className="size-full">
      <div className="md:hidden min-h-screen">
        <MobileSuccess />
      </div>
      <div className="hidden md:block size-full min-h-screen">
        <DesktopSuccess />
      </div>
    </div>
  );
}
