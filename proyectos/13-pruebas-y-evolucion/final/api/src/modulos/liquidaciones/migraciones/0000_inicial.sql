CREATE SCHEMA IF NOT EXISTS "liquidaciones";
--> statement-breakpoint
CREATE TABLE "liquidaciones"."acuerdos" (
	"restaurante_id" uuid PRIMARY KEY NOT NULL,
	"comision" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "liquidaciones"."ventas" (
	"pedido_id" uuid PRIMARY KEY NOT NULL,
	"restaurante_id" uuid,
	"total_centavos" integer,
	"pagada" boolean DEFAULT false NOT NULL,
	"entregada_en" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX "ventas_por_restaurante" ON "liquidaciones"."ventas" USING btree ("restaurante_id","entregada_en");