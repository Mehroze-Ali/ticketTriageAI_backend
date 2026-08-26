// ─── Shared Ticket Type ─────────────────────────────────────────────────────
// This interface mirrors the Supabase `tickets` table schema.
// The front-end uses camelCase; the DB uses snake_case (mapped in the API).

export type IntentLabel =
  | "Bug Report"
  | "Refund Request"
  | "Pricing Question"
  | "Feature Request";

export type EmotionLabel = "Anger" | "Disappointment" | "Neutral" | "Joy";

export interface Ticket {
  id: string;
  customerName: string;
  customerEmail: string;
  subject: string;
  message: string;
  intent: IntentLabel;
  intentConfidence: number; // 0-1
  emotion: EmotionLabel;
  emotionConfidence: number; // 0-1
  isUrgent: boolean;
  createdAt: string; // ISO string or relative label
}

// ─── Mock In-Memory Store ────────────────────────────────────────────────────
// Used as a fallback when Supabase is not configured.
// The API route mutates this array; the GET /api/tickets route reads from it.

export const MOCK_TICKETS: Ticket[] = [
  {
    id: "mock-1",
    customerName: "Alex Rivera",
    customerEmail: "alex@acme.com",
    subject: "App keeps crashing on payment page!",
    message:
      "Your application crashed three times while I was trying to complete my purchase. I am extremely frustrated. Fix this immediately or refund my money!",
    intent: "Bug Report",
    intentConfidence: 0.96,
    emotion: "Anger",
    emotionConfidence: 0.92,
    isUrgent: true,
    createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-2",
    customerName: "Sarah Chen",
    customerEmail: "sarah.c@techcorp.io",
    subject: "Requesting refund for double charge",
    message:
      "I noticed my credit card was billed twice for this month's subscription. Please review and process a refund for the duplicate charge.",
    intent: "Refund Request",
    intentConfidence: 0.94,
    emotion: "Disappointment",
    emotionConfidence: 0.88,
    isUrgent: true,
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-3",
    customerName: "Michael Scott",
    customerEmail: "m.scott@dundermifflin.com",
    subject: "Question regarding Enterprise Plan pricing",
    message:
      "Hi team! We are looking to upgrade 50 seats. Can someone from sales share the bulk enterprise pricing tier details?",
    intent: "Pricing Question",
    intentConfidence: 0.91,
    emotion: "Neutral",
    emotionConfidence: 0.85,
    isUrgent: false,
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-4",
    customerName: "Emma Watson",
    customerEmail: "emma@designstudio.co",
    subject: "Feature Request: Dark mode for dashboard",
    message:
      "Love the app so far! It would be amazing if you could add a native dark mode toggle for nighttime work sessions.",
    intent: "Feature Request",
    intentConfidence: 0.89,
    emotion: "Joy",
    emotionConfidence: 0.95,
    isUrgent: false,
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
];

// ─── Ticket Store Helpers ─────────────────────────────────────────────────────

/**
 * Returns all tickets sorted: urgent first, then by createdAt descending.
 */
export function getSortedTickets(tickets: Ticket[]): Ticket[] {
  return [...tickets].sort((a, b) => {
    if (a.isUrgent !== b.isUrgent) return a.isUrgent ? -1 : 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}