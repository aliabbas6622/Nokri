-- Migration: Add red_flags column to job_listings
ALTER TABLE job_listings ADD COLUMN IF NOT EXISTS red_flags JSONB;
