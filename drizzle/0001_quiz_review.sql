CREATE TABLE IF NOT EXISTS "quiz_review" (
  "user_id" text NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
  "card_id" text NOT NULL,
  "stage" integer NOT NULL,
  "due" timestamptz NOT NULL,
  CONSTRAINT "quiz_review_user_card_idx" UNIQUE ("user_id","card_id")
);
