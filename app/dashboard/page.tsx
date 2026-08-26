"use client";

import { useEffect, useState, useCallback } from "react";
import {
  AlertTriangle,
  RefreshCw,
  Search,
  Tag,
  TrendingUp,
  Users,
  X,
  Sparkles,
  Mail,
  Clock,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { type Ticket } from "@/lib/mockTickets";
import { fetchTickets } from "@/lib/apiTypes";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function intentColor(intent: string) {
  switch (intent) {
    case "Bug Report":
      return "bg-red-500/15 text-red-400 border-red-500/30";
    case "Refund Request":
      return "bg-amber-500/15 text-amber-400 border-amber-500/30";
    case "Pricing Question":
      return "bg-blue-500/15 text-blue-400 border-blue-500/30";
    case "Feature Request":
      return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    default:
      return "bg-zinc-700/40 text-zinc-400 border-zinc-600";
  }
}

function emotionColor(emotion: string) {
  switch (emotion) {
    case "Anger":
      return "bg-rose-500/15 text-rose-400 border-rose-500/30";
    case "Disappointment":
      return "bg-orange-500/15 text-orange-400 border-orange-500/30";
    case "Joy":
      return "bg-green-500/15 text-green-400 border-green-500/30";
    case "Neutral":
    default:
      return "bg-slate-500/15 text-slate-400 border-slate-500/30";
  }
}

function emotionEmoji(emotion: string) {
  switch (emotion) {
    case "Anger": return "😤";
    case "Disappointment": return "😞";
    case "Joy": return "😊";
    default: return "😐";
  }
}

function ConfidenceBar({ label, value, color }: { label: string; value: number; color: string }) {
  const pct = Math.round(value * 100);
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="font-semibold text-slate-200">{pct}%</span>
      </div>
      <div className="h-2 rounded-full bg-[#0F1A35] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function generateAIResponse(ticket: Ticket): string {
  const responses: Record<string, string> = {
    "Bug Report": `Hi ${ticket.customerName.split(" ")[0]},\n\nThank you for reporting this issue. I sincerely apologize for the inconvenience — this is clearly not the experience we want for you. Our engineering team has been notified and is investigating the problem with the highest priority.\n\nYou'll receive an update within 2 hours. In the meantime, please don't hesitate to reach out if there's anything else I can help with.\n\nBest regards,\nSupport Team`,
    "Refund Request": `Hi ${ticket.customerName.split(" ")[0]},\n\nThank you for bringing this to our attention. I've reviewed your account and can confirm the duplicate charge. A full refund of the duplicate amount has been initiated and should appear on your statement within 3–5 business days.\n\nAgain, I apologize for this error. We've taken steps to ensure this doesn't happen again.\n\nBest regards,\nSupport Team`,
    "Pricing Question": `Hi ${ticket.customerName.split(" ")[0]},\n\nGreat to hear you're interested in scaling with us! Our Enterprise plans offer custom pricing based on seat count, usage, and required features. For 50+ seats, we typically offer a 20–30% volume discount.\n\nI'd love to set up a quick call with our sales team to walk you through options tailored to your needs. Would you be available this week?\n\nBest regards,\nSupport Team`,
    "Feature Request": `Hi ${ticket.customerName.split(" ")[0]},\n\nThank you so much for this suggestion — we love hearing from users who are passionate about the product! Your feature request has been logged and shared with our product team.\n\nWe can't promise a timeline, but requests like yours absolutely shape our roadmap. Keep an eye on our changelog for future updates!\n\nBest regards,\nSupport Team`,
  };
  return responses[ticket.intent] ?? responses["Bug Report"];
}

// ─── Metric Card ──────────────────────────────────────────────────────────────

function MetricCard({
  title, value, subtitle, icon: Icon, highlight,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  highlight?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border p-5 transition-all duration-300 hover:scale-[1.02] ${
        highlight
          ? "border-red-500/30 bg-red-500/5 shadow-lg shadow-red-500/10"
          : "border-[#1E293B] bg-[#0A1228]/80"
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{title}</p>
          <p className={`mt-2 text-3xl font-bold tracking-tight ${highlight ? "text-red-400" : "text-slate-100"}`}>
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg ${
            highlight
              ? "bg-red-500/20 text-red-400"
              : "bg-[#0F1A35] text-slate-400"
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {highlight && (
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-red-500 to-rose-500" />
      )}
    </div>
  );
}

// ─── Ticket Row ───────────────────────────────────────────────────────────────

function TicketRow({ ticket, onClick }: { ticket: Ticket; onClick: () => void }) {
  return (
    <tr
      onClick={onClick}
      className={`group cursor-pointer border-b transition-colors duration-200 last:border-b-0 ${
        ticket.isUrgent
          ? "border-red-500/10 bg-red-500/[0.03] hover:bg-red-500/[0.07]"
          : "border-[#1E293B]/60 hover:bg-[#0F1A35]/60"
      }`}
    >
      <td className="py-3.5 pl-4 pr-3 sm:pl-6">
        <div className="flex items-center gap-3">
          {ticket.isUrgent && (
            <span className="flex h-1.5 w-1.5 rounded-full bg-red-500 ring-2 ring-red-500/30" />
          )}
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-100 truncate">{ticket.customerName}</p>
            <p className="text-xs text-slate-500 truncate">{ticket.customerEmail}</p>
          </div>
        </div>
      </td>
      <td className="px-3 py-3.5 max-w-[200px]">
        <p className="text-sm text-slate-300 truncate">{ticket.subject}</p>
      </td>
      <td className="px-3 py-3.5">
        <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${intentColor(ticket.intent)}`}>
          {ticket.intent}
        </span>
      </td>
      <td className="px-3 py-3.5">
        <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${emotionColor(ticket.emotion)}`}>
          {emotionEmoji(ticket.emotion)} {ticket.emotion}
        </span>
      </td>
      <td className="px-3 py-3.5 text-center">
        {ticket.isUrgent ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-xs font-semibold text-red-400">
            <AlertTriangle className="h-3 w-3" /> Urgent
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-[#0F1A35] px-2 py-0.5 text-xs text-slate-500">
            Normal
          </span>
        )}
      </td>
      <td className="py-3.5 pl-3 pr-4 sm:pr-6 text-right">
        <div className="flex items-center justify-end gap-2">
          <span className="text-xs text-slate-500">{formatTime(ticket.createdAt)}</span>
          <ChevronRight className="h-4 w-4 text-slate-600 group-hover:text-slate-400 transition-colors" />
        </div>
      </td>
    </tr>
  );
}

// ─── Insights Drawer ──────────────────────────────────────────────────────────

function InsightsDrawer({ ticket, onClose }: { ticket: Ticket | null; onClose: () => void }) {
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    setAiResponse(null);
    setGenerating(false);
  }, [ticket]);

  const handleGenerate = () => {
    if (!ticket) return;
    setGenerating(true);
    setTimeout(() => {
      setAiResponse(generateAIResponse(ticket));
      setGenerating(false);
    }, 1200);
  };

  return (
    <Sheet open={!!ticket} onOpenChange={(open: boolean) => { if (!open) onClose(); }}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg border-[#1E293B] bg-[#050B18] p-0 flex flex-col"
      >
        {ticket && (
          <>
            <SheetHeader className="border-b border-[#1E293B] px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <SheetTitle className="text-slate-100 text-base font-semibold leading-snug">
                    {ticket.subject}
                  </SheetTitle>
                  <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                    <span className="flex items-center gap-1 text-xs text-slate-500">
                      <Mail className="h-3 w-3" />{ticket.customerEmail}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3 w-3" />{formatTime(ticket.createdAt)}
                    </span>
                  </div>
                </div>
                {ticket.isUrgent && (
                  <span className="shrink-0 flex items-center gap-1 rounded-full bg-red-500/15 px-2.5 py-1 text-xs font-semibold text-red-400">
                    <AlertTriangle className="h-3 w-3" /> Urgent
                  </span>
                )}
              </div>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Customer Message */}
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Customer Message
                </h3>
                <div className="rounded-lg border border-[#1E293B] bg-[#0A1228]/80 p-4 text-sm leading-relaxed text-slate-300">
                  {ticket.message}
                </div>
              </div>

              {/* AI Classification */}
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  AI Classification
                </h3>
                <div className="space-y-4 rounded-lg border border-[#1E293B] bg-[#0A1228]/80 p-4">
                  <div className="flex items-center gap-3">
                    <span className={`rounded-md border px-2 py-0.5 text-xs font-medium ${intentColor(ticket.intent)}`}>
                      {ticket.intent}
                    </span>
                    <span className={`rounded-md border px-2 py-0.5 text-xs font-medium ${emotionColor(ticket.emotion)}`}>
                      {emotionEmoji(ticket.emotion)} {ticket.emotion}
                    </span>
                  </div>
                  <ConfidenceBar
                    label={`Intent: ${ticket.intent}`}
                    value={ticket.intentConfidence}
                    color="bg-gradient-to-r from-blue-500 to-indigo-500"
                  />
                  <ConfidenceBar
                    label={`Emotion: ${ticket.emotion}`}
                    value={ticket.emotionConfidence}
                    color="bg-gradient-to-r from-pink-500 to-rose-500"
                  />
                </div>
              </div>

              {/* AI Response */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    AI-Generated Response
                  </h3>
                </div>
                {aiResponse ? (
                  <div className="rounded-lg border border-blue-500/30 bg-blue-500/5 p-4">
                    <pre className="text-sm leading-relaxed text-slate-300 whitespace-pre-wrap font-sans">
                      {aiResponse}
                    </pre>
                    <button
                      onClick={() => setAiResponse(null)}
                      className="mt-3 text-xs text-slate-500 hover:text-slate-400 underline"
                    >
                      Regenerate
                    </button>
                  </div>
                ) : (
                  <Button
                    onClick={handleGenerate}
                    disabled={generating}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white border-0 shadow-lg shadow-blue-500/20 transition-all duration-300"
                  >
                    {generating ? (
                      <span className="flex items-center gap-2">
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Generating response…
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        Generate AI Response
                      </span>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function LiveQueuePage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [intentFilter, setIntentFilter] = useState<string>("All");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  const loadTickets = useCallback(async () => {
    setLoading(true);
    try {
      const tickets = await fetchTickets();
      setTickets(tickets);
      setLastRefreshed(new Date());
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const filtered = tickets.filter((t) => {
    const matchSearch =
      search === "" ||
      t.customerName.toLowerCase().includes(search.toLowerCase()) ||
      t.subject.toLowerCase().includes(search.toLowerCase()) ||
      t.customerEmail.toLowerCase().includes(search.toLowerCase());
    const matchIntent = intentFilter === "All" || t.intent === intentFilter;
    return matchSearch && matchIntent;
  });

  const urgentCount = tickets.filter((t) => t.isUrgent).length;
  const topIntent = (() => {
    const counts: Record<string, number> = {};
    tickets.forEach((t) => { counts[t.intent] = (counts[t.intent] ?? 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
  })();
  const avgConf =
    tickets.length > 0
      ? Math.round(
          (tickets.reduce((sum, t) => sum + t.intentConfidence, 0) / tickets.length) * 100
        )
      : 0;

  const intentOptions = ["All", "Bug Report", "Refund Request", "Pricing Question", "Feature Request"];

  return (
    <div className="flex-1 bg-[#050B18]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-100">
              Live Ticket Queue
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Real-time AI-classified support tickets · Last refreshed{" "}
              {formatTime(lastRefreshed.toISOString())}
            </p>
          </div>
          <Button
            onClick={loadTickets}
            variant="outline"
            size="sm"
            className="border-[#1E293B] bg-[#0A1228] text-slate-300 hover:bg-[#0F1A35] hover:text-slate-100 self-start sm:self-auto transition-all duration-200"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {/* Metric Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Total Tickets"
            value={tickets.length}
            subtitle="In current queue"
            icon={Users}
          />
          <MetricCard
            title="Urgent Escalations"
            value={urgentCount}
            subtitle="Requires immediate attention"
            icon={AlertTriangle}
            highlight={urgentCount > 0}
          />
          <MetricCard
            title="Top Issue Category"
            value={topIntent}
            subtitle="Most frequent intent"
            icon={Tag}
          />
          <MetricCard
            title="Avg AI Confidence"
            value={`${avgConf}%`}
            subtitle="Intent classification accuracy"
            icon={TrendingUp}
          />
        </div>

        {/* Filters */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <Input
              placeholder="Search by name, email, or subject…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 border-[#1E293B] bg-[#0A1228] text-slate-100 placeholder:text-slate-600 focus:border-blue-500 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {intentOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setIntentFilter(opt)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-all duration-200 ${
                  intentFilter === opt
                    ? "border-blue-500/50 bg-blue-500/10 text-blue-400"
                    : "border-[#1E293B] bg-[#0A1228] text-slate-400 hover:bg-[#0F1A35] hover:text-slate-300"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Ticket Table */}
        <div className="overflow-hidden rounded-xl border border-[#1E293B] bg-[#0A1228]/60">
          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="flex flex-col items-center gap-3">
                <RefreshCw className="h-7 w-7 animate-spin text-blue-500" />
                <p className="text-sm text-slate-500">Loading tickets…</p>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#1E293B] bg-[#0A1228]">
                <Search className="h-6 w-6 text-slate-600" />
              </div>
              <p className="text-sm font-medium text-slate-400">No tickets found</p>
              <p className="text-xs text-slate-600">
                {search || intentFilter !== "All"
                  ? "Try adjusting your filters"
                  : "Submit a ticket in the Simulator to get started"}
              </p>
              {(search || intentFilter !== "All") && (
                <button
                  onClick={() => { setSearch(""); setIntentFilter("All"); }}
                  className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300"
                >
                  <X className="h-3 w-3" /> Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-[#1E293B]">
                    <th className="py-3 pl-4 pr-3 sm:pl-6 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Customer
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Subject
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Intent
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Emotion
                    </th>
                    <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Priority
                    </th>
                    <th className="py-3 pl-3 pr-4 sm:pr-6 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Time
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((ticket) => (
                    <TicketRow
                      key={ticket.id}
                      ticket={ticket}
                      onClick={() => setSelectedTicket(ticket)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {filtered.length > 0 && (
          <p className="mt-3 text-right text-xs text-slate-600">
            Showing {filtered.length} of {tickets.length} tickets
          </p>
        )}
      </div>

      <InsightsDrawer
        ticket={selectedTicket}
        onClose={() => setSelectedTicket(null)}
      />
    </div>
  );
}
