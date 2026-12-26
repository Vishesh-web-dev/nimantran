ALTER TABLE "guests" ADD COLUMN "lang" text DEFAULT 'en' NOT NULL;--> statement-breakpoint
ALTER TABLE "guests" ADD COLUMN "local" jsonb DEFAULT '{}'::jsonb NOT NULL;