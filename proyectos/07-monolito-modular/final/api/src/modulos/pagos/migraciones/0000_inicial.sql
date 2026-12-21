CREATE SCHEMA IF NOT EXISTS "pagos";
--> statement-breakpoint
CREATE TABLE "pagos"."intentos" (
	"id" uuid PRIMARY KEY NOT NULL,
	"pedido_id" uuid NOT NULL,
	"monto_centavos" integer NOT NULL,
	"estado" text DEFAULT 'pendiente' NOT NULL,
	"motivo" text,
	"referencia" text,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pagos"."outbox" (
	"id" serial PRIMARY KEY NOT NULL,
	"evento" jsonb NOT NULL,
	"intentos" integer DEFAULT 0 NOT NULL,
	"ultimo_error" text,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"publicado_en" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "pagos"."reembolsos" (
	"pedido_id" uuid PRIMARY KEY NOT NULL,
	"monto_centavos" integer NOT NULL,
	"estado" text DEFAULT 'pendiente' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "un_intento_en_curso" ON "pagos"."intentos" USING btree ("pedido_id") WHERE "pagos"."intentos"."estado" <> 'rechazado';