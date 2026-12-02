CREATE TYPE "public"."challenge_status" AS ENUM('PENDING', 'USED', 'INVALID');--> statement-breakpoint
CREATE TABLE "device_challenges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"nonce" text NOT NULL,
	"status" "challenge_status" DEFAULT 'PENDING' NOT NULL,
	"attempt_count" integer DEFAULT 0 NOT NULL,
	"expires_at" text NOT NULL,
	"created_at" text DEFAULT now() NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL,
	CONSTRAINT "device_challenges_nonce_unique" UNIQUE("nonce")
);
--> statement-breakpoint
ALTER TABLE "devices" ALTER COLUMN "registered_at" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "devices" ALTER COLUMN "registered_at" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "devices" ALTER COLUMN "revoked_at" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "devices" ALTER COLUMN "revoked_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "device_challenges" ADD CONSTRAINT "device_challenges_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;