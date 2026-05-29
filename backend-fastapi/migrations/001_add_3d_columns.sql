-- SQL Migration for 3D Reconstruction System
-- Run this script to add 3D generation tracking columns to the cars table
-- Compatible with PostgreSQL 10+

ALTER TABLE cars
ADD COLUMN IF NOT EXISTS exterior_model_path VARCHAR,
ADD COLUMN IF NOT EXISTS interior_model_path VARCHAR,
ADD COLUMN IF NOT EXISTS full_model_path VARCHAR,
ADD COLUMN IF NOT EXISTS exterior_generation_status VARCHAR DEFAULT 'not_started',
ADD COLUMN IF NOT EXISTS interior_generation_status VARCHAR DEFAULT 'not_started',
ADD COLUMN IF NOT EXISTS full_generation_status VARCHAR DEFAULT 'not_started',
ADD COLUMN IF NOT EXISTS exterior_generation_message VARCHAR,
ADD COLUMN IF NOT EXISTS interior_generation_message VARCHAR,
ADD COLUMN IF NOT EXISTS full_generation_message VARCHAR,
ADD COLUMN IF NOT EXISTS exterior_task_id VARCHAR,
ADD COLUMN IF NOT EXISTS interior_task_id VARCHAR,
ADD COLUMN IF NOT EXISTS full_task_id VARCHAR;

-- Verify columns were added
SELECT column_name, data_type FROM information_schema.columns 
WHERE table_name='cars' AND column_name LIKE '%model%' OR column_name LIKE '%generation%' OR column_name LIKE '%task%'
ORDER BY ordinal_position;
