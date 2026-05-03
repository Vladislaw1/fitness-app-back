-- CreateTable
CREATE TABLE "search_translations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "source_text" VARCHAR(255) NOT NULL,
    "target_text" VARCHAR(255) NOT NULL,
    "source_lang" VARCHAR(10) NOT NULL DEFAULT 'uk',
    "target_lang" VARCHAR(10) NOT NULL DEFAULT 'en',
    "usage_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "search_translations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "search_translations_source_text_idx" ON "search_translations"("source_text");

-- CreateIndex
CREATE UNIQUE INDEX "search_translations_source_text_source_lang_target_lang_key" ON "search_translations"("source_text", "source_lang", "target_lang");
