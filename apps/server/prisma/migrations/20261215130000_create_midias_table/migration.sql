-- CreateEnum
CREATE TYPE "MidiaTipo" AS ENUM ('CAMINHAO', 'ORIGINAL', 'MINIATURA');

-- CreateTable
CREATE TABLE "midias" (
    "id" UUID NOT NULL,
    "miniatura_id" UUID NOT NULL,
    "tipo" "MidiaTipo" NOT NULL,
    "url" VARCHAR(2048) NOT NULL,
    "storage_key" VARCHAR(255) NOT NULL,
    "alt" VARCHAR(255),
    "posicao" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "midias_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "midias" ADD CONSTRAINT "midias_miniatura_id_fkey" FOREIGN KEY ("miniatura_id") REFERENCES "miniatures"("id") ON DELETE CASCADE ON UPDATE CASCADE;
