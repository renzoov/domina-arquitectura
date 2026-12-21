CREATE SCHEMA IF NOT EXISTS "pedidos";
--> statement-breakpoint
CREATE TABLE "pedidos"."cupones" (
	"codigo" text PRIMARY KEY NOT NULL,
	"fijo_centavos" integer,
	"porcentaje" integer,
	"minimo_centavos" integer NOT NULL,
	"vale_hasta" timestamp with time zone NOT NULL,
	"restaurantes" uuid[]
);
--> statement-breakpoint
CREATE TABLE "pedidos"."inbox" (
	"consumidor" text NOT NULL,
	"mensaje_id" text NOT NULL,
	"recibido_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "inbox_consumidor_mensaje_id_pk" PRIMARY KEY("consumidor","mensaje_id")
);
--> statement-breakpoint
CREATE TABLE "pedidos"."intenciones" (
	"cliente_id" uuid NOT NULL,
	"clave" text NOT NULL,
	"huella" text NOT NULL,
	"pedido_id" uuid NOT NULL,
	"total_centavos" integer NOT NULL,
	"creada_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "intenciones_cliente_id_clave_pk" PRIMARY KEY("cliente_id","clave")
);
--> statement-breakpoint
CREATE TABLE "pedidos"."lineas" (
	"pedido_id" uuid NOT NULL,
	"plato_id" uuid NOT NULL,
	"nombre" text NOT NULL,
	"precio_centavos" integer NOT NULL,
	"cantidad" integer NOT NULL,
	CONSTRAINT "lineas_pedido_id_plato_id_pk" PRIMARY KEY("pedido_id","plato_id")
);
--> statement-breakpoint
CREATE TABLE "pedidos"."outbox" (
	"id" serial PRIMARY KEY NOT NULL,
	"mensaje" jsonb NOT NULL,
	"causa" text,
	"profundidad" integer DEFAULT 0 NOT NULL,
	"intentos" integer DEFAULT 0 NOT NULL,
	"ultimo_error" text,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"publicado_en" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "pedidos"."pedidos" (
	"id" uuid PRIMARY KEY NOT NULL,
	"cliente_id" uuid NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"restaurante" text NOT NULL,
	"origen_latitud" double precision NOT NULL,
	"origen_longitud" double precision NOT NULL,
	"estado" text NOT NULL,
	"calle" text NOT NULL,
	"notas" text,
	"latitud" double precision NOT NULL,
	"longitud" double precision NOT NULL,
	"envio_centavos" integer NOT NULL,
	"descuento_centavos" integer NOT NULL,
	"total_centavos" integer NOT NULL,
	"pagado_centavos" integer NOT NULL,
	"cupon" text,
	"version" integer NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pedidos"."sagas" (
	"pedido_id" uuid PRIMARY KEY NOT NULL,
	"paso" text NOT NULL,
	"intentos" integer DEFAULT 0 NOT NULL,
	"desde" timestamp with time zone NOT NULL,
	"vence_en" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "pedidos"."usos_de_cupon" (
	"codigo" text NOT NULL,
	"cliente_id" uuid NOT NULL,
	"pedido_id" uuid NOT NULL,
	CONSTRAINT "usos_de_cupon_codigo_cliente_id_pk" PRIMARY KEY("codigo","cliente_id")
);
--> statement-breakpoint
CREATE TABLE "pedidos"."seguimiento" (
	"pedido_id" uuid PRIMARY KEY NOT NULL,
	"cliente_id" uuid NOT NULL,
	"restaurante" text NOT NULL,
	"platos" text[] NOT NULL,
	"envio_centavos" integer NOT NULL,
	"descuento_centavos" integer NOT NULL,
	"total_centavos" integer NOT NULL,
	"pasos" jsonb NOT NULL,
	"pago" text DEFAULT 'sin_pagar' NOT NULL,
	"cierre" text,
	"cancelando" boolean DEFAULT false NOT NULL,
	"estimado_para" timestamp with time zone,
	"repartidor" text,
	"version" integer DEFAULT 1 NOT NULL,
	"realizado_en" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "pedidos"."lineas" ADD CONSTRAINT "lineas_pedido_id_pedidos_id_fk" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"."pedidos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pedidos_por_cliente" ON "pedidos"."pedidos" USING btree ("cliente_id","creado_en" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "pedidos_por_restaurante" ON "pedidos"."pedidos" USING btree ("restaurante_id","estado");--> statement-breakpoint
CREATE INDEX "sagas_por_vencer" ON "pedidos"."sagas" USING btree ("vence_en");--> statement-breakpoint
CREATE INDEX "seguimiento_por_cliente" ON "pedidos"."seguimiento" USING btree ("cliente_id","realizado_en" DESC NULLS LAST);