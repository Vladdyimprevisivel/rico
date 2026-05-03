-- BlogPost table
CREATE TABLE IF NOT EXISTS "BlogPost" (
  id              SERIAL PRIMARY KEY,
  title           TEXT NOT NULL,
  slug            TEXT UNIQUE NOT NULL,
  excerpt         TEXT DEFAULT '',
  content         TEXT DEFAULT '',
  "coverImage"    TEXT DEFAULT '',
  category        TEXT DEFAULT 'Novidades',
  status          TEXT DEFAULT 'draft',
  "authorName"    TEXT DEFAULT 'RICO Store',
  "publishedAt"   TIMESTAMPTZ,
  "createdAt"     TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt"     TIMESTAMPTZ DEFAULT NOW()
);

-- Admin invite fields on User table
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "inviteToken"        TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "inviteExpiry"       TIMESTAMPTZ;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "mustChangePassword" BOOLEAN DEFAULT FALSE;
