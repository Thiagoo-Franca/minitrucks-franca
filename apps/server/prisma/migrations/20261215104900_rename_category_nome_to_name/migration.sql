-- RenameColumn
ALTER TABLE "categories" RENAME COLUMN "nome" TO "name";

-- RenameIndex
ALTER INDEX "categories_nome_key" RENAME TO "categories_name_key";
