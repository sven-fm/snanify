ALTER TABLE "app"."devices" ALTER COLUMN "model" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "app"."events" ADD COLUMN "client_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "app"."events" ADD CONSTRAINT "events_client_id_unique" UNIQUE("client_id");