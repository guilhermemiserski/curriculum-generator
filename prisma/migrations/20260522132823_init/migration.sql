-- CreateTable
CREATE TABLE "Resume" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "linkedInUrl" TEXT,
    "jobTitle" TEXT,
    "companyName" TEXT,
    "roleFocus" TEXT,
    "language" TEXT NOT NULL DEFAULT 'en',
    "template" TEXT NOT NULL DEFAULT 'classic',
    "profileData" TEXT NOT NULL,
    "jobAnalysis" TEXT,
    "originalResume" TEXT,
    "generatedResume" TEXT NOT NULL,
    "matchAnalysis" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
