CREATE SCHEMA IF NOT EXISTS "precios";
--> statement-breakpoint
CREATE TABLE "precios"."promociones" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"nombre" text NOT NULL,
	"regla" jsonb NOT NULL
);
--> statement-breakpoint
CREATE INDEX "promociones_por_restaurante" ON "precios"."promociones" USING btree ("restaurante_id");