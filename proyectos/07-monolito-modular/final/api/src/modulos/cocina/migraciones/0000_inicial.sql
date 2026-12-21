CREATE SCHEMA IF NOT EXISTS "cocina";
--> statement-breakpoint
CREATE TABLE "cocina"."comandas" (
	"pedido_id" uuid PRIMARY KEY NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"encargo" jsonb NOT NULL,
	"estado" text DEFAULT 'pendiente' NOT NULL,
	"creada_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cocina"."outbox" (
	"id" serial PRIMARY KEY NOT NULL,
	"evento" jsonb NOT NULL,
	"intentos" integer DEFAULT 0 NOT NULL,
	"ultimo_error" text,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"publicado_en" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "cocina"."por_preparar" (
	"pedido_id" uuid PRIMARY KEY NOT NULL,
	"encargo" jsonb,
	"pagado" boolean DEFAULT false NOT NULL,
	"cancelado" boolean DEFAULT false NOT NULL
);
