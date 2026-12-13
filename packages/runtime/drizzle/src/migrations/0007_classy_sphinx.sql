CREATE TYPE "public"."device_unlock_request_status" AS ENUM('PENDING', 'APPROVED', 'REJECTED');--> statement-breakpoint
CREATE TABLE "device_unlock_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"status" "device_unlock_request_status" DEFAULT 'PENDING' NOT NULL,
	"requested_at" text NOT NULL,
	"resolved_at" text,
	"resolved_by" uuid,
	"created_at" text DEFAULT now() NOT NULL,
	"updated_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "device_unlock_requests" ADD CONSTRAINT "device_unlock_requests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "device_unlock_requests" ADD CONSTRAINT "device_unlock_requests_resolved_by_users_id_fk" FOREIGN KEY ("resolved_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "device_unlock_requests_pending_user_idx" ON "device_unlock_requests" USING btree ("user_id") WHERE status = 'PENDING';