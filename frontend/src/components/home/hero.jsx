import { Link } from "react-router-dom";
import { ArrowRight, Truck, ShieldCheck, RotateCcw } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-linear-to-br from-indigo-700 via-violet-700 to-purple-800">
      {/* ambient background shapes */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-fuchsia-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-0 w-[28rem] h-[28rem] rounded-full bg-indigo-400/20 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle, white 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">
        {/* ---- Copy ---- */}
        <div className="text-white">
          <span className="inline-flex items-center rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold tracking-wide backdrop-blur">
            BEST DEALS
          </span>

          <h1 className="mt-5 text-4xl md:text-5xl lg:text-6xl font-extrabold leading-[1.05] tracking-tight">
            Shop Smart.
            <br />
            Live Better.
          </h1>

          <p className="mt-5 text-indigo-100 text-base md:text-lg max-w-md">
            Discover top quality products at best prices. Only on{" "}
            <span className="font-semibold text-yellow-300">coder.op</span>
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700 shadow-lg transition hover:scale-105"
            >
              Shop Now
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/top-brands"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              Explore Brands
            </Link>
          </div>

          {/* trust strip */}
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-indigo-100">
            <span className="flex items-center gap-2">
              <Truck size={16} className="text-yellow-300" />
              Free delivery over ₹499
            </span>
            <span className="flex items-center gap-2">
              <RotateCcw size={16} className="text-yellow-300" />
              7-day easy returns
            </span>
            <span className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-yellow-300" />
              100% secure payments
            </span>
          </div>
        </div>

        {/* ---- Illustration ---- */}
        <div className="relative hidden md:flex items-center justify-center">
          <HeroIllustration />
        </div>
      </div>
    </section>
  );
}

function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 420 420"
      className="w-full max-w-md drop-shadow-2xl"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* floating price tag */}
      <g transform="translate(48 40) rotate(-8)">
        <rect x="0" y="0" width="92" height="52" rx="12" fill="#FBBF24" />
        <circle cx="20" cy="26" r="6" fill="#7C3AED" />
        <rect x="36" y="16" width="42" height="7" rx="3.5" fill="#7C3AED" opacity="0.85" />
        <rect x="36" y="30" width="30" height="7" rx="3.5" fill="#7C3AED" opacity="0.55" />
      </g>

      {/* shopping bag body */}
      <rect x="110" y="140" width="220" height="220" rx="24" fill="#FFFFFF" />
      <rect x="110" y="140" width="220" height="220" rx="24" fill="url(#bagGradient)" fillOpacity="0.08" />

      {/* bag handles */}
      <path
        d="M160 140 V104 a60 60 0 0 1 120 0 V140"
        fill="none"
        stroke="#FDE68A"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M160 140 V104 a60 60 0 0 1 120 0 V140"
        fill="none"
        stroke="#4338CA"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* bag face / brand mark */}
      <circle cx="220" cy="235" r="34" fill="#4338CA" />
      <path d="M206 235 l10 10 20 -22" stroke="#FDE68A" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />

      <rect x="150" y="300" width="140" height="12" rx="6" fill="#4338CA" opacity="0.15" />
      <rect x="170" y="322" width="100" height="10" rx="5" fill="#4338CA" opacity="0.1" />

      {/* stars */}
      <g fill="#FDE68A">
        <path d="M336 60 l5 11 12 1.5 -9 8.5 2.5 12 -10.5 -6 -10.5 6 2.5 -12 -9 -8.5 12 -1.5 z" />
        <path d="M64 300 l4 8 9 1 -6.5 6 1.5 9 -8 -4.5 -8 4.5 1.5 -9 -6.5 -6 9 -1 z" />
      </g>

      <defs>
        <linearGradient id="bagGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4338CA" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
    </svg>
  );
}