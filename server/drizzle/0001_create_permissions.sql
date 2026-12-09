CREATE TABLE "permissions" (
	"id" text PRIMARY KEY NOT NULL,
	"urls" text[] NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
