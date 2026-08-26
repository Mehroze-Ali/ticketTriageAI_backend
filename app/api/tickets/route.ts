import { MOCK_TICKETS, getSortedTickets } from "@/lib/mockTickets";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  try {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from("tickets")
        .select("*")
        .order("is_urgent", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Supabase fetch error:", error);
        // Fallback to mock data on DB error
        return Response.json({ tickets: getSortedTickets(MOCK_TICKETS) });
      }

      // Map snake_case DB columns → camelCase Ticket interface
      const tickets = (data ?? []).map((row) => ({
        id: row.id as string,
        customerName: row.customer_name as string,
        customerEmail: row.customer_email as string,
        subject: row.subject as string,
        message: row.message_body as string,
        intent: row.intent_label as string,
        intentConfidence: row.intent_confidence as number,
        emotion: row.emotion_label as string,
        emotionConfidence: row.emotion_confidence as number,
        isUrgent: row.is_urgent as boolean,
        createdAt: row.created_at as string,
      }));

      return Response.json({ tickets });
    }

    // Mock mode — return in-memory store
    return Response.json({ tickets: getSortedTickets(MOCK_TICKETS) });
  } catch (err) {
    console.error("Tickets route error:", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
