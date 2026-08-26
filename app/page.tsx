"use client";

import Link from "next/link";
import {
  Sparkles,
  Brain,
  HeartPulse,
  AlertTriangle,
  BarChart3,
  ArrowRight,
  Zap,
  Database,
  Cpu,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

// ─── Features Data ────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: Brain,
    title: "NLP Intent Classification",
    description:
      "Automatically categorize every ticket — bug reports, refund requests, pricing questions, or feature asks — using zero-shot classification powered by facebook/bart-large-mnli.",
    gradient: "from-blue-500 to-cyan-400",
    border: "border-blue-500/20 hover:border-blue-500/40",
    glow: "group-hover:shadow-blue-500/10",
  },
  {
    icon: HeartPulse,
    title: "Sentiment Analysis",
    description:
      "Decode the emotional tone behind every message. Detect anger, frustration, joy, or neutrality in real time using SamLowe/roberta-base-go_emotions.",
    gradient: "from-rose-500 to-pink-400",
    border: "border-rose-500/20 hover:border-rose-500/40",
    glow: "group-hover:shadow-rose-500/10",
  },
  {
    icon: AlertTriangle,
    title: "Automated Urgency Escalation",
    description:
      "High-confidence bug reports paired with frustrated customers? Flagged as urgent automatically. Your team focuses on what matters — the AI handles the rest.",
    gradient: "from-amber-500 to-orange-400",
    border: "border-amber-500/20 hover:border-amber-500/40",
    glow: "group-hover:shadow-amber-500/10",
  },
  {
    icon: BarChart3,
    title: "Real-Time Analytics",
    description:
      "Track ticket volume by intent, visualize emotion distributions, and monitor urgency rates — all from a live dashboard that updates as new tickets flow in.",
    gradient: "from-indigo-500 to-violet-400",
    border: "border-indigo-500/20 hover:border-indigo-500/40",
    glow: "group-hover:shadow-indigo-500/10",
  },
];

const TECH_STACK = [
  {
    icon: Zap,
    name: "FastAPI",
    description: "Async Python backend with parallel inference calls",
    color: "text-emerald-400",
  },
  {
    icon: Database,
    name: "Supabase",
    description: "PostgreSQL database with real-time subscriptions",
    color: "text-blue-400",
  },
  {
    icon: Cpu,
    name: "Hugging Face",
    description: "Open-source NLP models for classification & sentiment",
    color: "text-amber-400",
  },
];

// ─── Landing Page ─────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="flex-1 bg-[#050B18]">
      {/* ━━━ Hero Section ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="relative overflow-hidden">
        {/* Background glow + dot grid */}
        <div className="absolute inset-0 hero-glow" />
        <div className="absolute inset-0 dot-grid opacity-40" />

        {/* Radial arc (mimics the planetary curve from the reference) */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[450px] pointer-events-none">
          <div className="absolute inset-0 rounded-[50%] border border-blue-500/20 shadow-[0_0_120px_rgba(59,130,246,0.12)]" />
        </div>

        <div className="relative mx-auto max-w-5xl px-4 pt-24 pb-20 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#1E293B] bg-[#0A1228]/80 px-4 py-1.5 mb-8 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <span className="text-xs font-medium text-slate-300">
              AI-Powered Ticket Intelligence
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6">
            <span className="text-slate-100">Stop Reading Tickets.</span>
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
              Start Understanding Them.
            </span>
          </h1>

          {/* Subheadline */}
          <p className="mx-auto max-w-2xl text-base sm:text-lg text-slate-400 leading-relaxed mb-10">
            TicketTriage AI uses natural language processing to instantly classify
            customer intent, analyze sentiment, and auto-escalate urgent issues —
            so your support team resolves the right tickets first.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/simulator">
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white border-0 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 hover:scale-[1.02] px-8 h-12 text-sm font-semibold"
              >
                Try the AI Simulator
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button
                size="lg"
                variant="outline"
                className="border-[#1E293B] bg-[#0A1228]/60 text-slate-300 hover:bg-[#0F1A35] hover:text-slate-100 hover:border-slate-600 transition-all duration-300 hover:scale-[1.02] px-8 h-12 text-sm font-semibold backdrop-blur-sm"
              >
                View Live Dashboard
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Dashboard preview card */}
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pb-20">
          <div className="rounded-xl border border-[#1E293B]/60 bg-[#0A1228]/40 p-1 shadow-2xl shadow-blue-500/5 backdrop-blur-sm">
            <div className="rounded-lg border border-[#1E293B]/40 bg-[#0A1228]/80 p-6 sm:p-8">
              {/* Mini dashboard preview */}
              <div className="flex items-center gap-3 mb-6">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-500/60" />
                  <div className="h-3 w-3 rounded-full bg-amber-500/60" />
                  <div className="h-3 w-3 rounded-full bg-emerald-500/60" />
                </div>
                <div className="flex-1 h-6 rounded-md bg-[#0F1A35] flex items-center px-3">
                  <span className="text-[10px] text-slate-500">tickettriage.ai/dashboard</span>
                </div>
              </div>

              {/* Mock metric cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                {[
                  { label: "Total Tickets", value: "1,247", color: "text-slate-100" },
                  { label: "Urgent", value: "23", color: "text-red-400" },
                  { label: "Top Category", value: "Bug Report", color: "text-blue-400" },
                  { label: "Avg Confidence", value: "94%", color: "text-emerald-400" },
                ].map((card) => (
                  <div key={card.label} className="rounded-lg border border-[#1E293B]/60 bg-[#050B18]/60 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">{card.label}</p>
                    <p className={`text-lg font-bold ${card.color}`}>{card.value}</p>
                  </div>
                ))}
              </div>

              {/* Mock table rows */}
              <div className="space-y-2">
                {[
                  { name: "Alex Rivera", intent: "Bug Report", emotion: "😤 Anger", urgent: true },
                  { name: "Sarah Chen", intent: "Refund Request", emotion: "😞 Disappointment", urgent: true },
                  { name: "Michael Scott", intent: "Pricing Question", emotion: "😐 Neutral", urgent: false },
                ].map((row) => (
                  <div key={row.name} className={`flex items-center gap-4 rounded-lg border px-4 py-3 text-xs ${
                    row.urgent ? "border-red-500/15 bg-red-500/[0.03]" : "border-[#1E293B]/40 bg-[#050B18]/40"
                  }`}>
                    {row.urgent && <span className="h-1.5 w-1.5 rounded-full bg-red-500 ring-2 ring-red-500/30" />}
                    <span className="text-slate-300 font-medium w-28 truncate">{row.name}</span>
                    <span className="rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-blue-400">{row.intent}</span>
                    <span className="text-slate-400 ml-auto hidden sm:block">{row.emotion}</span>
                    {row.urgent && (
                      <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-red-400 font-semibold">Urgent</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ━━━ Features Grid ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="relative py-24 border-t border-[#1E293B]/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-100 mb-4">
              Intelligent triage, built for modern support teams
            </h2>
            <p className="mx-auto max-w-2xl text-sm sm:text-base text-slate-400">
              Every ticket is analyzed through two parallel NLP pipelines — intent
              classification and emotional tone detection — delivering actionable
              insights in milliseconds.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className={`group relative rounded-xl border bg-[#0A1228]/60 p-6 transition-all duration-300 hover:scale-[1.02] shadow-lg shadow-transparent ${feature.border} ${feature.glow}`}
              >
                <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br ${feature.gradient} shadow-lg`}>
                  <feature.icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-base font-semibold text-slate-100 mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ Tech Stack Section ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="relative py-24 border-t border-[#1E293B]/40">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-100 mb-4">
              Built on a modern, async-first stack
            </h2>
            <p className="mx-auto max-w-xl text-sm sm:text-base text-slate-400">
              Every component is chosen for speed, reliability, and developer experience.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {TECH_STACK.map((tech) => (
              <div
                key={tech.name}
                className="group rounded-xl border border-[#1E293B] bg-[#0A1228]/60 p-6 text-center transition-all duration-300 hover:scale-[1.02] hover:border-slate-600"
              >
                <div className="mb-3 flex justify-center">
                  <tech.icon className={`h-8 w-8 ${tech.color}`} />
                </div>
                <h3 className="text-sm font-semibold text-slate-100 mb-1">{tech.name}</h3>
                <p className="text-xs text-slate-500">{tech.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ CTA Banner ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="relative py-20 border-t border-[#1E293B]/40">
        <div className="absolute inset-0 hero-glow opacity-50" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 mb-4">
            See it in action — no setup required
          </h2>
          <p className="text-sm text-slate-400 mb-8 max-w-lg mx-auto">
            The AI Simulator lets you submit test tickets and watch the NLP engine
            classify intent, detect sentiment, and flag urgency in real time.
          </p>
          <Link href="/simulator">
            <Button
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white border-0 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 hover:scale-[1.02] px-10 h-12 text-sm font-semibold"
            >
              Launch the Simulator
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* ━━━ Footer ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <footer className="border-t border-[#1E293B]/40 py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600">
                <Sparkles className="h-3.5 w-3.5 text-white" />
              </div>
              <span className="text-sm font-semibold text-slate-300">
                TicketTriage AI
              </span>
            </div>
            <div className="flex items-center gap-6 text-xs text-slate-500">
              <Link href="/dashboard" className="hover:text-slate-300 transition-colors">Dashboard</Link>
              <Link href="/simulator" className="hover:text-slate-300 transition-colors">Simulator</Link>
              <Link href="/analytics" className="hover:text-slate-300 transition-colors">Analytics</Link>
            </div>
            <p className="text-xs text-slate-600">
              © {new Date().getFullYear()} TicketTriage AI · Internship Project
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
