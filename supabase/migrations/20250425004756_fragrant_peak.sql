/*
  # Fix foreign key relationship between pacientes and citas tables

  1. Changes
    - Add foreign key constraint between citas.paciente_id and pacientes.id
    - Add foreign key constraint between citas.fisioterapeuta_id and profiles.id
    - Add cascade delete to ensure referential integrity

  2. Security
    - Maintain existing RLS policies
*/

-- First drop the existing foreign key if it exists
ALTER TABLE IF EXISTS citas
DROP CONSTRAINT IF EXISTS citas_paciente_id_fkey;

-- Add the foreign key constraint with cascade delete
ALTER TABLE citas
ADD CONSTRAINT citas_paciente_id_fkey
FOREIGN KEY (paciente_id)
REFERENCES pacientes(id)
ON DELETE CASCADE;

-- Add foreign key constraint for fisioterapeuta_id
ALTER TABLE citas
ADD CONSTRAINT citas_fisioterapeuta_id_fkey
FOREIGN KEY (fisioterapeuta_id)
REFERENCES profiles(id)
ON DELETE CASCADE;