/*
  # Add exercise and progress tracking tables

  1. New Tables
    - `ejercicios_asignados`
      - `id` (uuid, primary key)
      - `paciente_id` (uuid, foreign key)
      - `nombre` (text)
      - `descripcion` (text)
      - `series` (integer)
      - `repeticiones` (integer)
      - `notas` (text)
      - `completado` (boolean)
      - `creado_en` (timestamp)
      - `creado_por` (uuid, foreign key)

    - `progreso_paciente`
      - `id` (uuid, primary key)
      - `paciente_id` (uuid, foreign key)
      - `fecha` (timestamp)
      - `nivel_dolor` (integer)
      - `movilidad` (integer)
      - `fuerza` (integer)
      - `notas` (text)
      - `creado_por` (uuid, foreign key)

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users
*/

-- Create ejercicios_asignados table
CREATE TABLE IF NOT EXISTS ejercicios_asignados (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  paciente_id uuid REFERENCES pacientes(id) ON DELETE CASCADE,
  nombre text NOT NULL,
  descripcion text,
  series integer NOT NULL,
  repeticiones integer NOT NULL,
  notas text,
  completado boolean DEFAULT false,
  creado_en timestamptz DEFAULT now(),
  creado_por uuid REFERENCES profiles(id) ON DELETE CASCADE
);

-- Create progreso_paciente table
CREATE TABLE IF NOT EXISTS progreso_paciente (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  paciente_id uuid REFERENCES pacientes(id) ON DELETE CASCADE,
  fecha timestamptz DEFAULT now(),
  nivel_dolor integer NOT NULL,
  movilidad integer NOT NULL,
  fuerza integer NOT NULL,
  notas text,
  creado_por uuid REFERENCES profiles(id) ON DELETE CASCADE
);

-- Enable RLS
ALTER TABLE ejercicios_asignados ENABLE ROW LEVEL SECURITY;
ALTER TABLE progreso_paciente ENABLE ROW LEVEL SECURITY;

-- Policies for ejercicios_asignados
CREATE POLICY "Users can view exercises they created"
  ON ejercicios_asignados
  FOR SELECT
  TO authenticated
  USING (auth.uid() = creado_por);

CREATE POLICY "Users can insert exercises"
  ON ejercicios_asignados
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = creado_por);

CREATE POLICY "Users can update exercises they created"
  ON ejercicios_asignados
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = creado_por)
  WITH CHECK (auth.uid() = creado_por);

-- Policies for progreso_paciente
CREATE POLICY "Users can view progress they created"
  ON progreso_paciente
  FOR SELECT
  TO authenticated
  USING (auth.uid() = creado_por);

CREATE POLICY "Users can insert progress"
  ON progreso_paciente
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = creado_por);

CREATE POLICY "Users can update progress they created"
  ON progreso_paciente
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = creado_por)
  WITH CHECK (auth.uid() = creado_por);