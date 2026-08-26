"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { BarChart3, AlertTriangle, RefreshCw, TrendingUp, PieChart as PieIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type Ticket } from "@/lib/mockTickets";
import { fetchTickets } from "@/lib/apiTypes";

// ─── Chart Colors ─────────────────────────────────────────────────────────────

const INTENT_COLORS: Record<string, string> = {
  "Bug Report": "#f87171",       // red-400
  "Refund Request": "#fb923c",   // orange-400
  "Pricing Question": "#60a5fa", // blue-400
  "Feature Request": "#34d399",  // emerald-400
};

const EMOTION_COLORS: Record<string, string> = {
  Anger: "#fb7185",        // rose-400
  Disappointment: "#fb923c", // orange-400
  Neutral: "#94a3b8",      // slate-400
  Joy: "#4ade80",          // green-400
};

// ─── Custom Tooltip ───────────────────────────────────────────────────────────

function CustomBarTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (active && payload && payload.length > 0) {
    return (
      <div className="rounded-lg border border-[#1E293B] bg-[#0A1228] px-3 py-2 shadow-xl text-xs">
        <p className="font-medium text-slate-200 mb-1">{label}</p>
        <p className="text-blue-400">{payload[0].value} ticket{payload[0].value !== 1 ? "s" : ""}</p>
      </div>
    );
  }
  return null;
}

function CustomPieTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { percent: number } }> }) {
  if (active && payload && payload.length > 0) {
    return (
      <div className="rounded-lg border border-[#1E293B] bg-[#0A1228] px-3 py-2 shadow-xl text-xs">
        <p className="font-medium text-slate-200">{payload[0].name}</p>
        <p className="text-blue-400">{payload[0].value} ticket{payload[0].value !== 1 ? "s" : ""}</p>
        <p className="text-slate-500">{(payload[0].payload.percent * 100).toFixed(1)}%</p>
      </div>
    );
  }
  return null;
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ title, value, subtitle, color }: { title: string; value: string | number; subtitle?: string; color: string }) {
  return (
    <div className="rounded-xl border border-[#1E293B] bg-[#0A1228]/80 p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{title}</p>
      <p className={`mt-2 text-3xl font-bold tracking-tight ${color}`}>{value}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AnalyticsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const tickets = await fetchTickets();
      setTickets(tickets);
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadTickets(); }, []);

  // Compute chart data
  const intentCounts = tickets.reduce<Record<string, number>>((acc, t) => {
    acc[t.intent] = (acc[t.intent] ?? 0) + 1;
    return acc;
  }, {});

  const intentData = [
    "Bug Report", "Refund Request", "Pricing Question", "Feature Request",
  ].map((label) => ({
    name: label,
    count: intentCounts[label] ?? 0,
    fill: INTENT_COLORS[label],
  }));

  const emotionCounts = tickets.reduce<Record<string, number>>((acc, t) => {
    acc[t.emotion] = (acc[t.emotion] ?? 0) + 1;
    return acc;
  }, {});

  const emotionData = ["Anger", "Disappointment", "Neutral", "Joy"].map((label) => ({
    name: label,
    value: emotionCounts[label] ?? 0,
    fill: EMOTION_COLORS[label],
  }));

  const urgentCount = tickets.filter((t) => t.isUrgent).length;
  const urgentPct = tickets.length > 0 ? Math.round((urgentCount / tickets.length) * 100) : 0;
  const avgConf = tickets.length > 0
    ? Math.round((tickets.reduce((s, t) => s + t.intentConfidence, 0) / tickets.length) * 100)
    : 0;
  const topIntent = intentData.sort((a, b) => b.count - a.count)[0]?.name ?? "—";

  return (
    <div className="flex-1 bg-[#050B18]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-100">Analytics</h1>
              <p className="text-sm text-slate-500">
                Ticket trends, emotion distribution &amp; AI confidence insights
              </p>
            </div>
          </div>
          <Button
            onClick={loadTickets}
            variant="outline"
            size="sm"
            className="border-[#1E293B] bg-[#0A1228] text-slate-300 hover:bg-[#0F1A35] hover:text-slate-100 self-start sm:self-auto"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-40">
            <div className="flex flex-col items-center gap-3">
              <RefreshCw className="h-8 w-8 animate-spin text-violet-500" />
              <p className="text-sm text-slate-500">Loading analytics…</p>
            </div>
          </div>
        ) : (
          <>
            {/* Summary Stats */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Tickets"
                value={tickets.length}
                subtitle="All time in current store"
                color="text-slate-100"
              />
              <StatCard
                title="Urgent Rate"
                value={`${urgentPct}%`}
                subtitle={`${urgentCount} of ${tickets.length} tickets`}
                color="text-red-400"
              />
              <StatCard
                title="Top Intent"
                value={topIntent}
                subtitle="Most common category"
                color="text-blue-400"
              />
              <StatCard
                title="AI Confidence"
                value={`${avgConf}%`}
                subtitle="Average intent accuracy"
                color="text-emerald-400"
              />
            </div>

            {/* Charts Grid */}
            <div className="grid gap-6 lg:grid-cols-5">
              {/* Bar Chart — Intent Distribution */}
              <div className="lg:col-span-3 rounded-xl border border-[#1E293B] bg-[#0A1228]/40 p-6">
                <div className="mb-5 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-400" />
                  <h2 className="text-sm font-semibold text-slate-200">
                    Ticket Volume by Intent
                  </h2>
                </div>
                {tickets.length === 0 ? (
                  <div className="flex h-48 items-center justify-center text-sm text-slate-600">
                    No data yet — submit tickets in the Simulator
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart
                      data={intentData}
                      margin={{ top: 5, right: 10, left: -15, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: "#71717a", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        angle={-20}
                        textAnchor="end"
                        height={50}
                      />
                      <YAxis
                        tick={{ fill: "#71717a", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "#27272a60" }} />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {intentData.map((entry, idx) => (
                          <Cell key={idx} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Donut Chart — Emotion Distribution */}
              <div className="lg:col-span-2 rounded-xl border border-[#1E293B] bg-[#0A1228]/40 p-6">
                <div className="mb-5 flex items-center gap-2">
                  <PieIcon className="h-4 w-4 text-pink-400" />
                  <h2 className="text-sm font-semibold text-slate-200">
                    Emotion Distribution
                  </h2>
                </div>
                {tickets.length === 0 ? (
                  <div className="flex h-48 items-center justify-center text-sm text-slate-600">
                    No data yet
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={emotionData}
                        cx="50%"
                        cy="45%"
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={3}
                        dataKey="value"
                        stroke="none"
                      >
                        {emotionData.map((entry, idx) => (
                          <Cell key={idx} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip />} />
                      <Legend
                        iconType="circle"
                        iconSize={8}
                        wrapperStyle={{
                          fontSize: "11px",
                          color: "#71717a",
                          paddingTop: "8px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Urgency Breakdown */}
            <div className="mt-6 rounded-xl border border-[#1E293B] bg-[#0A1228]/40 p-6">
              <div className="mb-5 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-400" />
                <h2 className="text-sm font-semibold text-slate-200">Urgency Breakdown</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {(["Bug Report", "Refund Request", "Pricing Question", "Feature Request"] as const).map((intent) => {
                  const total = tickets.filter((t) => t.intent === intent).length;
                  const urgent = tickets.filter((t) => t.intent === intent && t.isUrgent).length;
                  const pct = total > 0 ? Math.round((urgent / total) * 100) : 0;
                  return (
                    <div key={intent} className="rounded-lg border border-[#1E293B] p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-slate-300">{intent}</span>
                        <span className="text-xs text-slate-500">{total} total</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#0F1A35] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-red-500 to-rose-500 transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs text-slate-600">{urgent} urgent</span>
                        <span className="text-xs font-semibold text-red-400">{pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
