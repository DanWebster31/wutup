-- Admin → Homepage → Content background: a picture behind the main content of every page.
ALTER TABLE "SiteContent" ADD COLUMN "contentBackground" TEXT;
ALTER TABLE "SiteContent" ADD COLUMN "contentBackgroundOn" BOOLEAN NOT NULL DEFAULT true;
