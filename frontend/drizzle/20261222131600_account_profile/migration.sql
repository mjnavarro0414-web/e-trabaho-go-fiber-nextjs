CREATE TABLE "account_profile" (
	"user_id" text PRIMARY KEY,
	"type" text NOT NULL,
	"status" text NOT NULL,
	"organization_name" text,
	"area" text NOT NULL,
	"phone" text NOT NULL,
	"review_note" text,
	"reviewed_by" text,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "account_profile_status_idx" ON "account_profile" ("status","updated_at");--> statement-breakpoint
ALTER TABLE "account_profile" ADD CONSTRAINT "account_profile_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "account_profile" ADD CONSTRAINT "account_profile_reviewed_by_user_id_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "user"("id") ON DELETE SET NULL;