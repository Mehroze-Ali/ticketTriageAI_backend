-- TicketTriage AI - Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor to create the tickets table

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS tickets (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name   TEXT NOT NULL,
  customer_email  TEXT NOT NULL,
  subject         TEXT NOT NULL,
  message_body    TEXT NOT NULL,
  intent_label    TEXT NOT NULL,
  intent_confidence FLOAT NOT NULL DEFAULT 0,
  emotion_label   TEXT NOT NULL,
  emotion_confidence FLOAT NOT NULL DEFAULT 0,
  is_urgent       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for sorting by urgency and created_at (live queue ordering)
CREATE INDEX IF NOT EXISTS idx_tickets_urgent_created
  ON tickets (is_urgent DESC, created_at DESC);

-- Index for analytics queries
CREATE INDEX IF NOT EXISTS idx_tickets_intent
  ON tickets (intent_label);

CREATE INDEX IF NOT EXISTS idx_tickets_emotion
  ON tickets (emotion_label);

-- Enable Row Level Security (RLS) - configure policies as needed for production
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;

-- For development: allow all operations (restrict in production)
CREATE POLICY "Allow all operations for development"
  ON tickets FOR ALL
  USING (true)
  WITH CHECK (true);
