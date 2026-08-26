"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FlaskConical,
  Send,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Zap,
  User,
  Mail,
  MessageSquare,
  FileText,
  Cpu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type Ticket } from "@/lib/mockTickets";
import { submitTicket } from "@/lib/apiTypes";

// ─── Presets ──────────────────────────────────────────────────────────────────
// Preset `data` keys match the FastAPI payload: { name, email, subject, message }

const PRESETS = [
  {
    id: "payment-bug",
    label: "😤 Furious Payment Bug",
    badge: "Urgent",
    color: "from-red-900/30 to-red-800/20 border-red-500/30 hover:border-red-500/50",
    textColor: "text-red-400",
    data: {
      name: "Alex Rivera",
      email: "alex@acme.com",
      subject: "App keeps crashing on payment page — URGENT",
      message:
        "Your application has crashed THREE times while I was trying to complete my purchase today. This is completely unacceptable! I am extremely frustrated and demand an immediate fix. If this isn't resolved within the hour, I'll be disputing the charge and leaving a 1-star review.",
    },
  },
  {
    id: "feature-request",
    label: "😊 Polite Feature Request",
    badge: "Low",
    color: "from-emerald-900/30 to-emerald-800/20 border-emerald-500/30 hover:border-emerald-500/50",
    textColor: "text-emerald-400",
    data: {
      name: "Emma Watson",
      email: "emma@designstudio.co",
      subject: "Feature Request: Dark mode for dashboard",
      message:
        "Hi team! I absolutely love using your product — it has genuinely changed how my team works. I'd be over the moon if you could add a native dark mode toggle for those late-night work sessions. Would really reduce eye strain. Keep up the amazing work!",
    },
  },
  {
    id: "enterprise-pricing",
    label: "💼 Enterprise Pricing Tier",
    badge: "Normal",
    color: "from-blue-900/30 to-blue-800/20 border-blue-500/30 hover:border-blue-500/50",
    textColor: "text-blue-400",
    data: {
      name: "Michael Scott",
      email: "m.scott@dundermifflin.com",
      subject: "Inquiry: Enterprise Plan pricing for 50 seats",
      message:
        "Hello! We're considering upgrading our entire organization — roughly 50 seats — to your platform. Could you please share the enterprise pricing tiers and any bulk discount options? We'd also love to know about SSO support and dedicated account management.",
    },
  },
  {
    id: "refund-request",
    label: "😞 Double Charge Refund",
    badge: "Urgent",
    color: "from-amber-900/30 to-amber-800/20 border-amber-500/30 hover:border-amber-500/50",
    textColor: "text-amber-400",
    data: {
      name: "Sarah Chen",
      email: "sarah.c@techcorp.io",
      subject: "Duplicate billing — need refund processed",
      message:
        "I just noticed my credit card was charged twice for this month's subscription — once on the 1st and again on the 3rd. This is really disappointing as I've been a loyal customer for two years. Please review my account and process a refund for the duplicate charge as soon as possible.",
    },
  },
];

// ─── Colour helpers (shared with Live Queue) ──────────────────────────────────

function intentColor(intent: string) {
  switch (intent) {
    case "Bug Report":      return "bg-red-500/15 text-red-400 border-red-500/30";
    case "Refund Request":  return "bg-amber-500/15 text-amber-400 border-amber-500/30";
    case "Pricing Question":return "bg-blue-500/15 text-blue-400 border-blue-500/30";
    case "Feature Request": return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    default:                return "bg-zinc-700/40 text-slate-400 border-zinc-600";
  }
}

function emotionColor(emotion: string) {
  switch (emotion) {
    case "Anger":          return "bg-rose-500/15 text-rose-400 border-rose-500/30";
    case "Disappointment": return "bg-orange-500/15 text-orange-400 border-orange-500/30";
    case "Joy":            return "bg-green-500/15 text-green-400 border-green-500/30";
    default:               return "bg-slate-500/15 text-slate-400 border-slate-500/30";
  }
}

function emotionEmoji(emotion: string) {
  switch (emotion) {
    case "Anger":          return "😤";
    case "Disappointment": return "😞";
    case "Joy":            return "😊";
    default:               return "😐";
  }
}

// ─── Result Card ──────────────────────────────────────────────────────────────

function ResultCard({
  ticket,
  mode,
  onViewQueue,
}: {
  ticket: Ticket;
  mode: string;
  onViewQueue: () => void;
}) {
  return (
    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
      <div className="border-b border-emerald-500/20 bg-emerald-500/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/20">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-emerald-300">
              Ticket Classified Successfully
            </p>
            <p className="text-xs text-emerald-500/80">
              AI analysis complete · ID: {ticket.id.slice(0, 8)}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2 flex-wrap justify-end">
            {/* AI mode badge */}
            <span className="flex items-center gap-1 rounded-full border border-[#1E293B] bg-[#0A1228] px-2.5 py-0.5 text-xs text-slate-400">
              <Cpu className="h-3 w-3" />
              {mode === "live" ? "Live AI" : "Mock AI"}
            </span>
            {ticket.isUrgent && (
              <span className="flex items-center gap-1 rounded-full bg-red-500/15 px-2.5 py-1 text-xs font-semibold text-red-400">
                <AlertTriangle className="h-3 w-3" /> Urgent
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {/* Intent */}
          <div className="rounded-lg border border-[#1E293B] bg-[#0A1228]/80 p-3">
            <p className="text-xs text-slate-500 mb-1.5 font-medium">Intent Detected</p>
            <span
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${intentColor(ticket.intent)}`}
            >
              {ticket.intent}
            </span>
            <div className="mt-2 h-1.5 rounded-full bg-[#0F1A35] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-700"
                style={{ width: `${Math.round(ticket.intentConfidence * 100)}%` }}
              />
            </div>
            <p className="mt-1 text-right text-xs text-slate-500">
              {Math.round(ticket.intentConfidence * 100)}% confidence
            </p>
          </div>

          {/* Emotion */}
          <div className="rounded-lg border border-[#1E293B] bg-[#0A1228]/80 p-3">
            <p className="text-xs text-slate-500 mb-1.5 font-medium">Emotion Detected</p>
            <span
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${emotionColor(ticket.emotion)}`}
            >
              {emotionEmoji(ticket.emotion)} {ticket.emotion}
            </span>
            <div className="mt-2 h-1.5 rounded-full bg-[#0F1A35] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-500 transition-all duration-700"
                style={{ width: `${Math.round(ticket.emotionConfidence * 100)}%` }}
              />
            </div>
            <p className="mt-1 text-right text-xs text-slate-500">
              {Math.round(ticket.emotionConfidence * 100)}% confidence
            </p>
          </div>
        </div>

        <Button
          onClick={onViewQueue}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white border-0 shadow-lg shadow-blue-500/20"
        >
          View in Live Queue
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ─── Form state type ──────────────────────────────────────────────────────────
// Field names match the FastAPI Pydantic IncomingTicket model exactly.

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const EMPTY_FORM: FormData = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function SimulatorPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ ticket: Ticket; mode: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPreset = (preset: (typeof PRESETS)[0]) => {
    setForm(preset.data);
    setResult(null);
    setError(null);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (result) setResult(null);
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.subject || !form.message) {
      setError("Please fill in all fields before submitting.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      // submitTicket() sends the exact payload FastAPI expects: { name, email, subject, message }
      const classified = await submitTicket(form);
      setResult(classified);
      setForm(EMPTY_FORM);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 bg-[#050B18]">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-blue-500/25">
              <FlaskConical className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-100">
                Ticket Simulator
              </h1>
              <p className="text-sm text-slate-500">
                Submit a test ticket and watch AI classify it in real time
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Left: Presets */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-slate-300">Quick Presets</h2>
            </div>
            <p className="text-xs text-slate-500 -mt-2">
              Click a preset to auto-fill the form with sample ticket data
            </p>
            <div className="space-y-2.5">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => loadPreset(preset)}
                  className={`w-full rounded-lg border bg-gradient-to-r p-3.5 text-left transition-all hover:scale-[1.01] ${preset.color}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-slate-200">{preset.label}</p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${preset.textColor} bg-black/20`}
                    >
                      {preset.badge}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-1">{preset.data.subject}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Form + Result */}
          <div className="lg:col-span-3 space-y-5">
            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-[#1E293B] bg-[#0A1228]/60 p-6 space-y-4"
            >
              <h2 className="text-sm font-semibold text-slate-300 mb-4">Ticket Details</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                    <User className="h-3.5 w-3.5" /> Customer Name
                  </label>
                  <Input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Jane Smith"
                    className="border-[#1E293B] bg-[#0A1228] text-slate-100 placeholder:text-slate-600 focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                    <Mail className="h-3.5 w-3.5" /> Email Address
                  </label>
                  <Input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="jane@company.com"
                    className="border-[#1E293B] bg-[#0A1228] text-slate-100 placeholder:text-slate-600 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <FileText className="h-3.5 w-3.5" /> Subject Line
                </label>
                <Input
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Briefly describe the issue or request…"
                  className="border-[#1E293B] bg-[#0A1228] text-slate-100 placeholder:text-slate-600 focus:border-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <MessageSquare className="h-3.5 w-3.5" /> Message Body
                </label>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={6}
                  placeholder="Full message from the customer…"
                  className="w-full rounded-md border border-[#1E293B] bg-[#0A1228] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none transition-colors"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white border-0 shadow-lg shadow-blue-500/20 h-11"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Analyzing with AI…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Send className="h-4 w-4" />
                    Classify Ticket
                  </span>
                )}
              </Button>
            </form>

            {result && (
              <ResultCard
                ticket={result.ticket}
                mode={result.mode}
                onViewQueue={() => router.push("/")}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
