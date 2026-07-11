import Link from "next/link";

export default function Page() {
  return (
    <main className="relative flex min-h-[100dvh] overflow-hidden bg-[#060606] px-6 py-10 text-white md:px-12 md:py-16">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-260px] size-[640px] -translate-x-1/2 rounded-full bg-[#eeff00]/20 blur-[160px]" />
        <div className="absolute bottom-[-420px] left-1/2 h-[470px] w-[1004px] -translate-x-1/2 rounded-full bg-[#eeff00]/45 blur-[136px]" />
        <div className="absolute bottom-[-220px] left-1/2 size-[760px] -translate-x-1/2 rounded-full border border-white/10" />
        <div className="absolute bottom-[-130px] left-1/2 size-[560px] -translate-x-1/2 rounded-full border border-white/10" />
      </div>

      <section className="relative z-10 mx-auto flex w-full max-w-[1160px] flex-col justify-center gap-10">
        <div className="flex max-w-[760px] flex-col gap-5">
          <p className="font-['Public_Sans'] text-sm font-semibold uppercase tracking-[0.18em] text-[#eeff00]">
            Island Innovators Applications
          </p>
          <h1 className="font-['Instrument_Serif'] text-[44px] leading-[1.05] text-white md:text-[72px]">
            Choose the application flow you want to complete.
          </h1>
          <p className="max-w-[620px] font-['Public_Sans'] text-base leading-7 text-[#a6a6a6] md:text-lg">
            Member and partner applications now live in one project with the same visual language, while each form keeps its original Google Sheets submission path.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <ApplicationCard
            description="For founders, operators, investors, advisors, and ecosystem builders applying to join the member network."
            href="/member"
            label="Member Application"
            meta="4-step individual profile"
          />
          <ApplicationCard
            description="For organizations applying to become ecosystem partners and offer member benefits or strategic support."
            href="/partner"
            label="Partner Application"
            meta="3-step organization profile"
          />
        </div>
      </section>
    </main>
  );
}

function ApplicationCard({ description, href, label, meta }: { readonly description: string; readonly href: string; readonly label: string; readonly meta: string }) {
  return (
    <Link
      className="group relative min-h-[280px] overflow-hidden rounded-3xl border border-white/10 bg-[#f3ede0] p-6 text-black shadow-[0px_24px_80px_rgba(0,0,0,0.28)] transition-transform duration-200 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-[#eeff00] focus:ring-offset-2 focus:ring-offset-[#060606] md:p-8"
      href={href}
    >
      <div className="absolute right-[-120px] top-[-120px] size-[260px] rounded-full bg-[#eeff00]/70 blur-[72px] transition-transform duration-300 group-hover:scale-110" />
      <div className="relative flex h-full flex-col justify-between gap-10">
        <div className="flex flex-col gap-4">
          <p className="font-['Public_Sans'] text-sm font-semibold uppercase tracking-[0.16em] text-[#535862]">{meta}</p>
          <h2 className="font-['Instrument_Serif'] text-[36px] leading-[1.08] md:text-[48px]">{label}</h2>
          <p className="max-w-[460px] font-['Public_Sans'] text-base leading-7 text-[#535862]">{description}</p>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="font-['Public_Sans'] text-sm font-semibold underline">Open form</span>
          <span className="flex size-10 items-center justify-center rounded-full bg-black text-[#eeff00] transition-transform duration-200 group-hover:translate-x-1" aria-hidden>
            <svg className="size-5" fill="none" viewBox="0 0 20 20">
              <path d="M4 10h12m0 0-5-5m5 5-5 5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
