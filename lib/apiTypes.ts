/**
 * lib/apiTypes.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for the FastAPI TicketResponse schema and a helper
 * that adapts it to the camelCase UI Ticket shape used by existing components.
 */

import { type Ticket, type IntentLabel, type EmotionLabel, getSortedTickets } from "@/lib/mockTickets";

// ─── FastAPI response shape (snake_case, mirrors Pydantic TicketResponse) ────

export interface ApiTicket {
  id: string;
  customer_name: string;
  customer_email: string;
  subject: string;
  message_body: string;
  intent_label: string;
  intent_confidence: number;
  emotion_label: string;
  emotion_confidence: number;
  is_urgent: boolean;
  created_at: string;
  mode: "live" | "mock";
}

// FastAPI GET /api/tickets returns a plain array (not wrapped in { tickets: [] })
export interface ApiTicketsResponse {
  // The Python endpoint returns `list[TicketResponse]` → bare JSON array
  tickets?: ApiTicket[];   // kept for backwards compat with old Next.js route
}

// FastAPI POST /api/triage returns the ticket directly (not wrapped in { ticket: {} })
export interface ApiTriageResponse {
  // The Python endpoint returns `TicketResponse` directly as a 201 body
  id?: string;             // present when response is the ticket itself
  detail?: string;         // FastAPI validation error field
  error?: string;          // legacy Next.js error field
  [key: string]: unknown;
}

// ─── Base URL ─────────────────────────────────────────────────────────────────

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ─── Adapter: ApiTicket → UI Ticket ──────────────────────────────────────────

export function adaptApiTicket(t: ApiTicket): Ticket {
  return {
    id: t.id,
    customerName: t.customer_name,
    customerEmail: t.customer_email,
    subject: t.subject,
    message: t.message_body,
    intent: t.intent_label as IntentLabel,
    intentConfidence: t.intent_confidence,
    emotion: t.emotion_label as EmotionLabel,
    emotionConfidence: t.emotion_confidence,
    isUrgent: t.is_urgent,
    createdAt: t.created_at,
  };
}

// ─── Fetch helpers ────────────────────────────────────────────────────────────

/**
 * GET /api/tickets — returns UI-ready tickets sorted by urgency then date.
 * The FastAPI endpoint returns a bare JSON array; this handles both that shape
 * and the old Next.js { tickets: [] } wrapped shape for safety.
 */
export async function fetchTickets(): Promise<Ticket[]> {
  const res = await fetch(`${API_BASE}/api/tickets`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch tickets: ${res.status}`);

  const raw: unknown = await res.json();

  // FastAPI returns a bare array; old Next.js route returned { tickets: [] }
  const apiTickets: ApiTicket[] = Array.isArray(raw)
    ? (raw as ApiTicket[])
    : ((raw as { tickets?: ApiTicket[] }).tickets ?? []);

  return getSortedTickets(apiTickets.map(adaptApiTicket));
}

/**
 * POST /api/triage — submits a new ticket and returns the classified result.
 * FastAPI returns the TicketResponse directly as the 201 body (not wrapped).
 */
export async function submitTicket(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ ticket: Ticket; mode: string }> {
  const res = await fetch(`${API_BASE}/api/triage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const raw: unknown = await res.json();

  if (!res.ok) {
    // FastAPI validation errors come back as { detail: "..." }
    const detail =
      (raw as { detail?: string }).detail ??
      (raw as { error?: string }).error ??
      "Classification failed. Please try again.";
    throw new Error(detail);
  }

  // FastAPI returns the ticket object directly (not wrapped in { ticket: ... })
  const apiTicket = raw as ApiTicket;
  return {
    ticket: adaptApiTicket(apiTicket),
    mode: apiTicket.mode ?? "mock",
  };
}
