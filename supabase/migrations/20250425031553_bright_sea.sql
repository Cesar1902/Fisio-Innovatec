/*
  # Add progress and exercise tracking fields to patients table

  1. Changes
    - Add progress field to track overall patient progress
    - Add next_appointment field to store upcoming appointment date
    - Add assigned_exercises field to track number of assigned exercises

  2. Security
    - Maintain existing RLS policies
*/

ALTER TABLE pacientes
ADD COLUMN IF NOT EXISTS progreso numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS proxima_cita timestamp with time zone,
ADD COLUMN IF NOT EXISTS ejercicios_asignados integer DEFAULT 0;