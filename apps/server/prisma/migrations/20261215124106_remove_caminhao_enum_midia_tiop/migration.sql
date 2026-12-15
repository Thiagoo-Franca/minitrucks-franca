/*
  Warnings:

  - The values [CAMINHAO] on the enum `MidiaTipo` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "MidiaTipo_new" AS ENUM ('ORIGINAL', 'MINIATURA');
ALTER TABLE "midias" ALTER COLUMN "tipo" TYPE "MidiaTipo_new" USING ("tipo"::text::"MidiaTipo_new");
ALTER TYPE "MidiaTipo" RENAME TO "MidiaTipo_old";
ALTER TYPE "MidiaTipo_new" RENAME TO "MidiaTipo";
DROP TYPE "public"."MidiaTipo_old";
COMMIT;
