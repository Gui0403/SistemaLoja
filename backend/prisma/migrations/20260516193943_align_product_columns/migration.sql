-- Preserve existing stock thresholds while aligning the column name with Prisma.
BEGIN;

ALTER TABLE "produtos" RENAME COLUMN "estoqueMínimo" TO "estoqueMinimo";
ALTER TABLE "produtos" ADD COLUMN "deletadoEm" TIMESTAMP(3);

COMMIT;
