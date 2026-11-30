  "use client";

  import React, { useState } from "react";
  import Link from "next/link";
  import { motion, useReducedMotion } from "framer-motion";
  import { useMe, useLogout } from "@/features/auth/hooks";
  import { homeForRole } from "@/features/auth/utils";
  import {
    ArrowRight,
    ArrowUpRight,
    Check,
    ChevronDown,
    Shield,
    Clock,
    Layers,
    Mail,
    MapPin,
    Menu,
    X,
    TrendingUp,
    TrendingDown,
    Sparkles,
    CheckCircle2,
    Lock,
    UserPlus,
    Wallet,
    LineChart,
  } from "lucide-react";

  interface Plan {
    id: string;
    tier: string;
    badge: string;
    roiPercent: number;
    termDays: number;
    minDeposit: number;
    assetFocus: string;
    highlights: string[];
    featured?: boolean;
  }

  const HERO_CHART_BG =
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcTM-66qkntUhypihSFbjvoH-NS6qMNwsJh2S7hY9Kq3_pGJCM_pcTSBTp66S1YOM-lWl_4pSaaj5Ky9u_k";

  const PLANS: Plan[] = [
    {
      id: "bronze",
      tier: "Bronze",
      badge: "Foundations",
      roiPercent: 12,
      termDays: 7,
      minDeposit: 1000,
      assetFocus: "FX & Large-Cap Equities",
      highlights: [
        "$1,000 minimum allocation",
        "7-day settlement cycle",
        "Daily ledger & audit trail",
      ],
    },
    {
      id: "gold",
      tier: "Gold",
      badge: "Most Selected",
      roiPercent: 25,
      termDays: 30,
      minDeposit: 5000,
      assetFocus: "Digital Assets & Equities",
      highlights: [
        "$5,000 minimum allocation",
        "30-day maturity window",
        "Priority desk & instant alerts",
      ],
      featured: true,
    },
    {
      id: "platinum",
      tier: "Platinum",
      badge: "Institutional",
      roiPercent: 35,
      termDays: 90,
      minDeposit: 25000,
      assetFocus: "Multi-Asset & Macro",
      highlights: [
        "$25,000 minimum allocation",
        "90-day structured term",
        "Dedicated portfolio specialist",
      ],
    },
  ];

  const TICKERS = [
    { symbol: "SPX500", price: "5,890.20", change: "-0.31%", up: false },
    { symbol: "XAU / USD", price: "$3,214.00", change: "+0.88%", up: true },
    { symbol: "SOL / USD", price: "$172.40", change: "-1.20%", up: false },
    { symbol: "BNB / USD", price: "$618.90", change: "+3.02%", up: true },
    { symbol: "BTC / USD", price: "$103,250", change: "+2.14%", up: true },
    { symbol: "ETH / USD", price: "$3,640.50", change: "+1.65%", up: true },
  ];

  // 4 copies -> track shifts by -25% for a seamless loop, even on wide screens
  const TICKER_COPIES = 4;

  const QUICK_STEPS = [
    {
      title: "Register",
      description:
        "Create your account in minutes with streamlined verification.",
      tag: "Step 01 • Fast setup",
      icon: UserPlus,
    },
    {
      title: "Fund",
      description:
        "Deposit via supported crypto and institutional payment channels.",
      tag: "Step 02 • Transparent ledger",
      icon: Wallet,
    },
    {
      title: "Invest",
      description: "Choose structured plans across crypto, FX & equities.",
      tag: "Step 03 • Clear timelines",
      icon: LineChart,
    },
  ];

  const TESTIMONIALS = [
    {
      name: "Alex Morgan",
      role: "Independent Investor",
      quote:
        "Every transfer, lockup date, and payout rule is laid out plainly before I commit capital. No guesswork.",
      metric: "+18.4% net realized",
      initials: "AM",
    },
    {
      name: "Sarah Kim",
      role: "Fund Analyst",
      quote:
        "The interface reads like modern financial software rather than a retail trading casino. Reporting is clean and consistent.",
      metric: "+24.1% net realized",
      initials: "SK",
    },
    {
      name: "James Taylor",
      role: "Treasury Operator",
      quote:
        "Onboarding took minutes, settlement statuses are unambiguous, and support actually answers with specifics.",
      metric: "+12.7% net realized",
      initials: "JT",
    },
  ];

  const FAQS = [
    {
      q: "How long does account verification take?",
      a: "Standard identity checks usually complete within 15 to 30 minutes during active review hours. You receive an email confirmation as soon as funding is enabled.",
    },
    {
      q: "Which funding channels are supported?",
      a: "Accounts can be funded via supported digital assets (BTC, ETH, SOL) with clear network confirmations, while verified corporate and institutional accounts can also request wire/bank rails.",
    },
    {
      q: "What happens if I request funds before maturity?",
      a: "Early redemption applies a 5% fee on accrued yield for that cycle and forfeits remaining target return on the redeemed portion, while keeping principal tracking transparent.",
    },
    {
      q: "Are there minimums or hidden platform fees?",
      a: "Minimums start at $1,000 on Bronze, $5,000 on Gold, and $25,000 on Platinum. Deposit processing does not carry hidden platform markups; standard network fees apply where relevant.",
    },
    {
      q: "How are target ROI figures structured?",
      a: "Each plan displays a fixed target return percentage tied to its maturity window and strategy allocation, settled at term completion according to plan terms.",
    },
  ];

  export default function HanteccTrading() {
    const reduceMotion = useReducedMotion();
    const session = useMe();
    const logout = useLogout();
    const authenticatedUser = session.isError ? null : session.data;
    const sectionMotion = reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.14 },
          transition: { duration: 0.65, ease: "easeOut" as const },
        };
    const [mobileOpen, setMobileOpen] = useState(false);
    const [selectedPlanId, setSelectedPlanId] = useState<string>("gold");
    const [depositInput, setDepositInput] = useState<string>("10000");
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
    const [contactSent, setContactSent] = useState(false);
    const [formState, setFormState] = useState({
      name: "",
      email: "",
      message: "",
    });

    async function handleLogout() {
      try {
        await logout.mutateAsync();
      } catch {
        // The logout mutation clears local session state even if the API is unavailable.
      } finally {
        setMobileOpen(false);
      }
    }

    const activePlan = PLANS.find((p) => p.id === selectedPlanId) ?? PLANS[1];
    const depositNumber = Number(depositInput) || 0;
    const effectiveDeposit = Math.max(depositNumber, activePlan.minDeposit);
    const projectedGain = (effectiveDeposit * activePlan.roiPercent) / 100;
    const projectedTotal = effectiveDeposit + projectedGain;

    const handleSelectPlan = (plan: Plan) => {
      setSelectedPlanId(plan.id);
      if (depositNumber < plan.minDeposit) {
        setDepositInput(String(plan.minDeposit));
      }
    };

    // Snap to the plan minimum only when the user leaves the field
    const handleDepositBlur = () => {
      if (depositNumber < activePlan.minDeposit) {
        setDepositInput(String(activePlan.minDeposit));
      }
    };

    const handleContactSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (
        !formState.name.trim() ||
        !formState.email.trim() ||
        !formState.message.trim()
      )
        return;
      setContactSent(true);
      setFormState({ name: "", email: "", message: "" });
    };

    return (
      <div className="min-h-screen bg-[#F1F5F9] text-slate-700 antialiased selection:bg-blue-600/30 selection:text-blue-400 overflow-x-hidden">
        <style>{`
          html { scroll-padding-top: 4rem; }
          @keyframes hantec-marquee {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(-${100 / TICKER_COPIES}%, 0, 0); }
          }
          .hantec-marquee-track {
            display: flex;
            width: max-content;
            animation: hantec-marquee 35s linear infinite;
            will-change: transform;
          }
          .hantec-marquee-wrapper:hover .hantec-marquee-track {
            animation-play-state: paused;
          }
          @media (prefers-reduced-motion: reduce) {
            .hantec-marquee-track { animation: none; }
          }
        `}</style>

        {/* Subtle Ambient Warm Glows */}
        <div className="fixed top-0 left-1/4 w-[420px] h-[420px] bg-blue-600/10 blur-[110px] rounded-full pointer-events-none" />
        <div className="fixed bottom-0 right-1/4 w-[520px] h-[520px] bg-blue-700/5 blur-[130px] rounded-full pointer-events-none" />

        {/* Top Navigation */}
        <header className="fixed top-0 inset-x-0 z-50 bg-slate-100 backdrop-blur-xl backdrop-saturate-150 border-b border-white/15 shadow-[0_2px_8px_rgba(15,23,42,0.08)]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 group" aria-label="HanteccTrading home">
              <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-[0_0_15px_rgba(249,115,22,0.25)] group-hover:bg-blue-500 transition-colors">
                <Layers className="w-4 h-4" />
              </span>
              <span className="text-lg font-bold tracking-tight text-slate-900">
                Hantecc<span className="text-blue-500 font-semibold">Trading</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-700">
              <a
                href="#overview"
                className="hover:text-slate-900 transition-colors"
              >
                Overview
              </a>
              <a
                href="#quick-start"
                className="hover:text-slate-900 transition-colors"
              >
                How It Works
              </a>
              <a href="#plans" className="hover:text-slate-900 transition-colors">
                Plans
              </a>
              <a
                href="#reviews"
                className="hover:text-slate-900 transition-colors"
              >
                Reviews
              </a>
              <a href="#faq" className="hover:text-slate-900 transition-colors">
                FAQ
              </a>
              <a
                href="#contact"
                className="hover:text-slate-900 transition-colors"
              >
                Contact
              </a>
            </nav>

            <div className="hidden md:flex items-center gap-2.5">
              {authenticatedUser ? (
                <>
                  <Link
                    href={homeForRole(authenticatedUser.role)}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-white/60"
                  >
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    disabled={logout.isPending}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
                  >
                    {logout.isPending ? "Logging out…" : "Log out"}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:text-slate-900"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-[0_0_15px_rgba(249,115,22,0.25)] transition-colors hover:bg-blue-500"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-white/5"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>

          {mobileOpen && (
            <div className="md:hidden bg-[#FFFFFF]/60 backdrop-blur-xl border-t border-slate-200 px-5 py-4 space-y-2">
              {[
                { href: "#overview", label: "Overview" },
                { href: "#quick-start", label: "How It Works" },
                { href: "#plans", label: "Plans" },
                { href: "#reviews", label: "Reviews" },
                { href: "#faq", label: "FAQ" },
                { href: "#contact", label: "Contact" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
                >
                  {item.label}
                </a>
              ))}
              <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
                {authenticatedUser ? (
                  <>
                    <Link
                      href={homeForRole(authenticatedUser.role)}
                      onClick={() => setMobileOpen(false)}
                      className="w-full rounded-lg border border-slate-300 py-2.5 text-center text-sm font-medium text-slate-700"
                    >
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      disabled={logout.isPending}
                      className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                    >
                      {logout.isPending ? "Logging out…" : "Log out"}
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="w-full rounded-lg border border-slate-300 py-2.5 text-center text-sm font-medium text-slate-700"
                    >
                      Log in
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setMobileOpen(false)}
                      className="w-full rounded-lg bg-blue-600 py-2.5 text-center text-sm font-semibold text-white"
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </header>

        <main>
          {/* Hero with Market Chart Background */}
          <motion.section {...sectionMotion} className="relative min-h-screen flex items-center pt-28 pb-14 sm:pt-32 sm:pb-20 px-5 sm:px-8 overflow-hidden">
            {/* Background Chart Image */}
            <motion.div
              aria-hidden="true"
              className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
              style={{ backgroundImage: `url(${HERO_CHART_BG})` }}
              initial={reduceMotion ? false : { opacity: 0.15, scale: 1.02 }}
              animate={reduceMotion ? undefined : { opacity: 0.36, scale: 1 }}
              transition={{ duration: 1.4, ease: "easeOut" }}
            />
            {/* Warm Dark Vignette */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#F1F5F9]/70 via-[#F1F5F9]/58 to-[#F1F5F9]/85 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[320px] bg-blue-600/15 blur-[120px] rounded-full pointer-events-none"
            />

            <motion.div
              className="relative z-10 max-w-4xl mx-auto text-center"
              initial={reduceMotion ? false : { opacity: 0, y: 28 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: "easeOut", delay: 0.15 }}
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-600/15 backdrop-blur-md border border-blue-600/30 text-blue-500 text-xs font-semibold tracking-wider uppercase mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                Regulated • Transparent • Institutional
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-[4.25rem] font-bold tracking-tight text-slate-900 leading-[1.08] mb-5">
                Instant access to investing, <br className="hidden sm:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-blue-500 italic font-light pr-1">
                  anytime and anywhere.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-700/90 max-w-2xl mx-auto leading-relaxed mb-8">
                Start allocating across top assets, from crypto to equities, in
                minutes right from your phone or laptop. Enjoy structured plan
                terms and real-time ledger transparency.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3.5 mb-12">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors shadow-[0_0_24px_rgba(249,115,22,0.3)]"
                >
                  Get started for free <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#quick-start"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.12] backdrop-blur-md text-slate-900 border border-white/15 text-sm font-semibold transition-colors"
                >
                  See How It Works
                </a>
              </div>

              {/* Glassmorphism Market & Key Metrics Bar */}
              <div className="rounded-2xl bg-slate-100 backdrop-blur-xl border border-white/15 p-4 sm:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.45)] grid grid-cols-2 sm:grid-cols-4 gap-4 text-left tabular-nums">
                <div className="px-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                    BTC / USD Live
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                    $103,250
                  </p>
                  <span className="inline-flex items-center text-xs font-semibold text-emerald-400 mt-0.5">
                    <TrendingUp className="w-3 h-3 mr-1" /> +2.14% 24h
                  </span>
                </div>

                <div className="px-2 sm:border-l border-slate-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                    Minimum Entry
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                    $1,000
                  </p>
                  <span className="text-xs text-slate-500 mt-0.5 block">
                    7-day starter cycle
                  </span>
                </div>

                <div className="px-2 sm:border-l border-slate-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                    Target Yield
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-blue-500 mt-0.5">
                    Up to 35%
                  </p>
                  <span className="text-xs text-slate-500 mt-0.5 block">
                    Fixed window plans
                  </span>
                </div>

                <div className="px-2 sm:border-l border-slate-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                    Settlement Rate
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                    99.8%
                  </p>
                  <span className="text-xs text-slate-500 mt-0.5 block">
                    Verified ledger logs
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.section>

          {/* Auto-Scrolling Market Reference Strip */}
          <div className="border-y border-slate-200 bg-[#FFFFFF]/90 backdrop-blur-md text-slate-900 overflow-hidden hantec-marquee-wrapper">
            <div className="py-5 sm:py-6 hantec-marquee-track text-sm sm:text-base tabular-nums">
              {Array.from({ length: TICKER_COPIES }, (_, dup) => (
                <div
                  key={dup}
                  className="flex items-center shrink-0"
                  aria-hidden={dup > 0}
                >
                  <span className="px-6 sm:px-8 text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-500">
                    Market Snapshot
                  </span>
                  {TICKERS.map((t) => (
                    <div
                      key={`${dup}-${t.symbol}`}
                      className="flex items-center gap-3 px-6 sm:px-8 border-l border-slate-200"
                    >
                      <span className="font-semibold text-slate-700 text-sm sm:text-base">
                        {t.symbol}
                      </span>
                      <span className="font-semibold text-slate-900 text-sm sm:text-base">
                        {t.price}
                      </span>
                      <span
                        className={`inline-flex items-center font-semibold ${
                          t.up ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {t.up ? (
                          <TrendingUp className="w-3 h-3 mr-0.5" />
                        ) : (
                          <TrendingDown className="w-3 h-3 mr-0.5" />
                        )}
                        {t.change}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* 3-Step Glass Card Banner */}
          <motion.section {...sectionMotion}
            id="quick-start"
            className="relative py-16 sm:py-20 px-5 sm:px-8 border-b border-slate-200 bg-[#FFFFFF] overflow-hidden"
          >
            <div className="relative z-10 max-w-6xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-2">
                  Ready to transform your{" "}
                  <span className="text-blue-500 italic font-light">
                    investing?
                  </span>
                </h2>
                <p className="text-sm sm:text-base text-slate-600 font-medium">
                  Fast account opening in 3 simple steps
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                {QUICK_STEPS.map((step) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.title}
                      className="rounded-2xl bg-slate-50 backdrop-blur-xl border border-slate-200 p-6 sm:p-7 flex flex-col justify-between min-h-[220px] hover:border-blue-600/40 transition-colors"
                    >
                      <div>
                        <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
                          {step.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {step.description}
                        </p>
                      </div>

                      <div className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between">
                        <span className="text-xs font-semibold text-blue-500">
                          {step.tag}
                        </span>
                        <div className="w-11 h-11 rounded-xl bg-blue-600/15 border border-blue-600/30 text-blue-500 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-9 flex justify-center">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold tracking-wider uppercase transition-colors shadow-[0_0_24px_rgba(249,115,22,0.3)]"
                >
                  Open Account Now <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </motion.section>

          {/* Key Metrics */}
          <motion.section {...sectionMotion} className="py-12 px-5 sm:px-8">
            <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
              {[
                {
                  label: "Assets Under Management",
                  value: "$2.4B+",
                  note: "Across active strategies",
                },
                {
                  label: "Active Investors",
                  value: "48,000+",
                  note: "Global participant base",
                },
                {
                  label: "Transfer Success Rate",
                  value: "99.8%",
                  note: "Logged transfer completion",
                },
                {
                  label: "Maximum Annual Return",
                  value: "35% ROI",
                  note: "90-day Platinum cycle",
                },
              ].map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl bg-slate-50 backdrop-blur-md border border-slate-200 p-5"
                >
                  <div className="text-xs font-medium text-slate-600">
                    {metric.label}
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                    {metric.value}
                  </div>
                  <div className="text-xs text-blue-500/80 font-medium mt-1">
                    {metric.note}
                  </div>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Overview & Glassmorphism Ledger Preview */}
          <motion.section {...sectionMotion}
            id="overview"
            className="py-16 px-5 sm:px-8 bg-[#FFFFFF] border-y border-slate-200"
          >
            <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-500 mb-2">
                  About HanteccTrading
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-4">
                  A modern way to explore markets —{" "}
                  <span className="text-blue-500 italic font-light">
                    without the clutter.
                  </span>
                </h2>
                <p className="text-slate-600 leading-relaxed mb-7">
                  Built for clarity. View live snapshots, review plans, submit
                  deposits, and keep a transparent record of all transactions — in
                  one clean flow.
                </p>

                <div className="space-y-4">
                  <div className="flex items-start gap-3.5 p-4 rounded-xl bg-slate-50 backdrop-blur-md border border-slate-200">
                    <div className="w-9 h-9 rounded-lg bg-blue-600/15 text-blue-500 flex items-center justify-center shrink-0 mt-0.5">
                      <Shield className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Transparent approvals
                      </h3>
                      <p className="text-sm text-slate-600 mt-0.5">
                        Every transfer is logged and visible in real time with
                        clear status updates.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-4 rounded-xl bg-slate-50 backdrop-blur-md border border-slate-200">
                    <div className="w-9 h-9 rounded-lg bg-blue-600/15 text-blue-500 flex items-center justify-center shrink-0 mt-0.5">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Predictable cycle boundaries
                      </h3>
                      <p className="text-sm text-slate-600 mt-0.5">
                        Choose 7-, 30-, or 90-day horizons upfront so you know how
                        capital is scheduled before you start.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Glassmorphism Portfolio Ledger Card */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl bg-slate-100 backdrop-blur-xl border border-white/15 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                    <div>
                      <span className="text-xs font-medium text-slate-600">
                        Account Ledger
                      </span>
                      <h3 className="text-base font-bold text-slate-900">
                        Core Allocation Overview
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/15 border border-emerald-400/25 px-2.5 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      LIVE
                    </span>
                  </div>

                  <div className="mt-5 flex items-baseline justify-between tabular-nums">
                    <div>
                      <p className="text-xs text-slate-600">
                        Reference Benchmark (BTC/USD)
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-0.5">
                        $103,250.00
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-emerald-400 bg-emerald-500/15 border border-emerald-400/25 px-2.5 py-1 rounded-md">
                      +2.14% 24h
                    </span>
                  </div>

                  <div className="mt-6 space-y-4 tabular-nums">
                    <div>
                      <div className="flex justify-between text-xs font-medium mb-1.5">
                        <span className="text-slate-700">
                          Digital & Liquidity Reserve
                        </span>
                        <span className="text-slate-900 font-semibold">60%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full w-3/5 rounded-full bg-blue-600" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-medium mb-1.5">
                        <span className="text-slate-700">
                          Equities & Index Sleeve
                        </span>
                        <span className="text-slate-900 font-semibold">25%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full w-1/4 rounded-full bg-blue-500" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-medium mb-1.5">
                        <span className="text-slate-700">
                          Yield & Structured Buffer
                        </span>
                        <span className="text-slate-900 font-semibold">15%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full w-[15%] rounded-full bg-emerald-400" />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-blue-500" />
                      256-bit transport & session controls
                    </span>
                    <span className="font-medium text-slate-700">
                      Updated live
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Plans + Glassmorphism Estimator */}
          <motion.section {...sectionMotion} id="plans" className="py-16 px-5 sm:px-8">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-500 mb-2">
                    Investment Plans
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                    Choose a plan that matches your{" "}
                    <span className="text-blue-500 italic font-light">
                      timeline.
                    </span>
                  </h2>
                </div>
                <p className="text-sm text-slate-600 max-w-sm">
                  Select a tier to inspect its target return and preview cycle
                  math below.
                </p>
              </div>

              <div className="grid lg:grid-cols-3 gap-6 mb-8">
                {PLANS.map((plan) => {
                  const isSelected = plan.id === selectedPlanId;
                  return (
                    <div
                      key={plan.id}
                      className={`rounded-2xl p-6 flex flex-col justify-between transition-colors ${
                        isSelected
                          ? "bg-blue-600/[0.09] border-2 border-blue-600/80 shadow-[0_0_35px_rgba(249,115,22,0.16)]"
                          : "bg-slate-50 border border-slate-200 hover:border-white/20 hover:bg-slate-100"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                            {plan.tier}
                          </span>
                          <span
                            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                              plan.featured
                                ? "bg-blue-600/20 text-blue-500 border border-blue-500/30"
                                : "bg-slate-100 text-slate-700 border border-slate-200"
                            }`}
                          >
                            {plan.badge}
                          </span>
                        </div>

                        <div className="flex items-baseline gap-2 tabular-nums mb-1">
                          <span className="text-4xl font-bold text-slate-900">
                            {plan.roiPercent}%
                          </span>
                          <span className="text-sm font-medium text-slate-600">
                            target ROI
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mb-6">
                          {plan.termDays}-day term • {plan.assetFocus}
                        </p>

                        <ul className="space-y-2.5 text-sm text-slate-700 mb-7">
                          {plan.highlights.map((line) => (
                            <li key={line} className="flex items-center gap-2.5">
                              <Check className="w-4 h-4 text-blue-500 shrink-0" />
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectPlan(plan)}
                        className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors ${
                          isSelected
                            ? "bg-blue-600 text-white hover:bg-blue-500 shadow-[0_0_15px_rgba(249,115,22,0.25)]"
                            : "bg-white/[0.07] text-slate-900 border border-white/15 hover:bg-white/[0.12]"
                        }`}
                      >
                        {isSelected
                          ? `Selected: ${plan.tier}`
                          : `Select ${plan.tier}`}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Glassmorphism Plan Preview Bar */}
              <div className="rounded-2xl bg-slate-100 border border-white/15 p-5 sm:p-6 grid md:grid-cols-12 gap-5 md:gap-6 items-center shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
                <div className="md:col-span-5">
                  <label
                    htmlFor="allocation-amount"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2"
                  >
                    Preview Allocation ({activePlan.tier} • Min $
                    {activePlan.minDeposit.toLocaleString()})
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600 font-semibold">
                      $
                    </span>
                    <input
                      id="allocation-amount"
                      type="number"
                      min={activePlan.minDeposit}
                      step={500}
                      value={depositInput}
                      onChange={(e) => setDepositInput(e.target.value)}
                      onBlur={handleDepositBlur}
                      placeholder={String(activePlan.minDeposit)}
                      className="w-full pl-8 pr-4 py-2.5 rounded-lg bg-[#F1F5F9]/80 border border-white/15 text-slate-900 font-semibold tabular-nums focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>
                </div>

                {/* Results: stacked on mobile, three across from sm up, text centered */}
                <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 tabular-nums">
                  {/* Principal */}
                  <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 text-center">
                    <div className="text-xs text-slate-600">Principal</div>
                    <div className="text-xl sm:text-lg font-bold text-slate-900 mt-1 break-words">
                      ${effectiveDeposit.toLocaleString()}
                    </div>
                  </div>

                  {/* Target Return */}
                  <div className="p-4 rounded-xl bg-blue-600/15 border border-blue-500/30 text-center">
                    <div className="text-xs text-blue-500">
                      Target Return ({activePlan.roiPercent}%)
                    </div>
                    <div className="text-xl sm:text-lg font-bold text-blue-500 mt-1 break-words">
                      +$
                      {projectedGain.toLocaleString(undefined, {
                        maximumFractionDigits: 0,
                      })}
                    </div>
                  </div>

                  {/* Maturity */}
                  <div className="p-4 rounded-xl bg-white/[0.12] border border-white/20 text-slate-900 text-center">
                    <div className="text-xs text-slate-700">
                      At {activePlan.termDays}d Maturity
                    </div>
                    <div className="text-xl sm:text-lg font-bold mt-1 break-words">
                      $
                      {projectedTotal.toLocaleString(undefined, {
                        maximumFractionDigits: 0,
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Testimonials */}
          <motion.section {...sectionMotion}
            id="reviews"
            className="py-16 px-5 sm:px-8 bg-[#FFFFFF] border-y border-slate-200"
          >
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-500 mb-2">
                    Testimonials
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                    Trusted by traders{" "}
                    <span className="text-blue-500 italic font-light">
                      worldwide.
                    </span>
                  </h2>
                </div>
                <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 bg-slate-100 backdrop-blur-md border border-slate-200 px-3.5 py-2 rounded-lg">
                  <Sparkles className="w-4 h-4 text-blue-500" />
                  <span>4.9/5 from 2,000+ reviews</span>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {TESTIMONIALS.map((item) => (
                  <article
                    key={item.name}
                    className="rounded-2xl bg-slate-50 backdrop-blur-md border border-slate-200 p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-600/15 border border-blue-500/30 text-blue-500 text-xs font-bold flex items-center justify-center">
                            {item.initials}
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-slate-900">
                              {item.name}
                            </h3>
                            <p className="text-xs text-slate-600">{item.role}</p>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Verified user</span>
                      <span className="font-semibold text-emerald-400 tabular-nums">
                        {item.metric}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </motion.section>

          {/* FAQ */}
          <motion.section {...sectionMotion} id="faq" className="py-16 px-5 sm:px-8">
            <div className="max-w-3xl mx-auto">
              <div className="text-center mb-10">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-500 mb-2">
                  FAQ
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                  Frequently asked{" "}
                  <span className="text-blue-500 italic font-light">
                    questions.
                  </span>
                </h2>
              </div>

              <div className="space-y-3">
                {FAQS.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={item.q}
                      className="rounded-xl bg-slate-50 backdrop-blur-md border border-slate-200 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors"
                      >
                        <span className="text-sm sm:text-base font-semibold text-slate-900">
                          {item.q}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-600 shrink-0 transition-transform duration-300 ease-out ${
                            isOpen ? "rotate-180 text-blue-500" : ""
                          }`}
                        />
                      </button>
                      <div
                        className={`grid transition-all duration-300 ease-out ${
                          isOpen
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="px-5 pb-4 pt-3 text-sm text-slate-600 leading-relaxed border-t border-slate-200">
                            {item.a}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.section>

          {/* Contact Section */}
          <motion.section {...sectionMotion}
            id="contact"
            className="relative py-16 sm:py-20 px-5 sm:px-8 bg-[#FFFFFF] border-t border-slate-200 overflow-hidden"
          >
            <div className="absolute top-1/2 left-0 -translate-y-1/2 w-80 h-80 bg-blue-600/[0.06] blur-[120px] rounded-full pointer-events-none" />

            <div className="relative max-w-7xl mx-auto grid lg:grid-cols-2 gap-9 lg:gap-14 items-center">
              {/* Contact introduction */}
              <div className="lg:sticky lg:top-28">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-500 mb-4">
                  Get in Touch
                </p>

                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-[1.05] mb-4">
                  Send us a{" "}
                  <span className="text-blue-500 italic font-light">
                    message.
                  </span>
                </h2>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg">
                  Have questions about our platform, investment plans, or need a
                  hand getting started? Our team is ready to help. Send us a
                  message and we will get back to you.
                </p>

                <div className="mt-7 space-y-4">
                  <a
                    href="mailto:support@hantecctrade.org"
                    className="group flex items-center gap-4 w-fit text-slate-700 hover:text-blue-500 transition-colors"
                  >
                    <span className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-600/20 flex items-center justify-center text-blue-500 group-hover:bg-blue-600/15 transition-colors">
                      <Mail className="w-5 h-5" />
                    </span>
                    <span>
                      <span className="block text-xs text-slate-500 mb-1">
                        Email our team
                      </span>
                      <span className="text-sm font-medium">
                        support@hantecctrade.org
                      </span>
                    </span>
                  </a>

                  <div className="flex items-center gap-4 text-slate-700">
                    <span className="w-12 h-12 rounded-xl bg-blue-600/10 border border-blue-600/20 flex items-center justify-center text-blue-500">
                      <MapPin className="w-5 h-5" />
                    </span>
                    <span>
                      <span className="block text-xs text-slate-500 mb-1">
                        Our location
                      </span>
                      <span className="text-sm font-medium">London, UK</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Contact form */}
              <form
                onSubmit={handleContactSubmit}
                className="rounded-2xl bg-slate-50 backdrop-blur-xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-[0_20px_60px_rgba(0,0,0,0.2)]"
              >
                <div className="mb-2">
                  <h3 className="text-xl font-semibold text-slate-900">
                    Send a message
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Fill in the details below and we will be in touch.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) =>
                      setFormState({ ...formState, name: e.target.value })
                    }
                    placeholder="Enter your name"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F1F5F9]/80 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-all"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={formState.email}
                    onChange={(e) =>
                      setFormState({ ...formState, email: e.target.value })
                    }
                    placeholder="your@email.com"
                    className="w-full px-4 py-3 rounded-xl bg-[#F1F5F9]/80 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-all"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    Your Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={formState.message}
                    onChange={(e) =>
                      setFormState({ ...formState, message: e.target.value })
                    }
                    placeholder="Tell us how we can help..."
                    className="w-full px-4 py-3 rounded-xl bg-[#F1F5F9]/80 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-all shadow-[0_0_20px_rgba(249,115,22,0.2)]"
                >
                  Send Message <ArrowUpRight className="w-4 h-4" />
                </button>

                {contactSent && (
                  <p className="flex items-center justify-center gap-2 text-sm font-medium text-emerald-400 pt-1">
                    <CheckCircle2 className="w-4 h-4" />
                    Message received. Our team will follow up shortly.
                  </p>
                )}
              </form>
            </div>
          </motion.section>
        </main>

        {/* Footer */}
        <footer className="bg-[#FFFFFF] text-slate-600">
          {/* Main footer content */}
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </span>
                <span className="text-lg font-bold text-slate-900">
                  Hantecc<span className="text-blue-500">Trading</span>
                </span>
              </div>
              <p className="text-sm text-slate-600 max-w-sm leading-relaxed">
                Institutional-grade investment platform designed for clarity,
                transparency, and results.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 mb-4">
                Platform
              </h4>
              <ul className="space-y-3 text-sm">
                <li>
                  <a
                    href="#overview"
                    className="hover:text-blue-500 transition-colors"
                  >
                    About Us
                  </a>
                </li>
                <li>
                  <a
                    href="#plans"
                    className="hover:text-blue-500 transition-colors"
                  >
                    Investment Plans
                  </a>
                </li>
                <li>
                  <a
                    href="#faq"
                    className="hover:text-blue-500 transition-colors"
                  >
                    FAQ
                  </a>
                </li>
                <li>
                  <a
                    href="#contact"
                    className="hover:text-blue-500 transition-colors"
                  >
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 mb-4">
                Legal
              </h4>
              <ul className="space-y-3 text-sm">
                <li>
                  <a href="#" className="hover:text-blue-500 transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-blue-500 transition-colors">
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Full-bleed divider: spans edge to edge, with no horizontal padding */}
          <div className="w-full border-t border-slate-200" />

          {/* Copyright row */}
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 tabular-nums">
            <span>
              © {new Date().getFullYear()} HanteccTrading. All rights reserved.
            </span>
            <span>
              Target returns depend on plan terms and market conditions.
            </span>
          </div>
        </footer>
      </div>
    );
  }