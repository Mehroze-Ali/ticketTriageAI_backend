import { HfInference } from "@huggingface/inference";
import { MOCK_TICKETS, type Ticket, type IntentLabel, type EmotionLabel } from "@/lib/mockTickets";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

// ─── Intent → Emotion label normalization ────────────────────────────────────

const HF_INTENT_LABELS: string[] = [
  "Bug Report",
  "Refund Request",
  "Pricing Question",
  "Feature Request",
];

// Maps go_emotions top labels to our four canonical emotion labels
function normalizeEmotion(label: string): EmotionLabel {
  const l = label.toLowerCase();
  if (l === "anger" || l === "annoyance") return "Anger";
  if (
    l === "disappointment" ||
    l === "sadness" ||
    l === "grief" ||
    l === "remorse"
  )
    return "Disappointment";
  if (l === "joy" || l === "admiration" || l === "excitement" || l === "amusement" || l === "love" || l === "gratitude" || l === "optimism" || l === "pride" || l === "relief")
    return "Joy";
  return "Neutral";
}

// ─── Mock Classifier (fallback) ───────────────────────────────────────────────

function mockClassify(message: string, subject: string): { intent: IntentLabel; intentConf: number; emotion: EmotionLabel; emotionConf: number } {
  const text = `${subject} ${message}`.toLowerCase();

  let intent: IntentLabel = "Pricing Question";
  let intentConf = 0.72;
  if (text.includes("crash") || text.includes("bug") || text.includes("error") || text.includes("broken") || text.includes("not working")) {
    intent = "Bug Report"; intentConf = 0.91;
  } else if (text.includes("refund") || text.includes("charge") || text.includes("billed") || text.includes("money back")) {
    intent = "Refund Request"; intentConf = 0.88;
  } else if (text.includes("feature") || text.includes("request") || text.includes("add") || text.includes("would love") || text.includes("dark mode")) {
    intent = "Feature Request"; intentConf = 0.84;
  } else if (text.includes("price") || text.includes("pricing") || text.includes("plan") || text.includes("cost") || text.includes("enterprise")) {
    intent = "Pricing Question"; intentConf = 0.80;
  }

  let emotion: EmotionLabel = "Neutral";
  let emotionConf = 0.78;
  if (text.includes("frustrated") || text.includes("angry") || text.includes("furious") || text.includes("unacceptable") || text.includes("immediately")) {
    emotion = "Anger"; emotionConf = 0.87;
  } else if (text.includes("disappointed") || text.includes("unfortunately") || text.includes("double charge") || text.includes("billed twice")) {
    emotion = "Disappointment"; emotionConf = 0.83;
  } else if (text.includes("love") || text.includes("amazing") || text.includes("great") || text.includes("fantastic") || text.includes("awesome")) {
    emotion = "Joy"; emotionConf = 0.90;
  }

  return { intent, intentConf, emotion, emotionConf };
}

// ─── Urgency Calculation ──────────────────────────────────────────────────────

function calculateUrgency(intent: IntentLabel, intentConf: number, emotion: EmotionLabel): boolean {
  const urgentEmotions: EmotionLabel[] = ["Anger", "Disappointment"];
  const urgentIntents: IntentLabel[] = ["Bug Report", "Refund Request"];
  return urgentEmotions.includes(emotion) || (urgentIntents.includes(intent) && intentConf >= 0.75);
}

// ─── Route Handler ────────────────────────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const body = await request.json() as {
      customerName: string;
      customerEmail: string;
      subject: string;
      message: string;
    };

    const { customerName, customerEmail, subject, message } = body;

    if (!customerName || !customerEmail || !subject || !message) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    let intent: IntentLabel;
    let intentConf: number;
    let emotion: EmotionLabel;
    let emotionConf: number;

    const hfToken = process.env.HF_TOKEN;
    const hasValidToken = hfToken && hfToken !== "your_huggingface_token_here";

    if (hasValidToken) {
      try {
        const hf = new HfInference(hfToken);

        // Parallel inference calls for speed
        const [intentResult, emotionResult] = await Promise.all([
          hf.zeroShotClassification({
            model: "facebook/bart-large-mnli",
            inputs: `Subject: ${subject}\n\n${message}`,
            parameters: { candidate_labels: HF_INTENT_LABELS },
          }),
          hf.textClassification({
            model: "SamLowe/roberta-base-go_emotions",
            inputs: message,
          }),
        ]);

        // facebook/bart-large-mnli returns array of {label, score} sorted descending by score
        const topIntent = Array.isArray(intentResult) ? intentResult[0] : intentResult;
        intent = topIntent.label as IntentLabel;
        intentConf = topIntent.score;

        // go_emotions returns array sorted by score
        const topEmotion = Array.isArray(emotionResult) ? emotionResult[0] : emotionResult;
        emotion = normalizeEmotion(topEmotion.label);
        emotionConf = topEmotion.score;
      } catch (hfError) {
        console.warn("HF API call failed, falling back to mock classifier:", hfError);
        const mock = mockClassify(message, subject);
        intent = mock.intent;
        intentConf = mock.intentConf;
        emotion = mock.emotion;
        emotionConf = mock.emotionConf;
      }
    } else {
      // No token provided — use mock classifier
      const mock = mockClassify(message, subject);
      intent = mock.intent;
      intentConf = mock.intentConf;
      emotion = mock.emotion;
      emotionConf = mock.emotionConf;
    }

    const isUrgent = calculateUrgency(intent, intentConf, emotion);

    const ticket: Ticket = {
      id: crypto.randomUUID(),
      customerName,
      customerEmail,
      subject,
      message,
      intent,
      intentConfidence: Math.round(intentConf * 1000) / 1000,
      emotion,
      emotionConfidence: Math.round(emotionConf * 1000) / 1000,
      isUrgent,
      createdAt: new Date().toISOString(),
    };

    // Persist to Supabase if configured
    if (isSupabaseConfigured() && supabase) {
      const { error: dbError } = await supabase.from("tickets").insert({
        id: ticket.id,
        customer_name: ticket.customerName,
        customer_email: ticket.customerEmail,
        subject: ticket.subject,
        message_body: ticket.message,
        intent_label: ticket.intent,
        intent_confidence: ticket.intentConfidence,
        emotion_label: ticket.emotion,
        emotion_confidence: ticket.emotionConfidence,
        is_urgent: ticket.isUrgent,
        created_at: ticket.createdAt,
      });

      if (dbError) {
        console.error("Supabase insert error:", dbError);
        // Still return the ticket even if DB write fails
      }
    } else {
      // Fallback: prepend to in-memory mock store
      MOCK_TICKETS.unshift(ticket);
    }

    return Response.json({ ticket }, { status: 200 });
  } catch (err) {
    console.error("Triage route error:", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
