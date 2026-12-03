CREATE INDEX "app_devices_account_idx" ON "app"."devices" USING btree ("account_id");--> statement-breakpoint
CREATE INDEX "app_events_device_idx" ON "app"."events" USING btree ("device_id");--> statement-breakpoint
ALTER TABLE "app"."accounts" DROP COLUMN "email";