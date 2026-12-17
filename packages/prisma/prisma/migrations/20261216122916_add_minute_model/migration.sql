-- CreateTable
CREATE TABLE "minute" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT,
    "discordThreadId" TEXT NOT NULL,
    "discordThreadUrl" TEXT,
    "growiPageId" TEXT,
    "growiPageUrl" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "tags" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "minute_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "minute_discordThreadId_key" ON "minute"("discordThreadId");
