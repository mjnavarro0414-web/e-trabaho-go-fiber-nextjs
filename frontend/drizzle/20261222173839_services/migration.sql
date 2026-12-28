CREATE TABLE "service_provider" (
	"user_id" text PRIMARY KEY,
	"headline" text NOT NULL,
	"bio" text,
	"years_experience" integer,
	"is_available" boolean DEFAULT true NOT NULL,
	"availability" text[] DEFAULT '{}'::text[] NOT NULL,
	"verified_at" timestamp with time zone,
	"verified_by" text,
	"suspended_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "service_provider_availability_check" CHECK (availability <@ ARRAY['mon_am','mon_pm','tue_am','tue_pm','wed_am','wed_pm','thu_am','thu_pm','fri_am','fri_pm','sat_am','sat_pm','sun_am','sun_pm']::text[]),
	CONSTRAINT "service_provider_years_experience_check" CHECK ("years_experience" >= 0)
);
--> statement-breakpoint
CREATE TABLE "booking" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"client_id" text,
	"provider_id" text,
	"conversation_id" uuid,
	"post_id" uuid,
	"category_id" integer NOT NULL,
	"description" text NOT NULL,
	"barangay" text NOT NULL,
	"address" text,
	"scheduled_on" date NOT NULL,
	"time_slot" text NOT NULL,
	"price_amount" numeric(10,2),
	"price_unit" text,
	"status" text DEFAULT 'requested' NOT NULL,
	"cancelled_by" text,
	"cancel_reason" text,
	"accepted_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "booking_two_people_check" CHECK ("client_id" <> "provider_id"),
	CONSTRAINT "booking_price_amount_check" CHECK ("price_amount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "category" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "category_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL UNIQUE,
	"name" text NOT NULL,
	"icon" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "conversation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"client_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"post_id" uuid,
	"last_message_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "conversation_client_provider_post_key" UNIQUE NULLS NOT DISTINCT("client_id","provider_id","post_id"),
	CONSTRAINT "conversation_two_people_check" CHECK ("client_id" <> "provider_id")
);
--> statement-breakpoint
CREATE TABLE "message" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"conversation_id" uuid NOT NULL,
	"sender_id" text NOT NULL,
	"body" text NOT NULL,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "post" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"type" text NOT NULL,
	"user_id" text NOT NULL,
	"category_id" integer NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"barangay" text NOT NULL,
	"place" text,
	"status" text DEFAULT 'draft' NOT NULL,
	"deadline" date,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "review" (
	"booking_id" uuid,
	"author" text,
	"rating" smallint NOT NULL,
	"comment" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "review_pkey" PRIMARY KEY("booking_id","author"),
	CONSTRAINT "review_rating_check" CHECK ("rating" between 1 and 5)
);
--> statement-breakpoint
CREATE TABLE "service_post" (
	"post_id" uuid PRIMARY KEY,
	"intent" text NOT NULL,
	"price_unit" text NOT NULL,
	"price_amount" numeric(10,2),
	"price_note" text,
	"availability" text[] DEFAULT '{}'::text[] NOT NULL,
	"details" text[] DEFAULT '{}'::text[] NOT NULL,
	CONSTRAINT "service_post_price_amount_check" CHECK ("price_amount" >= 0),
	CONSTRAINT "service_post_availability_check" CHECK (availability <@ ARRAY['mon_am','mon_pm','tue_am','tue_pm','wed_am','wed_pm','thu_am','thu_pm','fri_am','fri_pm','sat_am','sat_pm','sun_am','sun_pm']::text[])
);
--> statement-breakpoint
CREATE TABLE "service_provider_category" (
	"user_id" text,
	"category_id" integer,
	CONSTRAINT "service_provider_category_pkey" PRIMARY KEY("user_id","category_id")
);
--> statement-breakpoint
DROP TABLE "freelancer_profile";--> statement-breakpoint
CREATE INDEX "booking_client_id_status_idx" ON "booking" ("client_id","status");--> statement-breakpoint
CREATE INDEX "booking_provider_id_status_idx" ON "booking" ("provider_id","status");--> statement-breakpoint
CREATE INDEX "conversation_provider_id_idx" ON "conversation" ("provider_id");--> statement-breakpoint
CREATE INDEX "message_conversation_id_created_at_idx" ON "message" ("conversation_id","created_at");--> statement-breakpoint
CREATE INDEX "post_status_published_at_idx" ON "post" ("status","published_at");--> statement-breakpoint
CREATE INDEX "post_category_id_idx" ON "post" ("category_id");--> statement-breakpoint
CREATE INDEX "post_user_id_idx" ON "post" ("user_id");--> statement-breakpoint
CREATE INDEX "service_provider_category_category_id_idx" ON "service_provider_category" ("category_id");--> statement-breakpoint
ALTER TABLE "service_provider" ADD CONSTRAINT "service_provider_user_id_profile_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profile"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "service_provider" ADD CONSTRAINT "service_provider_verified_by_user_id_fkey" FOREIGN KEY ("verified_by") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "booking" ADD CONSTRAINT "booking_client_id_profile_user_id_fkey" FOREIGN KEY ("client_id") REFERENCES "profile"("user_id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "booking" ADD CONSTRAINT "booking_provider_id_service_provider_user_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "service_provider"("user_id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "booking" ADD CONSTRAINT "booking_conversation_id_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversation"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "booking" ADD CONSTRAINT "booking_post_id_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "post"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "booking" ADD CONSTRAINT "booking_category_id_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "category"("id");--> statement-breakpoint
ALTER TABLE "booking" ADD CONSTRAINT "booking_cancelled_by_user_id_fkey" FOREIGN KEY ("cancelled_by") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "conversation" ADD CONSTRAINT "conversation_client_id_profile_user_id_fkey" FOREIGN KEY ("client_id") REFERENCES "profile"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "conversation" ADD CONSTRAINT "conversation_provider_id_service_provider_user_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "service_provider"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "conversation" ADD CONSTRAINT "conversation_post_id_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "post"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "message" ADD CONSTRAINT "message_conversation_id_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversation"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "message" ADD CONSTRAINT "message_sender_id_user_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "post" ADD CONSTRAINT "post_user_id_profile_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profile"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "post" ADD CONSTRAINT "post_category_id_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "category"("id");--> statement-breakpoint
ALTER TABLE "review" ADD CONSTRAINT "review_booking_id_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "booking"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "service_post" ADD CONSTRAINT "service_post_post_id_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "post"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "service_provider_category" ADD CONSTRAINT "service_provider_category_user_id_service_provider_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "service_provider"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "service_provider_category" ADD CONSTRAINT "service_provider_category_category_id_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "category"("id");--> statement-breakpoint
INSERT INTO "category" ("slug", "name", "icon", "sort_order") VALUES
	('carpentry', 'Carpentry and construction', 'hammer', 10),
	('electrical', 'Electrical', 'plug', 20),
	('plumbing', 'Plumbing', 'wrench', 30),
	('cleaning-laundry', 'Cleaning and laundry', 'washer', 40),
	('tutoring', 'Tutoring', 'book', 50),
	('driving-delivery', 'Driving and delivery', 'truck', 60),
	('farm-fishing', 'Farm and fishing work', 'sprout', 70),
	('food-catering', 'Food and catering', 'utensils', 80),
	('beauty-wellness', 'Beauty and wellness', 'scissors', 90),
	('retail-sales', 'Retail and sales', 'store', 100),
	('office-clerical', 'Office and clerical', 'keyboard', 110),
	('other', 'Other', 'ellipsis', 1000);
