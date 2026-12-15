-- CreateEnum
CREATE TYPE "MiniatureStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "miniatures" (
    "id" UUID NOT NULL,
    "autor_id" UUID NOT NULL,
    "category_id" UUID NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "titulo" VARCHAR(255) NOT NULL,
    "marca" VARCHAR(255) NOT NULL,
    "modelo" VARCHAR(255) NOT NULL,
    "escala" SMALLINT NOT NULL,
    "descricao" TEXT NOT NULL,
    "status" "MiniatureStatus" NOT NULL DEFAULT 'DRAFT',
    "publicado_em" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "miniatures_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "miniatures_slug_key" ON "miniatures"("slug");

-- AddForeignKey
ALTER TABLE "miniatures" ADD CONSTRAINT "miniatures_autor_id_fkey" FOREIGN KEY ("autor_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "miniatures" ADD CONSTRAINT "miniatures_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
