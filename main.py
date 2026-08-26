"""
TicketTriage AI — FastAPI Backend
----------------------------------
Handles incoming customer support tickets, classifies them via Hugging Face
Inference API (intent + emotion), derives urgency, and persists to Supabase.

Run:
    uvicorn main:app --reload --port 8000
"""

import asyncio
import os
import uuid
from datetime import datetime, timezone
from typing import Optional

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field
from supabase import create_client, Client

# ─── Environment ──────────────────────────────────────────────────────────────

load_dotenv()  # reads .env in the project root

SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")
HF_TOKEN: str = os.getenv("HF_TOKEN", "")

HF_API_BASE = "https://api-inference.huggingface.co/models"
INTENT_MODEL = "facebook/bart-large-mnli"
EMOTION_MODEL = "SamLowe/roberta-base-go_emotions"

INTENT_LABELS = ["Bug Report", "Refund Request", "Pricing Question", "Feature Request"]

# ─── Supabase Client ──────────────────────────────────────────────────────────

def _is_supabase_configured() -> bool:
    return bool(
        SUPABASE_URL
        and SUPABASE_URL != "your_supabase_project_url_here"
        and SUPABASE_KEY
        and SUPABASE_KEY != "your_supabase_key_here"
    )


supabase: Optional[Client] = (
    create_client(SUPABASE_URL, SUPABASE_KEY) if _is_supabase_configured() else None
)

# ─── FastAPI App ──────────────────────────────────────────────────────────────

app = FastAPI(
    title="TicketTriage AI",
    description="AI-powered customer support ticket classification and prioritization engine.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Pydantic Models ──────────────────────────────────────────────────────────

class IncomingTicket(BaseModel):
    """Request body for submitting a new support ticket."""

    name: str = Field(..., min_length=1, max_length=120, examples=["Jane Smith"])
    email: EmailStr = Field(..., examples=["jane@acme.com"])
    subject: str = Field(..., min_length=1, max_length=300, examples=["App crashed on payment page"])
    message: str = Field(..., min_length=1, max_length=5000, examples=["Your app crashed three times!"])


class TicketResponse(BaseModel):
    """Full processed ticket returned after classification."""

    id: str
    customer_name: str
    customer_email: str
    subject: str
    message_body: str
    intent_label: str
    intent_confidence: float
    emotion_label: str
    emotion_confidence: float
    is_urgent: bool
    created_at: str
    mode: str = Field(description="'live' when backed by real AI + DB, 'mock' otherwise")


class HealthResponse(BaseModel):
    status: str
    hf_configured: bool
    supabase_configured: bool

# ─── Emotion Normalisation ────────────────────────────────────────────────────

# Maps go_emotions raw labels → our four canonical buckets
_EMOTION_MAP: dict[str, str] = {
    "anger": "Anger",
    "annoyance": "Anger",
    "disappointment": "Disappointment",
    "sadness": "Disappointment",
    "grief": "Disappointment",
    "remorse": "Disappointment",
    "joy": "Joy",
    "admiration": "Joy",
    "excitement": "Joy",
    "amusement": "Joy",
    "love": "Joy",
    "gratitude": "Joy",
    "optimism": "Joy",
    "pride": "Joy",
    "relief": "Joy",
}


def _normalize_emotion(raw_label: str) -> str:
    return _EMOTION_MAP.get(raw_label.lower(), "Neutral")

# ─── Hugging Face Helpers ─────────────────────────────────────────────────────

def _hf_headers() -> dict[str, str]:
    return {"Authorization": f"Bearer {HF_TOKEN}"}


async def _classify_intent(client: httpx.AsyncClient, text: str) -> tuple[str, float]:
    """
    Zero-shot classification with facebook/bart-large-mnli.
    Returns (top_label, confidence_score).
    """
    payload = {
        "inputs": text,
        "parameters": {"candidate_labels": INTENT_LABELS},
    }
    response = await client.post(
        f"{HF_API_BASE}/{INTENT_MODEL}",
        headers=_hf_headers(),
        json=payload,
        timeout=30.0,
    )
    response.raise_for_status()
    data: dict = response.json()

    # bart-large-mnli returns {"sequence":..., "labels":[...], "scores":[...]}
    # labels/scores are already sorted by score descending
    labels: list[str] = data["labels"]
    scores: list[float] = data["scores"]
    return labels[0], round(scores[0], 4)


async def _classify_emotion(client: httpx.AsyncClient, text: str) -> tuple[str, float]:
    """
    Text classification with SamLowe/roberta-base-go_emotions.
    Returns (normalised_emotion_label, confidence_score).
    """
    payload = {"inputs": text}
    response = await client.post(
        f"{HF_API_BASE}/{EMOTION_MODEL}",
        headers=_hf_headers(),
        json=payload,
        timeout=30.0,
    )
    response.raise_for_status()
    data: list = response.json()

    # go_emotions returns [[{"label":..., "score":...}, ...]] — pick top
    results: list[dict] = data[0] if isinstance(data[0], list) else data
    top = max(results, key=lambda x: x["score"])
    label = _normalize_emotion(top["label"])
    return label, round(top["score"], 4)

# ─── Mock Fallback Classifier ─────────────────────────────────────────────────

def _mock_classify(subject: str, message: str) -> tuple[str, float, str, float]:
    """
    Keyword-based heuristic classifier used when HF_TOKEN is absent or API fails.
    Returns (intent, intent_conf, emotion, emotion_conf).
    """
    text = f"{subject} {message}".lower()

    intent, intent_conf = "Pricing Question", 0.72
    if any(kw in text for kw in ["crash", "bug", "error", "broken", "not working", "fails"]):
        intent, intent_conf = "Bug Report", 0.91
    elif any(kw in text for kw in ["refund", "charge", "billed", "money back", "duplicate"]):
        intent, intent_conf = "Refund Request", 0.88
    elif any(kw in text for kw in ["feature", "request", "add", "would love", "dark mode"]):
        intent, intent_conf = "Feature Request", 0.84
    elif any(kw in text for kw in ["price", "pricing", "plan", "cost", "enterprise", "seats"]):
        intent, intent_conf = "Pricing Question", 0.80

    emotion, emotion_conf = "Neutral", 0.78
    if any(kw in text for kw in ["frustrated", "angry", "furious", "unacceptable", "immediately", "extremely"]):
        emotion, emotion_conf = "Anger", 0.87
    elif any(kw in text for kw in ["disappointed", "unfortunately", "double charge", "billed twice", "sad"]):
        emotion, emotion_conf = "Disappointment", 0.83
    elif any(kw in text for kw in ["love", "amazing", "great", "fantastic", "awesome", "wonderful"]):
        emotion, emotion_conf = "Joy", 0.90

    return intent, intent_conf, emotion, emotion_conf

# ─── Urgency Logic ────────────────────────────────────────────────────────────

def _calculate_urgency(intent: str, intent_conf: float, emotion: str) -> bool:
    """
    Marks a ticket as urgent when:
      - Emotion is Anger or Disappointment, OR
      - Intent is Bug Report / Refund Request with ≥75 % confidence.
    Per spec: Refund Request + Anger is always urgent.
    """
    urgent_emotions = {"Anger", "Disappointment"}
    urgent_intents = {"Bug Report", "Refund Request"}
    return emotion in urgent_emotions or (intent in urgent_intents and intent_conf >= 0.75)

# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check() -> HealthResponse:
    """Quick liveness check — shows which integrations are active."""
    return HealthResponse(
        status="ok",
        hf_configured=bool(HF_TOKEN and HF_TOKEN != "your_huggingface_token_here"),
        supabase_configured=_is_supabase_configured(),
    )


@app.post(
    "/api/triage",
    response_model=TicketResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Tickets"],
    summary="Classify and store a support ticket",
)
async def triage_ticket(ticket: IncomingTicket) -> TicketResponse:
    """
    Accepts a raw support ticket, runs simultaneous AI classification for
    intent and emotion via Hugging Face, derives urgency, and persists the
    enriched ticket to Supabase (or returns it in-memory in mock mode).
    """
    has_hf_token = bool(HF_TOKEN and HF_TOKEN != "your_huggingface_token_here")
    mode = "live"

    if has_hf_token:
        try:
            async with httpx.AsyncClient() as client:
                # ── Parallel inference calls ──────────────────────────────
                (intent_label, intent_conf), (emotion_label, emotion_conf) = (
                    await asyncio.gather(
                        _classify_intent(client, f"Subject: {ticket.subject}\n\n{ticket.message}"),
                        _classify_emotion(client, ticket.message),
                    )
                )
        except Exception as exc:
            # HF API unreachable / rate-limited → graceful fallback
            print(f"[WARN] HF API failed ({exc!r}), falling back to mock classifier.")
            intent_label, intent_conf, emotion_label, emotion_conf = _mock_classify(
                ticket.subject, ticket.message
            )
            mode = "mock"
    else:
        intent_label, intent_conf, emotion_label, emotion_conf = _mock_classify(
            ticket.subject, ticket.message
        )
        mode = "mock"

    is_urgent = _calculate_urgency(intent_label, intent_conf, emotion_label)
    ticket_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()

    record = {
        "id": ticket_id,
        "customer_name": ticket.name,
        "customer_email": ticket.email,
        "subject": ticket.subject,
        "message_body": ticket.message,
        "intent_label": intent_label,
        "intent_confidence": intent_conf,
        "emotion_label": emotion_label,
        "emotion_confidence": emotion_conf,
        "is_urgent": is_urgent,
        "created_at": created_at,
    }

    if supabase:
        try:
            supabase.table("tickets").insert(record).execute()
        except Exception as db_exc:
            # DB write failure should not break the API response
            print(f"[ERROR] Supabase insert failed: {db_exc!r}")
    else:
        print(f"[INFO] Supabase not configured — ticket {ticket_id} not persisted.")

    return TicketResponse(**record, mode=mode)

@app.get(
    "/api/tickets",
    response_model=list[TicketResponse],
    tags=["Tickets"],
    summary="Fetch all tickets (urgent first, newest first)",
)
async def get_tickets() -> list[TicketResponse]:
    """
    Returns all stored tickets sorted by urgency (desc) then created_at (desc).
    Falls back to an empty list when Supabase is not configured.
    """
    if not supabase:
        return []

    try:
        result = (
            supabase.table("tickets")
            .select("*")
            .order("is_urgent", desc=True)
            .order("created_at", desc=True)
            .execute()
        )
        return [TicketResponse(**row, mode="live") for row in (result.data or [])]
    except Exception as exc:
        print(f"[ERROR] Supabase fetch failed: {exc}")
        # Return an empty list instead of throwing a 502 error!
        return []