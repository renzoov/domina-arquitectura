CREATE SCHEMA IF NOT EXISTS "pagos";
--> statement-breakpoint
CREATE TABLE "pagos"."eventos" (
	"posicion" bigserial PRIMARY KEY NOT NULL,
	"flujo" text NOT NULL,
	"version" integer NOT NULL,
	"tipo" text NOT NULL,
	"datos" jsonb NOT NULL,
	"metadatos" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"ocurrio_en" timestamp with time zone NOT NULL,
	CONSTRAINT "un_evento_por_version" UNIQUE("flujo","version")
);
--> statement-breakpoint
CREATE TABLE "pagos"."lista" (
	"pago_id" uuid PRIMARY KEY NOT NULL,
	"monto_centavos" integer NOT NULL,
	"cobrado_centavos" integer DEFAULT 0 NOT NULL,
	"devuelto_centavos" integer DEFAULT 0 NOT NULL,
	"ultimo" text NOT NULL,
	"actualizado_en" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pagos"."reembolsos_pendientes" (
	"pago_id" uuid PRIMARY KEY NOT NULL,
	"monto_centavos" integer NOT NULL,
	"desde" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "lista_por_fecha" ON "pagos"."lista" USING btree ("actualizado_en" DESC NULLS LAST);